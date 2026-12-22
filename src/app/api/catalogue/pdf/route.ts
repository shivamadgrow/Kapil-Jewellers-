import { NextResponse } from "next/server";
import { jsPDF } from "jspdf";
import { getProducts, getSiteSettings, getMetalRates } from "@/lib/data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "wholesale";

  const [products, settings, rates] = await Promise.all([
    getProducts({
      wholesaleOnly: type === "wholesale" ? undefined : false,
      limit: 45,
      showWholesale: type === "wholesale",
    }),
    getSiteSettings(),
    getMetalRates(),
  ]);

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  // Cover Header (Obsidian Black & Imperial 24K Gold)
  doc.setFillColor(20, 18, 16); // Obsidian #141210
  doc.rect(0, 0, 210, 42, "F");
  doc.setTextColor(245, 208, 97); // Imperial Gold #F5D061
  doc.setFont("times", "bold");
  doc.setFontSize(22);
  doc.text("SUVARNA SHILPI JEWELLERS", 15, 18);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(212, 160, 23);
  doc.text(
    `${settings.tagline.toUpperCase()} • TRUSTED SINCE ${settings.trustedSinceYear}`,
    15,
    25
  );
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(246, 241, 231);
  doc.text(settings.address.slice(0, 95), 15, 32);
  doc.text(`Phone / WhatsApp: ${settings.phone}  |  ${settings.hours}`, 15, 37);

  // Live Bullion Summary Strip
  doc.setFillColor(246, 241, 231);
  doc.rect(12, 47, 186, 16, "F");
  doc.setTextColor(20, 18, 16);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  const rateLine = rates
    .slice(0, 5)
    .map((r) => `${r.label.split(" ")[0]} ${r.label.split(" ")[1]}: Rs.${r.retailRatePerGram}/g`)
    .join("   |   ");
  doc.text(`Reference Bullion Rates: ${rateLine}`, 16, 57);

  // Product Table
  let y = 72;
  doc.setFont("times", "bold");
  doc.setFontSize(14);
  doc.setTextColor(20, 18, 16);
  doc.text(
    type === "wholesale"
      ? "Wholesale & Factory-Direct Jewellery Catalogue"
      : "Retail Signature Jewellery Catalogue",
    15,
    y
  );
  y += 8;

  doc.setFillColor(20, 18, 16);
  doc.rect(12, y, 186, 8, "F");
  doc.setTextColor(245, 208, 97);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("SKU", 15, y + 5.5);
  doc.text("ITEM NAME", 40, y + 5.5);
  doc.text("PURITY", 118, y + 5.5);
  doc.text("WEIGHT", 138, y + 5.5);
  doc.text("EST. PRICE / STATUS", 160, y + 5.5);
  y += 12;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);

  for (const [idx, item] of products.entries()) {
    if (y > 272) {
      doc.addPage();
      y = 20;
    }
    if (idx % 2 === 1) {
      doc.setFillColor(250, 246, 240);
      doc.rect(12, y - 4.5, 186, 7, "F");
    }
    doc.setTextColor(30, 27, 26);
    doc.text(item.sku, 15, y);
    doc.text(item.name.slice(0, 42), 40, y);
    doc.text(`${item.metal} ${item.purity}`, 118, y);
    doc.text(`${item.weightGrams.toFixed(2)} g`, 138, y);
    const priceLabel = item.price.isPriceOnRequest
      ? "Price on Request"
      : `Rs. ${item.price.totalPrice.toLocaleString("en-IN")}`;
    doc.text(priceLabel, 160, y);
    y += 7;
  }

  const pdfBuffer = Buffer.from(doc.output("arraybuffer"));
  return new NextResponse(pdfBuffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Suvarna-Shilpi-${type}-Catalogue.pdf"`,
    },
  });
}
