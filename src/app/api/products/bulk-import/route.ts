import { NextResponse } from "next/server";
import Papa from "papaparse";
import { readSheet } from "read-excel-file/node";
import { StockStatus, type MetalType } from "@prisma/client";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { requireAdminOrStaff } from "@/lib/auth";
import { buildCatalogSlug } from "@/lib/pricing";

interface RawRow {
  sku?: string;
  name?: string;
  categorySlug?: string;
  metal?: string;
  purity?: string;
  weightGrams?: string | number;
  makingChargePct?: string | number;
  fixedPrice?: string | number;
  occasion?: string;
  gender?: string;
  style?: string;
  shortDescription?: string;
  description?: string;
  tags?: string;
  isWholesaleOnly?: string | boolean;
  priceOnRequest?: string | boolean;
  isFeatured?: string | boolean;
  isNewArrival?: string | boolean;
  imageUrl?: string;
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
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Upload a CSV or XLSX file." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const filename = file.name.toLowerCase();
    let rows: RawRow[] = [];

    if (filename.endsWith(".xlsx") || filename.endsWith(".xls")) {
      const matrix = await readSheet(buffer);
      if (matrix.length < 2) {
        return NextResponse.json({ error: "Spreadsheet has no data rows." }, { status: 400 });
      }
      const headers = matrix[0].map((h) => String(h || "").trim());
      rows = matrix.slice(1).map((r) => {
        const obj: Record<string, unknown> = {};
        headers.forEach((h, i) => {
          obj[h] = r[i];
        });
        return obj as RawRow;
      });
    } else {
      const text = buffer.toString("utf-8");
      const parsed = Papa.parse<RawRow>(text, {
        header: true,
        skipEmptyLines: true,
      });
      rows = parsed.data;
    }

    const categories = await prisma.category.findMany();
    const catBySlug = new Map(categories.map((c) => [c.slug, c.id]));
    const defaultCatId = categories[0]?.id;
    if (!defaultCatId) {
      return NextResponse.json({ error: "No categories found in DB." }, { status: 400 });
    }

    let imported = 0;
    const errors: string[] = [];

    for (const [idx, row] of rows.entries()) {
      const sku = String(row.sku || "").trim().toUpperCase();
      const name = String(row.name || "").trim();
      if (!sku || !name) {
        errors.push(`Row ${idx + 2}: missing sku or name`);
        continue;
      }

      const metalRaw = String(row.metal || "GOLD").trim().toUpperCase();
      const metal = (["GOLD", "SILVER", "DIAMOND", "PLATINUM"].includes(metalRaw)
        ? metalRaw
        : "GOLD") as MetalType;

      const categoryId =
        catBySlug.get(String(row.categorySlug || "gold-jewellery").trim()) || defaultCatId;
      const purity = String(row.purity || (metal === "SILVER" ? "925" : "22K")).trim();
      const weightGrams = Number(row.weightGrams || 0);
      const makingChargePct = Number(row.makingChargePct || 10);
      const fixedPrice = row.fixedPrice ? Number(row.fixedPrice) : null;
      const shortDescription =
        String(row.shortDescription || "").trim() ||
        `${name} in ${purity} ${metal.toLowerCase()} crafted by Suvarna Shilpi Jewellers.`;
      const description = String(row.description || "").trim() || shortDescription;
      const tags = String(row.tags || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const imageUrl =
        String(row.imageUrl || "").trim() || `/products/${sku.toLowerCase()}-1.webp`;

      const toBool = (v: unknown) =>
        v === true || String(v).toLowerCase() === "true" || String(v) === "1";

      await prisma.product.upsert({
        where: { sku },
        update: {
          name,
          categoryId,
          metal,
          purity,
          weightGrams,
          makingChargePct,
          fixedPrice,
          shortDescription,
          description,
          tags,
          occasion: String(row.occasion || "Everyday"),
          gender: String(row.gender || "WOMEN").toUpperCase(),
          style: String(row.style || "CLASSIC").toUpperCase(),
          isWholesaleOnly: toBool(row.isWholesaleOnly),
          priceOnRequest: toBool(row.priceOnRequest),
          isFeatured: toBool(row.isFeatured),
          isNewArrival: toBool(row.isNewArrival),
        },
        create: {
          sku,
          name,
          slug: buildCatalogSlug(name, sku),
          shortDescription,
          description,
          categoryId,
          metal,
          purity,
          weightGrams,
          makingChargePct,
          fixedPrice,
          occasion: String(row.occasion || "Everyday"),
          gender: String(row.gender || "WOMEN").toUpperCase(),
          style: String(row.style || "CLASSIC").toUpperCase(),
          images: [imageUrl],
          thumbnail: imageUrl,
          tags,
          stockStatus: StockStatus.IN_STOCK,
          isWholesaleOnly: toBool(row.isWholesaleOnly),
          priceOnRequest: toBool(row.priceOnRequest),
          isFeatured: toBool(row.isFeatured),
          isNewArrival: toBool(row.isNewArrival),
          seoTitle: `${name} (${purity}) | Suvarna Shilpi Jewellers Ahmedabad`,
          seoDescription: shortDescription,
          altText: `${name} in ${purity} ${metal.toLowerCase()}`,
        },
      });
      imported++;
    }

    return NextResponse.json({ ok: true, imported, errors });
  } catch (err) {
    console.error("Bulk import error:", err);
    return NextResponse.json({ error: "Bulk import failed." }, { status: 500 });
  }
}
