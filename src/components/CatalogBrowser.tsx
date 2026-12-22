"use client";

import React, { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import type { CategoryData, ProductWithPrice } from "@/lib/data";

export function CatalogBrowser({
  initialProducts,
  categories,
  whatsappNumber,
  lockedCategorySlug,
  initialSearch = "",
  title,
  subtitle,
}: {
  initialProducts: ProductWithPrice[];
  categories: CategoryData[];
  whatsappNumber: string;
  lockedCategorySlug?: string;
  initialSearch?: string;
  title: string;
  subtitle?: string;
}) {
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(lockedCategorySlug || "");
  const [metal, setMetal] = useState("");
  const [purity, setPurity] = useState("");
  const [occasion, setOccasion] = useState("");
  const [gender, setGender] = useState("");
  const [style, setStyle] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [maxWeight, setMaxWeight] = useState("");
  const [sort, setSort] = useState("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = initialProducts.filter((p) => {
      if (category && p.categorySlug !== category) return false;
      if (metal && p.metal !== metal) return false;
      if (purity && p.purity !== purity) return false;
      if (occasion && p.occasion.toLowerCase() !== occasion.toLowerCase()) return false;
      if (gender && p.gender !== gender) return false;
      if (style && p.style !== style) return false;
      if (maxWeight && p.weightGrams > Number(maxWeight)) return false;
      if (maxPrice && !p.price.isPriceOnRequest && p.price.totalPrice > Number(maxPrice))
        return false;
      if (q) {
        const hay = `${p.name} ${p.sku} ${p.shortDescription} ${p.categoryName} ${p.purity} ${p.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    switch (sort) {
      case "price-asc":
        return [...list].sort((a, b) => a.price.totalPrice - b.price.totalPrice);
      case "price-desc":
        return [...list].sort((a, b) => b.price.totalPrice - a.price.totalPrice);
      case "weight-asc":
        return [...list].sort((a, b) => a.weightGrams - b.weightGrams);
      case "weight-desc":
        return [...list].sort((a, b) => b.weightGrams - a.weightGrams);
      case "newest":
        return [...list].sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival));
      default:
        return list;
    }
  }, [
    initialProducts,
    search,
    category,
    metal,
    purity,
    occasion,
    gender,
    style,
    maxPrice,
    maxWeight,
    sort,
  ]);

  const clearAll = () => {
    setSearch("");
    if (!lockedCategorySlug) setCategory("");
    setMetal("");
    setPurity("");
    setOccasion("");
    setGender("");
    setStyle("");
    setMaxPrice("");
    setMaxWeight("");
    setSort("featured");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#171411] to-[#141210] text-white p-7 sm:p-10 mb-8 border border-[#C9A449]/40">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#F5D061]">
          Suvarna Shilpi Jewellers • In-House Manufactured & Certified
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">{title}</h1>
        {subtitle && (
          <p className="mt-2 text-sm sm:text-base text-[#EDE4D3]/90 max-w-3xl">
            {subtitle}
          </p>
        )}
      </div>

      {/* Search + Sort Bar */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#141210] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by design, SKU, purity (22K, 18K), or style..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#C9A449]/60 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#141210]/25"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            className="lg:hidden inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#141210] text-[#141210] text-sm font-semibold bg-white"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="px-4 py-2.5 rounded-xl border border-[#C9A449]/60 bg-white text-sm font-medium"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: New Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="weight-asc">Weight: Light to Heavy</option>
            <option value="weight-desc">Weight: Heavy to Light</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Filter Sidebar */}
        <aside
          className={`lg:col-span-3 space-y-5 rounded-2xl bg-white border border-[#C9A449]/40 p-5 h-fit ${
            filtersOpen ? "block" : "hidden lg:block"
          }`}
        >
          <div className="flex items-center justify-between border-b border-[#F6F1E7] pb-3">
            <h2 className="font-display text-lg font-bold text-[#141210]">Filters</h2>
            <button
              type="button"
              onClick={clearAll}
              className="text-xs font-semibold text-[#141210] hover:underline inline-flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" /> Reset
            </button>
          </div>

          {!lockedCategorySlug && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5A524F] mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C9A449]/50 text-sm bg-[#FDFBF6]"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5A524F] mb-1.5">
              Metal
            </label>
            <select
              value={metal}
              onChange={(e) => setMetal(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#C9A449]/50 text-sm bg-[#FDFBF6]"
            >
              <option value="">All Metals</option>
              <option value="GOLD">Gold</option>
              <option value="DIAMOND">Diamond</option>
              <option value="SILVER">Silver</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5A524F] mb-1.5">
              Purity
            </label>
            <select
              value={purity}
              onChange={(e) => setPurity(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#C9A449]/50 text-sm bg-[#FDFBF6]"
            >
              <option value="">All Purities</option>
              <option value="24K">24K (999 Gold)</option>
              <option value="22K">22K (916 Gold)</option>
              <option value="18K">18K (750 Gold/Diamond)</option>
              <option value="14K">14K (585 Gold)</option>
              <option value="999">999 Fine Silver</option>
              <option value="925">925 Sterling Silver</option>
              <option value="OLD_SILVER">Vintage / Half-Silver</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5A524F] mb-1.5">
              Style & Craft
            </label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#C9A449]/50 text-sm bg-[#FDFBF6]"
            >
              <option value="">All Styles</option>
              <option value="HANDCRAFTED">Handcrafted</option>
              <option value="ANTIQUE">Antique</option>
              <option value="DESIGNER">Designer</option>
              <option value="CLASSIC">Classic</option>
              <option value="TEMPLE">Temple</option>
              <option value="KUNDAN">Kundan / Polki</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5A524F] mb-1.5">
              Gender
            </label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#C9A449]/50 text-sm bg-[#FDFBF6]"
            >
              <option value="">All</option>
              <option value="WOMEN">Women</option>
              <option value="MEN">Men</option>
              <option value="UNISEX">Unisex</option>
              <option value="KIDS">Kids</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5A524F] mb-1.5">
              Occasion
            </label>
            <select
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#C9A449]/50 text-sm bg-[#FDFBF6]"
            >
              <option value="">All Occasions</option>
              <option value="Wedding">Wedding / Bridal</option>
              <option value="Festive">Festive</option>
              <option value="Everyday">Everyday</option>
              <option value="Engagement">Engagement</option>
              <option value="Party">Party / Cocktail</option>
              <option value="Gifting">Gifting</option>
              <option value="Investment">Investment Bullion</option>
              <option value="Collectible">Collectible Coins</option>
              <option value="Wholesale B2B">Wholesale B2B</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold text-[#5A524F] mb-1">
                Max Price (₹)
              </label>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="e.g. 150000"
                className="w-full px-2.5 py-2 rounded-lg border border-[#C9A449]/50 text-xs bg-[#FDFBF6]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#5A524F] mb-1">
                Max Wt (g)
              </label>
              <input
                type="number"
                value={maxWeight}
                onChange={(e) => setMaxWeight(e.target.value)}
                placeholder="e.g. 30"
                className="w-full px-2.5 py-2 rounded-lg border border-[#C9A449]/50 text-xs bg-[#FDFBF6]"
              />
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          <div className="mb-4 flex items-center justify-between text-xs text-[#5A524F]">
            <span>
              Showing <strong className="text-[#141210]">{filtered.length}</strong> designs
            </span>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#C9A449]/40 p-12 text-center space-y-3">
              <p className="font-display text-xl font-bold text-[#141210]">
                No matching designs found
              </p>
              <p className="text-sm text-[#5A524F]">
                Try clearing a filter or ask our workshop to custom-craft what you need.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="px-5 py-2 rounded-full bg-[#141210] text-white text-xs font-bold"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  whatsappNumber={whatsappNumber}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
