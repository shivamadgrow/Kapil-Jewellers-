import { NextResponse } from "next/server";
import { z } from "zod";
import { metric } from "@vercel/functions";
import type { LeadType, LeadStatus } from "@prisma/client";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { requireAdminOrStaff } from "@/lib/auth";
import {
  checkRateLimit,
  getClientIp,
  isHoneypotTriggered,
  sanitizeText,
  verifySameOrigin,
} from "@/lib/security";
import { dispatchLeadNotifications } from "@/lib/notifications";

const createLeadSchema = z.object({
  type: z.enum([
    "RETAIL",
    "WHOLESALE",
    "BUYBACK",
    "VALUATION",
    "CUSTOM_ORDER",
    "CONTACT",
    "NEWSLETTER",
  ]),
  name: z.string().min(2).max(120),
  phone: z.string().min(6).max(25),
  email: z.string().email().optional().or(z.literal("")),
  city: z.string().max(80).optional(),
  businessName: z.string().max(160).optional(),
  gstNumber: z.string().max(30).optional(),
  productId: z.string().max(80).optional(),
  productName: z.string().max(200).optional(),
  categoryInterest: z.string().max(120).optional(),
  quantity: z.string().max(80).optional(),
  metal: z.string().max(40).optional(),
  purity: z.string().max(40).optional(),
  weightGrams: z.number().nonnegative().optional(),
  estimatedValue: z.number().nonnegative().optional(),
  budget: z.string().max(80).optional(),
  referenceImageUrl: z.string().max(500).optional(),
  message: z.string().max(2000).optional(),
  preferredDate: z.string().max(40).optional(),
  sourcePage: z.string().max(250).optional(),
});

export async function GET(request: Request) {
  const user = await requireAdminOrStaff();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ leads: [] });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") as LeadType | null;
  const status = searchParams.get("status") as LeadStatus | null;
  const format = searchParams.get("format");

  const leads = await prisma.lead.findMany({
    where: {
      ...(type ? { type } : {}),
      ...(status ? { status } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 500,
  });

  if (format === "csv") {
    const headers = [
      "ID",
      "Created At",
      "Type",
      "Status",
      "Name",
      "Phone",
      "Email",
      "City",
      "Business Name",
      "GST Number",
      "Product",
      "Metal",
      "Purity",
      "Weight (g)",
      "Estimated Value",
      "Budget",
      "Preferred Date",
      "Message",
      "Notes",
    ];
    const escapeCsv = (v: unknown) =>
      `"${String(v ?? "").replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;
    const rows = leads.map((l) =>
      [
        l.id,
        l.createdAt.toISOString(),
        l.type,
        l.status,
        l.name,
        l.phone,
        l.email,
        l.city,
        l.businessName,
        l.gstNumber,
        l.productName,
        l.metal,
        l.purity,
        l.weightGrams,
        l.estimatedValue,
        l.budget,
        l.preferredDate,
        l.message,
        l.notes,
      ]
        .map(escapeCsv)
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="kapil-jewellers-leads.csv"`,
      },
    });
  }

  return NextResponse.json({ leads });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(ip, "lead_submit", 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again in a minute." },
      { status: 429 }
    );
  }

  const startedAt = performance.now();
  try {
    const raw = (await request.json()) as Record<string, unknown>;
    if (isHoneypotTriggered(raw)) {
      return NextResponse.json({ ok: true, id: "accepted" });
    }

    const parsed = createLeadSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check your name, phone number, and details." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const cleanData = {
      type: d.type as LeadType,
      name: sanitizeText(d.name, 120),
      phone: sanitizeText(d.phone, 25),
      email: d.email ? sanitizeText(d.email, 120) : null,
      city: d.city ? sanitizeText(d.city, 80) : null,
      businessName: d.businessName ? sanitizeText(d.businessName, 160) : null,
      gstNumber: d.gstNumber ? sanitizeText(d.gstNumber, 30) : null,
      productId: d.productId ? sanitizeText(d.productId, 80) : null,
      productName: d.productName ? sanitizeText(d.productName, 200) : null,
      categoryInterest: d.categoryInterest ? sanitizeText(d.categoryInterest, 120) : null,
      quantity: d.quantity ? sanitizeText(d.quantity, 80) : null,
      metal: d.metal ? sanitizeText(d.metal, 40) : null,
      purity: d.purity ? sanitizeText(d.purity, 40) : null,
      weightGrams: d.weightGrams ?? null,
      estimatedValue: d.estimatedValue ?? null,
      budget: d.budget ? sanitizeText(d.budget, 80) : null,
      referenceImageUrl: d.referenceImageUrl ? sanitizeText(d.referenceImageUrl, 500) : null,
      message: d.message ? sanitizeText(d.message, 2000) : null,
      preferredDate: d.preferredDate ? sanitizeText(d.preferredDate, 40) : null,
      sourcePage: d.sourcePage ? sanitizeText(d.sourcePage, 250) : null,
    };

    if (!isDatabaseConfigured()) {
      metric("leads.created", 1, { type: d.type, outcome: "offline_demo" });
      return NextResponse.json({
        ok: true,
        id: `demo-${Date.now()}`,
        message: "Enquiry received! Our team will reach out shortly.",
      });
    }

    const created = await prisma.lead.create({ data: cleanData });

    if (cleanData.productId) {
      prisma.product
        .update({
          where: { id: cleanData.productId },
          data: { enquiryCount: { increment: 1 } },
        })
        .catch(() => {});
    }

    await dispatchLeadNotifications({
      id: created.id,
      type: created.type,
      name: created.name,
      phone: created.phone,
      email: created.email,
      productName: created.productName,
      message: created.message,
      estimatedValue: created.estimatedValue,
    });

    metric("leads.created", 1, { type: created.type, outcome: "success" });

    return NextResponse.json({
      ok: true,
      id: created.id,
      message: "Thank you! Our Navrangpura showroom team has received your request.",
    });
  } catch (err) {
    console.error("Lead create error:", err);
    metric("leads.created", 1, { outcome: "error" });
    return NextResponse.json({ error: "Could not save enquiry." }, { status: 500 });
  } finally {
    metric("leads.duration_ms", performance.now() - startedAt);
  }
}
