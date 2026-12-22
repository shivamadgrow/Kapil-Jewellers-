import { NextResponse } from "next/server";
import { z } from "zod";
import type { MetalType, StockStatus } from "@prisma/client";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { getSessionUser, requireAdminOrStaff } from "@/lib/auth";
import { getProducts } from "@/lib/data";
import { buildCatalogSlug } from "@/lib/pricing";

const productSchema = z.object({
  sku: z.string().min(2).max(60),
  name: z.string().min(2).max(200),
  categoryId: z.string().min(1),
  metal: z.enum(["GOLD", "SILVER", "DIAMOND", "PLATINUM"]),
  purity: z.string().min(1).max(30),
  weightGrams: z.number().nonnegative(),
  makingChargePct: z.number().min(0).max(100).default(10),
  makingChargeFlat: z.number().min(0).default(0),
  diamondCarat: z.number().nonnegative().nullable().optional(),
  diamondClarity: z.string().max(40).nullable().optional(),
  fixedPrice: z.number().nonnegative().nullable().optional(),
  isWholesaleOnly: z.boolean().default(false),
  priceOnRequest: z.boolean().default(false),
  occasion: z.string().default("Everyday"),
  gender: z.string().default("WOMEN"),
  style: z.string().default("CLASSIC"),
  shortDescription: z.string().min(2).max(400),
  description: z.string().min(2).max(4000),
  images: z.array(z.string()).default([]),
  thumbnail: z.string().optional(),
  tags: z.array(z.string()).default([]),
  stockStatus: z.enum(["IN_STOCK", "MADE_TO_ORDER", "OUT_OF_STOCK"]).default("IN_STOCK"),
  isFeatured: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  isBestseller: z.boolean().default(false),
  coinYear: z.string().nullable().optional(),
  coinCondition: z.string().nullable().optional(),
  seoTitle: z.string().nullable().optional(),
  seoDescription: z.string().nullable().optional(),
  altText: z.string().nullable().optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const user = await getSessionUser();
  const showWholesale =
    user?.role === "ADMIN" ||
    user?.role === "STAFF" ||
    user?.role === "WHOLESALE_DEALER";

  const items = await getProducts({
    category: searchParams.get("category") || undefined,
    metal: searchParams.get("metal") || undefined,
    purity: searchParams.get("purity") || undefined,
    occasion: searchParams.get("occasion") || undefined,
    gender: searchParams.get("gender") || undefined,
    style: searchParams.get("style") || undefined,
    search: searchParams.get("q") || undefined,
    sort: searchParams.get("sort") || undefined,
    limit: searchParams.get("limit") ? Number(searchParams.get("limit")) : undefined,
    showWholesale,
  });

  if (searchParams.get("suggest") === "1") {
    return NextResponse.json({
      suggestions: items.slice(0, 8).map((p) => ({
        id: p.id,
        sku: p.sku,
        name: p.name,
        slug: p.slug,
        purity: p.purity,
        metal: p.metal,
        thumbnail: p.thumbnail,
        priceText: p.price.displayText,
      })),
    });
  }

  return NextResponse.json({ products: items });
}

export async function POST(request: Request) {
  const user = await requireAdminOrStaff();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  try {
    const body = await request.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid product data", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const slug = buildCatalogSlug(d.name, d.sku);
    const images =
      d.images.length > 0 ? d.images : [d.thumbnail || "/products/cat-gold.webp"];
    const thumbnail = d.thumbnail || images[0];

    const created = await prisma.product.create({
      data: {
        sku: d.sku.trim().toUpperCase(),
        name: d.name.trim(),
        slug,
        shortDescription: d.shortDescription.trim(),
        description: d.description.trim(),
        categoryId: d.categoryId,
        metal: d.metal as MetalType,
        purity: d.purity.trim(),
        weightGrams: d.weightGrams,
        makingChargePct: d.makingChargePct,
        makingChargeFlat: d.makingChargeFlat,
        diamondCarat: d.diamondCarat ?? null,
        diamondClarity: d.diamondClarity ?? null,
        fixedPrice: d.fixedPrice ?? null,
        isWholesaleOnly: d.isWholesaleOnly,
        priceOnRequest: d.priceOnRequest,
        occasion: d.occasion,
        gender: d.gender,
        style: d.style,
        images,
        thumbnail,
        tags: d.tags,
        stockStatus: d.stockStatus as StockStatus,
        isFeatured: d.isFeatured,
        isNewArrival: d.isNewArrival,
        isBestseller: d.isBestseller,
        coinYear: d.coinYear ?? null,
        coinCondition: d.coinCondition ?? null,
        seoTitle:
          d.seoTitle || `${d.name.trim()} (${d.purity}) | Suvarna Shilpi Jewellers Ahmedabad`,
        seoDescription:
          d.seoDescription ||
          `${d.shortDescription.trim()} Available at Suvarna Shilpi Jewellers, C.G. Road, Navrangpura, Ahmedabad.`,
        altText:
          d.altText ||
          `${d.name.trim()} in ${d.purity} ${d.metal.toLowerCase()} — Suvarna Shilpi Jewellers`,
      },
    });

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err) {
    console.error("Create product error:", err);
    return NextResponse.json(
      { error: "Failed to create product (SKU may already exist)." },
      { status: 500 }
    );
  }
}
