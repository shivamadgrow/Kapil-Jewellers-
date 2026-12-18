"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Heart,
  Share2,
  ShieldCheck,
  MessageCircle,
  CalendarCheck,
  Building2,
  ZoomIn,
  ChevronRight,
  Check,
} from "lucide-react";
import type { ProductWithPrice, SiteSettingsData } from "@/lib/data";
import { formatINR } from "@/lib/pricing";
import { buildWhatsAppUrl } from "@/lib/notifications";
import { useStore } from "@/components/StoreProvider";
import { ProductCard } from "@/components/ProductCard";
import { LeadForm } from "@/components/LeadForm";

export function ProductDetailView({
  product,
  related,
  settings,
}: {
  product: ProductWithPrice;
  related: ProductWithPrice[];
  settings: SiteSettingsData;
}) {
  const { toggleWishlist, isWishlisted, t } = useStore();
  const wished = isWishlisted(product.id);
  const gallery = product.images.length > 0 ? product.images : [product.thumbnail];
  const [selectedImg, setSelectedImg] = useState(gallery[0]);
  const [zoomed, setZoomed] = useState(false);
  const [activeEnquiry, setActiveEnquiry] = useState<"visit" | "wholesale" | null>(null);
  const [copied, setCopied] = useState(false);

  const waUrl = buildWhatsAppUrl(
    settings.whatsapp,
    `Namaste Kapil Jewellers! I'd like to enquire about:\n*${product.name}*\nSKU: ${product.sku}\nPurity: ${product.purity} | Weight: ${product.weightGrams}g\nEst. Price: ${product.price.displayText}`
  );

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, url });
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-14">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#5A524F]">
        <Link href="/" className="hover:text-[#8B0A12]">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href={`/${product.categorySlug}`} className="hover:text-[#8B0A12]">
          {product.categoryName}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-[#8B0A12] truncate">{product.name}</span>
      </nav>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Gallery Column */}
        <div className="lg:col-span-6 space-y-4">
          <div
            onClick={() => setZoomed((z) => !z)}
            className="relative rounded-3xl bg-[#FFFDF9] border border-[#C9A96E]/50 overflow-hidden cursor-zoom-in shadow-sm"
          >
            <img
              src={selectedImg}
              alt={product.altText || product.name}
              className={`w-full aspect-square object-cover transition-transform duration-500 ${
                zoomed ? "scale-150" : "scale-100"
              }`}
            />
            <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-white/90 border border-[#C9A96E]/40 text-[11px] font-semibold text-[#8B0A12] inline-flex items-center gap-1">
              <ZoomIn className="w-3.5 h-3.5" />
              {zoomed ? "Click to Reset" : "Click to Zoom"}
            </span>
          </div>

          <div className="flex gap-3">
            {gallery.map((img, i) => (
              <button
                key={`${img}-${i}`}
                type="button"
                onClick={() => setSelectedImg(img)}
                className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                  selectedImg === img
                    ? "border-[#8B0A12] shadow-md"
                    : "border-[#C9A96E]/35 opacity-75 hover:opacity-100"
                }`}
              >
                <img src={img} alt={`${product.name} view ${i + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Info & Price Column */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#8B0A12] text-white text-xs font-bold">
                {product.metal} • {product.purity}
              </span>
              <span className="px-3 py-1 rounded-full bg-[#F7F1EA] border border-[#C9A96E]/50 text-[#5E060C] text-xs font-semibold">
                SKU: {product.sku}
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                {product.stockStatus.replace(/_/g, " ")}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1E1B1A] leading-tight">
              {product.name}
            </h1>
            <p className="text-sm sm:text-base text-[#5A524F] leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Live Price Breakdown */}
          <div className="rounded-2xl bg-gradient-to-br from-[#FFFDF9] to-[#F7F1EA] border-2 border-[#C9A96E]/60 p-6 space-y-4">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#5A524F]">
                  {product.price.isPriceOnRequest
                    ? "B2B / Custom Pricing"
                    : "Approx. Retail Price (Incl. 3% GST)"}
                </p>
                <p className="font-display text-3xl sm:text-4xl font-bold text-[#8B0A12] mt-0.5">
                  {product.price.isPriceOnRequest
                    ? t.priceOnRequest
                    : product.price.displayText}
                </p>
              </div>
              {product.wholesalePrice && !product.wholesalePrice.isPriceOnRequest && (
                <div className="text-right">
                  <p className="text-[11px] font-bold uppercase text-[#F28C1B]">
                    Approved Dealer Rate
                  </p>
                  <p className="text-xl font-bold text-[#5E060C]">
                    {product.wholesalePrice.displayText}
                  </p>
                </div>
              )}
            </div>

            {!product.price.isPriceOnRequest && !product.fixedPrice && (
              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#C9A96E]/35 text-xs">
                <div>
                  <p className="text-[#5A524F]">Metal Value</p>
                  <p className="font-bold text-[#1E1B1A]">
                    {formatINR(product.price.metalValue)}
                  </p>
                </div>
                <div>
                  <p className="text-[#5A524F]">
                    Making ({product.makingChargePct}%)
                  </p>
                  <p className="font-bold text-[#1E1B1A]">
                    {formatINR(product.price.makingCharge)}
                  </p>
                </div>
                <div>
                  <p className="text-[#5A524F]">GST ({product.price.gstPct}%)</p>
                  <p className="font-bold text-[#1E1B1A]">
                    {formatINR(product.price.gstAmount)}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Specifications Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl bg-white border border-[#C9A96E]/35 p-3">
              <p className="text-[#5A524F]">Approx. Weight</p>
              <p className="font-bold text-sm text-[#1E1B1A]">{product.weightGrams} g</p>
            </div>
            <div className="rounded-xl bg-white border border-[#C9A96E]/35 p-3">
              <p className="text-[#5A524F]">Purity</p>
              <p className="font-bold text-sm text-[#1E1B1A]">{product.purity}</p>
            </div>
            <div className="rounded-xl bg-white border border-[#C9A96E]/35 p-3">
              <p className="text-[#5A524F]">Craft Style</p>
              <p className="font-bold text-sm text-[#1E1B1A]">{product.style}</p>
            </div>
            {product.diamondCarat && (
              <div className="rounded-xl bg-white border border-[#C9A96E]/35 p-3">
                <p className="text-[#5A524F]">Diamond Weight</p>
                <p className="font-bold text-sm text-[#1E1B1A]">
                  {product.diamondCarat} Ct ({product.diamondClarity || "VVS-EF"})
                </p>
              </div>
            )}
            {product.coinYear && (
              <div className="rounded-xl bg-white border border-[#C9A96E]/35 p-3 col-span-2">
                <p className="text-[#5A524F]">Mint Year & Condition</p>
                <p className="font-bold text-sm text-[#1E1B1A]">
                  {product.coinYear} • {product.coinCondition}
                </p>
              </div>
            )}
          </div>

          {/* Primary Conversion CTAs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#8B0A12] to-[#5E060C] text-white text-sm font-bold shadow-md hover:brightness-110 transition-all"
            >
              <MessageCircle className="w-4 h-4 text-[#FFB84D]" />
              {t.enquireWhatsapp}
            </a>

            <button
              type="button"
              onClick={() =>
                setActiveEnquiry((cur) => (cur === "visit" ? null : "visit"))
              }
              className="inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl border-2 border-[#8B0A12] text-[#8B0A12] text-sm font-bold hover:bg-[#F7F1EA] transition-all"
            >
              <CalendarCheck className="w-4 h-4" />
              {t.bookVisit}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() =>
                setActiveEnquiry((cur) => (cur === "wholesale" ? null : "wholesale"))
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F7F1EA] border border-[#C9A96E]/50 text-xs font-bold text-[#5E060C] hover:bg-[#EFE5D8]"
            >
              <Building2 className="w-3.5 h-3.5 text-[#F28C1B]" />
              Wholesale Price Request
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#C9A96E]/50 text-xs font-semibold text-[#1E1B1A]"
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  wished ? "fill-[#8B0A12] text-[#8B0A12]" : "text-[#8B0A12]"
                }`}
              />
              {wished ? "Saved in Wishlist" : "Add to Wishlist"}
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#C9A96E]/50 text-xs font-semibold text-[#1E1B1A]"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Share2 className="w-3.5 h-3.5" />}
              {copied ? "Link Copied" : "Share"}
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#5A524F] pt-2 border-t border-[#C9A96E]/25">
            <ShieldCheck className="w-4 h-4 text-[#F28C1B] shrink-0" />
            <span>
              BIS Hallmarked Purity • Factory-to-Customer Pricing • Govt Approved Valuer Guarantee
            </span>
          </div>

          {activeEnquiry === "visit" && (
            <LeadForm
              type="RETAIL"
              title="Book Showroom Visit / Reserve Design"
              productId={product.id}
              productName={`${product.name} (${product.sku})`}
              whatsappNumber={settings.whatsapp}
              showPreferredDate
            />
          )}

          {activeEnquiry === "wholesale" && (
            <LeadForm
              type="WHOLESALE"
              title="Request Wholesale / Dealer Pricing"
              productId={product.id}
              productName={`${product.name} (${product.sku})`}
              whatsappNumber={settings.whatsapp}
              showBusinessFields
            />
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="pt-8 border-t border-[#C9A96E]/35">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#8B0A12] mb-6">
            More From {product.categoryName}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                whatsappNumber={settings.whatsapp}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
