"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Hammer,
  Gem,
  Coins,
  Scale,
  Award,
  Sparkles,
  ArrowRight,
  MapPin,
  Phone,
  Clock,
  Star,
  FileDown,
  MessageCircle,
  CheckCircle2,
} from "lucide-react";
import { HeroSlider } from "@/components/HeroSlider";
import { LiveRateTicker } from "@/components/LiveRateTicker";
import { ProductCard } from "@/components/ProductCard";
import { MotionReveal } from "@/components/MotionReveal";
import { useStore } from "@/components/StoreProvider";
import { buildWhatsAppUrl } from "@/lib/notifications";
import type {
  CategoryData,
  ProductWithPrice,
  SiteSettingsData,
} from "@/lib/data";
import type { MetalRateEntry } from "@/lib/pricing";

export function HomeView({
  settings,
  rates,
  categories,
  featuredProducts,
  newArrivals,
  coinProducts,
}: {
  settings: SiteSettingsData;
  rates: MetalRateEntry[];
  categories: CategoryData[];
  featuredProducts: ProductWithPrice[];
  newArrivals: ProductWithPrice[];
  coinProducts: ProductWithPrice[];
}) {
  const { t } = useStore();
  const [activeTab, setActiveTab] = useState<"featured" | "new">("featured");
  const displayedProducts = activeTab === "featured" ? featuredProducts : newArrivals;

  const whyItems = [
    {
      icon: ShieldCheck,
      title: "Govt Approved Valuer",
      desc: "Official certification & non-destructive XRF purity assessment for income tax, bank, visa, probate & fair buyback.",
    },
    {
      icon: Hammer,
      title: "In-House Manufacturing",
      desc: "Our own Navrangpura workshop & chain division crafts jewellery directly—delivering factory-to-customer pricing.",
    },
    {
      icon: Scale,
      title: "100% Transparent Pricing",
      desc: "Clear metal weight, BIS HUID hallmarking, itemized making charges, and zero hidden deductions.",
    },
    {
      icon: Gem,
      title: "Huge Retail & B2B Variety",
      desc: "From 22K bridal & antique Kundan to 18K wholesale diamond lines, chains, rings & collectible coins.",
    },
    {
      icon: Coins,
      title: "Silver & Old Coin Specialists",
      desc: "Trusted silver coin dealers & buyers of old gold, old silver jewellery, and rare Victoria/George V silver coins.",
    },
  ];

  return (
    <div>
      {/* 1. Hero Slider */}
      <HeroSlider slides={settings.heroSlides} settings={settings} />

      {/* 2. Live Gold & Silver Rate Ticker */}
      <LiveRateTicker rates={rates} />

      {/* 3. Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <MotionReveal className="text-center max-w-2xl mx-auto mb-10 space-y-2.5">
          <div className="diamond-divider text-xs font-bold uppercase tracking-[0.22em] text-[#8B0A12]">
            <span>Curated Departments</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E1B1A]">
            {t.shopByCategory}
          </h2>
          <p className="text-sm text-[#5A524F]">
            Explore retail showpieces, in-house manufactured chains & rings, antique coins,
            and B2B wholesale lots.
          </p>
        </MotionReveal>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/${cat.slug}`}
              className="group relative rounded-2xl bg-white border border-[#C9A96E]/35 overflow-hidden shadow-xs hover:shadow-xl hover:border-[#C9A96E] transition-all"
            >
              <div className="aspect-[4/3] bg-[#FFFDF9] overflow-hidden">
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-4 flex items-center justify-between gap-2 bg-gradient-to-b from-white to-[#F7F1EA]/60">
                <div>
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#8B0A12] group-hover:text-[#5E060C]">
                    {cat.name}
                  </h3>
                  <p className="text-[11px] text-[#5A524F]">
                    {cat.productCount ? `${cat.productCount}+ Designs` : "Explore Collection"}
                  </p>
                </div>
                <span className="h-8 w-8 rounded-full bg-[#F7F1EA] group-hover:bg-[#8B0A12] text-[#8B0A12] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Featured / New Arrivals */}
      <section className="bg-[#F7F1EA]/70 border-y border-[#C9A96E]/30 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8B0A12]">
                ✦ Straight From Our Studio
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E1B1A] mt-1">
                {t.featuredTitle}
              </h2>
            </div>

            <div className="flex items-center gap-2 bg-white p-1 rounded-full border border-[#C9A96E]/40 self-start">
              <button
                type="button"
                onClick={() => setActiveTab("featured")}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  activeTab === "featured"
                    ? "bg-[#8B0A12] text-white"
                    : "text-[#5A524F] hover:text-[#8B0A12]"
                }`}
              >
                Featured Signatures
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("new")}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  activeTab === "new"
                    ? "bg-[#8B0A12] text-white"
                    : "text-[#5A524F] hover:text-[#8B0A12]"
                }`}
              >
                New Arrivals
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {displayedProducts.slice(0, 8).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                whatsappNumber={settings.whatsapp}
              />
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#8B0A12] text-white text-sm font-bold hover:bg-[#5E060C] shadow-md transition-all"
            >
              View All 110+ Designs <ArrowRight className="w-4 h-4 text-[#FFB84D]" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Our Manufacturing (Factory-to-Customer Story) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F7F1EA] border border-[#C9A96E]/50 text-xs font-bold text-[#8B0A12]">
              <Hammer className="w-3.5 h-3.5 text-[#F28C1B]" />
              {t.factoryDirectTag}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E1B1A] leading-tight">
              {t.manufacturingTitle}
            </h2>
            <p className="text-[#5A524F] leading-relaxed">
              Unlike typical retail showrooms that buy finished stock through layers of
              middlemen, <strong>Kapil Jewellers</strong> operates its own in-house
              manufacturing & handcraft division right in Ahmedabad. From precision-woven
              22K rope & box chains to handcrafted antique Kundan and 18K designer diamond
              settings, designs travel directly from our workshop bench to you.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              {[
                "Handcraft Jewellery & Antique Karigari",
                "In-House Gold & Silver Chain Looms",
                "18K Diamond Micro-Setting Studio",
                "Custom Bridal & Heirloom Remake Orders",
              ].map((pt) => (
                <div key={pt} className="flex items-center gap-2 text-[#1E1B1A] font-medium">
                  <CheckCircle2 className="w-4 h-4 text-[#F28C1B] shrink-0" />
                  <span>{pt}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/custom-jewellery"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#8B0A12] text-white text-sm font-bold hover:bg-[#5E060C]"
              >
                Design Custom Jewellery <ArrowRight className="w-4 h-4 text-[#FFB84D]" />
              </Link>
              <Link
                href="/chains"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#8B0A12] text-[#8B0A12] text-sm font-bold hover:bg-[#F7F1EA]"
              >
                Explore Factory Chains
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="rounded-2xl overflow-hidden border border-[#C9A96E]/40 shadow-md">
              <img
                src="/products/cat-antique.webp"
                alt="Handcrafted antique jewellery workshop"
                className="w-full aspect-square object-cover"
              />
            </div>
            <div className="rounded-2xl overflow-hidden border border-[#C9A96E]/40 shadow-md mt-6">
              <img
                src="/products/cat-chains.webp"
                alt="In-house gold chain manufacturing"
                className="w-full aspect-square object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6. Wholesale B2B + 7. Old Gold/Silver Buyback Dual Royal Split */}
      <section className="bg-gradient-to-br from-[#5E060C] via-[#8B0A12] to-[#380206] text-[#FFFDF9] py-16 border-y border-[#C9A96E]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Wholesale B2B Card */}
          <div className="rounded-3xl bg-white/8 backdrop-blur-xs border border-[#C9A96E]/45 p-7 sm:p-9 space-y-5">
            <span className="inline-block px-3 py-1 rounded-full bg-[#F28C1B] text-[#1E1B1A] text-[11px] font-bold uppercase tracking-wider">
              B2B Wholesale Division
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
              {t.wholesaleTitle}
            </h3>
            <p className="text-sm text-[#EFE5D8]/90 leading-relaxed">
              Serving jewellery retailers across Gujarat & India as <strong>18 Karat
              jewellery wholesalers</strong>, <strong>ring wholesalers</strong>,{" "}
              <strong>chain manufacturers</strong>,{" "}
              <strong>designer diamond jewellery wholesalers</strong>, and{" "}
              <strong>gold & silver coin wholesalers</strong>.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/wholesale"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#FFB84D] text-[#1E1B1A] text-xs font-bold hover:bg-[#FFD180]"
              >
                Wholesale Portal & Login <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="/api/catalogue/pdf?type=wholesale"
                download="Kapil-Jewellers-Wholesale-Catalogue.pdf"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#FFE0A3]/60 text-white text-xs font-semibold hover:bg-white/15"
              >
                <FileDown className="w-4 h-4 text-[#FFB84D]" />
                Download PDF Catalogue
              </a>
            </div>
          </div>

          {/* Old Gold / Silver Buyback Card */}
          <div className="rounded-3xl bg-[#FFFDF9] text-[#1E1B1A] border-2 border-[#C9A96E] p-7 sm:p-9 space-y-5 shadow-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8B0A12] text-[#FFB84D] text-[11px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              Govt Approved Valuer Desk
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#8B0A12]">
              {t.buybackTitle}
            </h3>
            <p className="text-sm text-[#5A524F] leading-relaxed">
              Sell old gold jewellery, second-hand gold/silver ornaments, broken bangles,
              silverware, or old Victoria/George V silver coins with transparent live XRF
              karatmeter testing and instant bank/UPI settlement.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/sell-old-gold"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#8B0A12] text-white text-xs font-bold hover:bg-[#5E060C]"
              >
                Open Instant Value Calculator <ArrowRight className="w-4 h-4 text-[#FFB84D]" />
              </Link>
              <Link
                href="/valuation-services"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#8B0A12] text-[#8B0A12] text-xs font-bold hover:bg-[#F7F1EA]"
              >
                Official Valuation Certificate
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Diamond Collection Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16">
        <div className="relative rounded-3xl overflow-hidden bg-[#1E1B1A] text-white border border-[#C9A96E]/50 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-8 sm:p-12 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FFB84D]">
                <Sparkles className="w-4 h-4" />
                IGI Certified VVS-EF Studio
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
                Designer Diamond Jewellery & Solitaires
              </h2>
              <p className="text-sm sm:text-base text-[#EFE5D8]/85 max-w-xl leading-relaxed">
                Every solitaire ring, tennis bracelet, tanmaniya mangalsutra, and bridal
                diamond choker is precision-set in our 18K diamond workshop—combining
                wholesale value with showroom certification.
              </p>
              <div className="pt-2">
                <Link
                  href="/diamond-jewellery"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#F28C1B] to-[#FFB84D] text-[#1E1B1A] text-sm font-bold hover:brightness-105"
                >
                  Explore Diamond Showroom <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5">
              <img
                src="/products/hero-diamond.webp"
                alt="Kapil Jewellers Diamond Collection"
                className="w-full h-64 lg:h-80 object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 9. Coins & Bars (New + Old Collectible Coins) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8B0A12]">
              Bullion & Numismatics
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E1B1A] mt-1">
              24K Gold Coins, 999 Silver Bars & Old Collectible Coins
            </h2>
          </div>
          <Link
            href="/old-coins"
            className="text-sm font-bold text-[#8B0A12] hover:text-[#F28C1B] inline-flex items-center gap-1"
          >
            View All Collectible Coins <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {coinProducts.slice(0, 4).map((p) => (
            <ProductCard key={p.id} product={p} whatsappNumber={settings.whatsapp} />
          ))}
        </div>
      </section>

      {/* 10. Why Choose Us */}
      <section className="bg-[#F7F1EA] border-y border-[#C9A96E]/35 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <div className="diamond-divider text-xs font-bold uppercase tracking-[0.2em] text-[#8B0A12]">
              <span>The Kapil Promise</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E1B1A]">
              {t.whyChooseTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {whyItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl bg-white border border-[#C9A96E]/40 p-5 shadow-xs space-y-3"
                >
                  <div className="h-11 w-11 rounded-xl bg-[#8B0A12] text-[#FFB84D] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#8B0A12]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#5A524F] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 11. Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center max-w-xl mx-auto mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8B0A12]">
            Voices of Trust
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E1B1A] mt-1">
            Loved Across Ahmedabad & Gujarat
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {settings.testimonials.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-white border border-[#C9A96E]/40 p-6 flex flex-col justify-between gap-4 shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex gap-1 text-[#F28C1B]">
                  {Array.from({ length: item.rating || 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#F28C1B]" />
                  ))}
                </div>
                <p className="text-sm text-[#1E1B1A] leading-relaxed italic">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <div className="pt-3 border-t border-[#F7F1EA]">
                <p className="text-sm font-bold text-[#8B0A12]">{item.name}</p>
                <p className="text-[11px] text-[#5A524F]">
                  {item.location} • {item.category}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 12. Showroom Location + Map */}
      <section className="bg-[#FFFDF9] border-t border-[#C9A96E]/35 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8B0A12]">
              <Award className="w-4 h-4 text-[#F28C1B]" />
              Visit Our Flagship Showroom
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E1B1A]">
              Kapil Jewellers — Navrangpura, C.G. Road
            </h2>
            <div className="space-y-3 text-sm text-[#5A524F]">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-5 h-5 text-[#8B0A12] shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-5 h-5 text-[#8B0A12] shrink-0" />
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                  className="font-bold text-[#1E1B1A] hover:text-[#8B0A12]"
                >
                  {settings.phone}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="w-5 h-5 text-[#8B0A12] shrink-0" />
                <span>{settings.hours}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={settings.googleBusinessUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#8B0A12] text-white text-xs font-bold hover:bg-[#5E060C]"
              >
                <MapPin className="w-4 h-4 text-[#FFB84D]" />
                Get Directions
              </a>
              <a
                href={buildWhatsAppUrl(
                  settings.whatsapp,
                  "Namaste! Please share showroom directions and today's appointment slot."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#8B0A12] text-[#8B0A12] text-xs font-bold hover:bg-[#F7F1EA]"
              >
                <MessageCircle className="w-4 h-4 text-[#F28C1B]" />
                WhatsApp Showroom
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl overflow-hidden border-2 border-[#C9A96E]/50 shadow-lg h-80 sm:h-96 bg-[#F7F1EA]">
            <iframe
              title="Kapil Jewellers Navrangpura Ahmedabad Location"
              src={settings.googleMapsEmbedUrl}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
