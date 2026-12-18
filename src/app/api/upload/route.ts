import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { put } from "@vercel/blob";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { requireAdminOrStaff } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/security";

const WATERMARK_SVG = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="40">
    <text x="230" y="28" text-anchor="end" font-family="Georgia, serif" font-size="14" font-weight="700" fill="#8B0A12" fill-opacity="0.38">KAPIL JEWELLERS</text>
  </svg>`
);

async function saveBuffer(
  filename: string,
  buffer: Buffer
): Promise<string> {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`uploads/${filename}`, buffer, {
      access: "public",
      contentType: "image/webp",
      addRandomSuffix: true,
    });
    return blob.url;
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  fs.mkdirSync(uploadDir, { recursive: true });
  const uniqueName = `${Date.now()}-${filename}`;
  fs.writeFileSync(path.join(uploadDir, uniqueName), buffer);
  return `/uploads/${uniqueName}`;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(ip, "upload", 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Upload rate limit exceeded." }, { status: 429 });
  }

  const formData = await request.formData();
  const mode = String(formData.get("mode") || "admin"); // "public_reference" | "admin" | "bulk_sku"

  if (mode !== "public_reference") {
    const user = await requireAdminOrStaff();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const files = formData.getAll("files").filter((f): f is File => f instanceof File);
  const singleFile = formData.get("file");
  if (singleFile instanceof File) files.push(singleFile);

  if (files.length === 0) {
    return NextResponse.json({ error: "No image files received." }, { status: 400 });
  }

  let watermarkEnabled = false;
  if (mode !== "public_reference" && isDatabaseConfigured()) {
    const settings = await prisma.siteSettings
      .findUnique({ where: { id: "default" } })
      .catch(() => null);
    watermarkEnabled = Boolean(settings?.watermarkEnabled);
  }

  const uploaded: Array<{
    originalName: string;
    url: string;
    thumbnailUrl: string;
    mappedSku?: string;
  }> = [];

  for (const file of files.slice(0, 40)) {
    if (file.size > 4 * 1024 * 1024) {
      continue;
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    const baseName = file.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "-");

    let mainPipeline = sharp(inputBuffer)
      .resize(1000, 1000, { fit: "inside", withoutEnlargement: true });

    if (watermarkEnabled) {
      mainPipeline = mainPipeline.composite([
        { input: WATERMARK_SVG, gravity: "southeast" },
      ]);
    }

    const mainWebp = await mainPipeline.webp({ quality: 86 }).toBuffer();
    const thumbWebp = await sharp(inputBuffer)
      .resize(400, 400, { fit: "cover" })
      .webp({ quality: 80 })
      .toBuffer();

    const [url, thumbnailUrl] = await Promise.all([
      saveBuffer(`${baseName}.webp`, mainWebp),
      saveBuffer(`${baseName}-thumb.webp`, thumbWebp),
    ]);

    let mappedSku: string | undefined;
    if (mode === "bulk_sku" && isDatabaseConfigured()) {
      // Auto-map by SKU prefix in filename, e.g., KJ-GLD-001.jpg or KJ-GLD-001-2.png
      const skuMatch = file.name.toUpperCase().match(/(KJ-[A-Z]{3}-\d{3,4})/);
      if (skuMatch) {
        const sku = skuMatch[1];
        const existing = await prisma.product.findUnique({ where: { sku } });
        if (existing) {
          const nextImages = [url, ...existing.images.filter((i) => i !== url)].slice(0, 6);
          await prisma.product.update({
            where: { sku },
            data: {
              images: nextImages,
              thumbnail: thumbnailUrl || url,
            },
          });
          mappedSku = sku;
        }
      }
    }

    uploaded.push({
      originalName: file.name,
      url,
      thumbnailUrl,
      mappedSku,
    });
  }

  return NextResponse.json({ ok: true, uploaded });
}
