"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { ProductCard } from "@/components/ProductCard";
import type { ProductWithPrice } from "@/lib/data";

export default function WishlistPage() {
  const { wishlist } = useStore();
  const [products, setProducts] = useState<ProductWithPrice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.products)) {
          setProducts(d.products);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const saved = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="flex items-center gap-3">
        <Heart className="w-7 h-7 text-[#141210] fill-[#141210]" />
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#141210]">
          Your Saved Wishlist ({saved.length})
        </h1>
      </div>

      {loading ? (
        <p className="text-sm text-[#5A524F]">Loading your saved designs...</p>
      ) : saved.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#C9A449]/45 p-12 text-center space-y-4">
          <p className="font-display text-2xl font-bold text-[#141210]">
            Your wishlist is empty
          </p>
          <p className="text-sm text-[#5A524F]">
            Tap the heart icon on any gold, diamond, silver, or antique coin piece to save it here.
          </p>
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#141210] text-white text-sm font-bold"
          >
            Browse Collections <ArrowRight className="w-4 h-4 text-[#F5D061]" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {saved.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
