import { NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { getSiteSettings } from "@/lib/data";

export async function GET() {
  const settings = await getSiteSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
  const user = await requireAdmin();
  if (!user) {
    return NextResponse.json({ error: "Admin role required" }, { status: 403 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  try {
    const body = await request.json();
    const updated = await prisma.siteSettings.upsert({
      where: { id: "default" },
      update: {
        ...(body.brandName !== undefined ? { brandName: String(body.brandName) } : {}),
        ...(body.tagline !== undefined ? { tagline: String(body.tagline) } : {}),
        ...(body.trustedSinceYear !== undefined
          ? { trustedSinceYear: String(body.trustedSinceYear) }
          : {}),
        ...(body.govtValuerLicenceNo !== undefined
          ? { govtValuerLicenceNo: String(body.govtValuerLicenceNo) }
          : {}),
        ...(body.phone !== undefined ? { phone: String(body.phone) } : {}),
        ...(body.whatsapp !== undefined ? { whatsapp: String(body.whatsapp) } : {}),
        ...(body.email !== undefined ? { email: String(body.email) } : {}),
        ...(body.address !== undefined ? { address: String(body.address) } : {}),
        ...(body.hours !== undefined ? { hours: String(body.hours) } : {}),
        ...(body.googleMapsEmbedUrl !== undefined
          ? { googleMapsEmbedUrl: String(body.googleMapsEmbedUrl) }
          : {}),
        ...(body.googleBusinessUrl !== undefined
          ? { googleBusinessUrl: String(body.googleBusinessUrl) }
          : {}),
        ...(body.announcementText !== undefined
          ? { announcementText: String(body.announcementText) }
          : {}),
        ...(typeof body.announcementActive === "boolean"
          ? { announcementActive: body.announcementActive }
          : {}),
        ...(body.popupTitle !== undefined ? { popupTitle: String(body.popupTitle) } : {}),
        ...(body.popupOffer !== undefined ? { popupOffer: String(body.popupOffer) } : {}),
        ...(typeof body.popupActive === "boolean"
          ? { popupActive: body.popupActive }
          : {}),
        ...(typeof body.showWholesaleRatesToDealers === "boolean"
          ? { showWholesaleRatesToDealers: body.showWholesaleRatesToDealers }
          : {}),
        ...(typeof body.watermarkEnabled === "boolean"
          ? { watermarkEnabled: body.watermarkEnabled }
          : {}),
        ...(typeof body.retailMarginPct === "number"
          ? { retailMarginPct: body.retailMarginPct }
          : {}),
        ...(typeof body.wholesaleMarginPct === "number"
          ? { wholesaleMarginPct: body.wholesaleMarginPct }
          : {}),
        ...(Array.isArray(body.heroSlides) ? { heroSlides: body.heroSlides } : {}),
        ...(Array.isArray(body.testimonials) ? { testimonials: body.testimonials } : {}),
        ...(Array.isArray(body.offers) ? { offers: body.offers } : {}),
      },
      create: {
        id: "default",
      },
    });

    return NextResponse.json({ settings: updated });
  } catch (err) {
    console.error("Update settings error:", err);
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
