import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Hammer, Award, Gem, Coins, ArrowRight } from "lucide-react";
import { getSiteSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "About Suvarna Shilpi Jewellers — Govt Approved Valuer & In-House Manufacturers, Ahmedabad",
  description:
    "Discover Suvarna Shilpi Jewellers on C.G. Road, Navrangpura, Ahmedabad — established retail showroom, 18K & 22K wholesale manufacturer, silver & old silver coin dealer, and Govt Approved Valuer.",
};

async function AboutContent() {
  const settings = await getSiteSettings();
  const pillars = [
    "Silver Coin Dealers & Old Silver Coin Dealers",
    "18 Karat Jewellery Wholesalers",
    "Handcraft Jewellery & Chain Manufacturers",
    "IGI Certified Diamond Jewellery Showroom",
    "Gold & Silver Coin Bullion Wholesalers",
    "Ring Wholesalers & Designer Diamond Manufacturers",
    "Antique & Temple Jewellery Showroom",
    "Trusted Buyers of Old Gold, Old Silver & Second-Hand Jewellery",
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="rounded-3xl bg-gradient-to-br from-[#171411] to-[#141210] text-white p-8 sm:p-12 border border-[#C9A449]/50 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5D061] text-[#141210] text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            Trusted Since {settings.trustedSinceYear} • {settings.tagline}
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
            One of Ahmedabad&apos;s Most Trusted & Fastest-Growing Jewellers
          </h1>
          <p className="text-sm sm:text-base text-[#EDE4D3]/90 leading-relaxed">
            Located at C.G. Road, Near Amar Complex, Swastik Society, Navrangpura,{" "}
            <strong>Suvarna Shilpi Jewellers</strong> unites heritage Gujarati karigari with
            modern bullion & diamond manufacturing. Because we operate our own in-house
            manufacturing and craft division, designs travel straight from our workshop
            to our customers at true factory-to-customer pricing.
          </p>
        </div>
        <div className="lg:col-span-4 flex justify-center">
          <img
            src="/logo-white.svg"
            alt="Suvarna Shilpi Jewellers Crest"
            className="w-44 h-44 rounded-full shadow-2xl"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {pillars.map((item) => (
          <div
            key={item}
            className="rounded-2xl bg-white border border-[#C9A449]/45 p-5 shadow-xs flex items-start gap-3"
          >
            <Award className="w-5 h-5 text-[#D4A017] shrink-0 mt-0.5" />
            <p className="text-sm font-semibold text-[#141210]">{item}</p>
          </div>
        ))}
      </div>

      <div className="rounded-3xl bg-[#F6F1E7] border border-[#C9A449]/50 p-8 sm:p-10 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <Hammer className="w-7 h-7 text-[#141210]" />
          <h2 className="font-display text-xl font-bold text-[#141210]">
            Own Craft Division
          </h2>
          <p className="text-xs text-[#5A524F] leading-relaxed">
            Zero third-party middleman markups on 22K/18K chains, rings, and custom bridal suites.
          </p>
        </div>
        <div className="space-y-2">
          <Gem className="w-7 h-7 text-[#141210]" />
          <h2 className="font-display text-xl font-bold text-[#141210]">
            Retail & B2B Wholesale
          </h2>
          <p className="text-xs text-[#5A524F] leading-relaxed">
            Equally equipped for a bride&apos;s first solitaire or a retail jeweller&apos;s 50-piece chain order.
          </p>
        </div>
        <div className="space-y-2">
          <Coins className="w-7 h-7 text-[#141210]" />
          <h2 className="font-display text-xl font-bold text-[#141210]">
            Govt Approved Valuer
          </h2>
          <p className="text-xs text-[#5A524F] leading-relaxed">
            Recognized appraisal & XRF testing for official certificates and highest old gold/silver buyback.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-4">
        <Link
          href="/collections"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#141210] text-white text-sm font-bold hover:bg-[#171411]"
        >
          Explore Showroom <ArrowRight className="w-4 h-4 text-[#F5D061]" />
        </Link>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#141210] text-[#141210] text-sm font-bold hover:bg-[#F6F1E7]"
        >
          Visit Navrangpura Showroom
        </Link>
      </div>
    </div>
  );
}

export default function AboutPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading...</div>}>
      <AboutContent />
    </Suspense>
  );
}
