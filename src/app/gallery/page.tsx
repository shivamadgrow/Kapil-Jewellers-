import { Suspense } from "react";
import type { Metadata } from "next";
import { getGalleryItems } from "@/lib/data";

export const metadata: Metadata = {
  title: "Showroom & Workshop Gallery",
  description:
    "Explore Suvarna Shilpi Jewellers' Navrangpura showroom, in-house manufacturing unit, diamond micro-setting studio, and antique silver coin collection.",
};

async function GalleryContent() {
  const items = await getGalleryItems();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="rounded-3xl bg-gradient-to-r from-[#171411] to-[#141210] text-white p-8 sm:p-12 border border-[#C9A449]/50">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#F5D061]">
          Behind The Craft
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold mt-2">
          Showroom, Workshop & Numismatic Gallery
        </h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item, idx) => (
          <figure
            key={`${item.title}-${idx}`}
            className="rounded-2xl bg-white border border-[#C9A449]/45 overflow-hidden shadow-xs"
          >
            <img
              src={item.imageUrl}
              alt={item.title}
              loading="lazy"
              className="w-full aspect-[4/3] object-cover"
            />
            <figcaption className="p-4 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#D4A017]">
                {item.category}
              </span>
              <h2 className="font-display text-lg font-bold text-[#141210]">
                {item.title}
              </h2>
              {item.caption && (
                <p className="text-xs text-[#5A524F]">{item.caption}</p>
              )}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export default function GalleryPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading gallery...</div>}>
      <GalleryContent />
    </Suspense>
  );
}
