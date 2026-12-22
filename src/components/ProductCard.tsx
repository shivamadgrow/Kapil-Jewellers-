"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, MessageCircle, Sparkles } from "lucide-react";
import type { ProductWithPrice } from "@/lib/data";
import { useStore } from "@/components/StoreProvider";
import { buildWhatsAppUrl } from "@/lib/notifications";

export function ProductCard({
  product,
  whatsappNumber = "919725816464",
}: {
  product: ProductWithPrice;
  whatsappNumber?: string;
}) {
  const { toggleWishlist, isWishlisted, t } = useStore();
  const wished = isWishlisted(product.id);
  const primaryImg = product.images[0] || product.thumbnail;
  const secondaryImg = product.images[1] || primaryImg;

  const waMessage = `Namaste Suvarna Shilpi Jewellers! I'm interested in "${product.name}" (SKU: ${product.sku}, ${product.purity}, ${product.weightGrams}g). Please share availability & best pricing.`;

  return (
    <article className="group relative flex flex-col rounded-2xl bg-white border border-[#C9A449]/35 overflow-hidden shadow-xs hover:shadow-xl hover:border-[#C9A449] transition-all duration-300">
      {/* Image Box with Hover Zoom + Second Image Reveal */}
      <div className="relative aspect-square bg-[#FDFBF6] overflow-hidden">
        <Link href={`/product/${product.slug}`} className="block w-full h-full relative">
          <Image
            src={primaryImg}
            alt={product.altText || product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-all duration-500 group-hover:scale-105 group-hover:opacity-0"
          />
          <Image
            src={secondaryImg}
            alt={product.altText || product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover opacity-0 scale-105 transition-all duration-500 group-hover:opacity-100 group-hover:scale-100"
          />
        </Link>

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-0.5 rounded-full bg-[#141210] text-[#FDFBF6] text-[10px] font-bold tracking-wide">
            {product.purity}
          </span>
          {product.isWholesaleOnly && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#D4A017] text-[#141210] text-[10px] font-bold">
              B2B LOT
            </span>
          )}
          {product.isNewArrival && !product.isWholesaleOnly && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#FDFBF6]/95 border border-[#C9A449] text-[#141210] text-[10px] font-bold inline-flex items-center gap-0.5">
              <Sparkles className="w-2.5 h-2.5 text-[#D4A017]" /> NEW
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-2.5 right-2.5 p-2 rounded-full bg-white/90 hover:bg-white border border-[#C9A449]/40 shadow-xs transition-transform active:scale-90"
        >
          <Heart
            className={`w-4 h-4 ${
              wished ? "fill-[#141210] text-[#141210]" : "text-[#5A524F]"
            }`}
          />
        </button>
      </div>

      {/* Details */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#141210]/80">
            {product.categoryName} • {product.weightGrams}g
          </p>
          <Link href={`/product/${product.slug}`}>
            <h3 className="mt-1 font-display text-base font-semibold text-[#141210] leading-snug line-clamp-2 group-hover:text-[#141210] transition-colors">
              {product.name}
            </h3>
          </Link>
          {product.coinYear && (
            <p className="mt-1 text-[11px] text-[#5A524F] font-medium">
              Mint: {product.coinYear}
            </p>
          )}
        </div>

        <div className="pt-2 border-t border-[#F6F1E7] flex items-center justify-between gap-2">
          <div>
            <p className="text-sm sm:text-base font-bold text-[#141210]">
              {product.price.isPriceOnRequest
                ? t.priceOnRequest
                : product.price.displayText}
            </p>
            {product.wholesalePrice && !product.wholesalePrice.isPriceOnRequest && (
              <p className="text-[11px] font-semibold text-[#D4A017]">
                Dealer: {product.wholesalePrice.displayText}
              </p>
            )}
          </div>

          <a
            href={buildWhatsAppUrl(whatsappNumber, waMessage)}
            target="_blank"
            rel="noopener noreferrer"
            title="Enquire on WhatsApp"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F6F1E7] hover:bg-[#141210] text-[#141210] hover:text-white border border-[#C9A449]/40 text-xs font-semibold transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Enquire
          </a>
        </div>
      </div>
    </article>
  );
}
