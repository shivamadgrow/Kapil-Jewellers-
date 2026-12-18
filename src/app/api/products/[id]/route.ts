import { NextResponse } from "next/server";
import type { MetalType, StockStatus } from "@prisma/client";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { requireAdminOrStaff } from "@/lib/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await requireAdminOrStaff();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();

    const updated = await prisma.product.update({
      where: { id },
      data: {
        ...(body.name ? { name: String(body.name).trim() } : {}),
        ...(body.shortDescription
          ? { shortDescription: String(body.shortDescription).trim() }
          : {}),
        ...(body.description ? { description: String(body.description).trim() } : {}),
        ...(body.categoryId ? { categoryId: String(body.categoryId) } : {}),
        ...(body.metal ? { metal: body.metal as MetalType } : {}),
        ...(body.purity ? { purity: String(body.purity) } : {}),
        ...(typeof body.weightGrams === "number" ? { weightGrams: body.weightGrams } : {}),
        ...(typeof body.makingChargePct === "number"
          ? { makingChargePct: body.makingChargePct }
          : {}),
        ...(typeof body.makingChargeFlat === "number"
          ? { makingChargeFlat: body.makingChargeFlat }
          : {}),
        ...(body.fixedPrice !== undefined ? { fixedPrice: body.fixedPrice } : {}),
        ...(typeof body.isWholesaleOnly === "boolean"
          ? { isWholesaleOnly: body.isWholesaleOnly }
          : {}),
        ...(typeof body.priceOnRequest === "boolean"
          ? { priceOnRequest: body.priceOnRequest }
          : {}),
        ...(typeof body.isFeatured === "boolean" ? { isFeatured: body.isFeatured } : {}),
        ...(typeof body.isNewArrival === "boolean"
          ? { isNewArrival: body.isNewArrival }
          : {}),
        ...(typeof body.isBestseller === "boolean"
          ? { isBestseller: body.isBestseller }
          : {}),
        ...(body.stockStatus ? { stockStatus: body.stockStatus as StockStatus } : {}),
        ...(Array.isArray(body.images) ? { images: body.images } : {}),
        ...(body.thumbnail ? { thumbnail: String(body.thumbnail) } : {}),
        ...(Array.isArray(body.tags) ? { tags: body.tags } : {}),
        ...(body.seoTitle ? { seoTitle: String(body.seoTitle) } : {}),
        ...(body.seoDescription ? { seoDescription: String(body.seoDescription) } : {}),
      },
    });

    return NextResponse.json({ product: updated });
  } catch (err) {
    console.error("Update product error:", err);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await requireAdminOrStaff();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  try {
    const { id } = await context.params;
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete product error:", err);
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
