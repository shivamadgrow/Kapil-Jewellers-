import { Suspense } from "react";
import type { Metadata } from "next";
import { ShieldCheck, Scale, Sparkles, Banknote } from "lucide-react";
import { BuybackCalculator } from "@/components/BuybackCalculator";
import { getMetalRates, getSiteSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Sell Old Gold, Silver & Old Silver Jewellery in Ahmedabad",
  description:
    "Trusted old gold buyers & sell old silver jewellery desk in Navrangpura, Ahmedabad. Live XRF karatmeter purity testing by a Govt Approved Valuer & instant bank payout.",
};

async function BuybackContent() {
  const [rates, settings] = await Promise.all([getMetalRates(), getSiteSettings()]);
  const steps = [
    {
      icon: Scale,
      title: "1. Precision Weighing",
      desc: "Your ornaments, coins, or silverware are weighed on Govt-calibrated 0.001g scales in your presence.",
    },
    {
      icon: Sparkles,
      title: "2. Non-Destructive XRF Scan",
      desc: "German XRF technology measures exact gold/silver purity without cutting or damaging items needlessly.",
    },
    {
      icon: ShieldCheck,
      title: "3. Live Bullion Valuation",
      desc: "Payout is calculated transparently against today's Ahmedabad bullion rate—no hidden middleman cuts.",
    },
    {
      icon: Banknote,
      title: "4. Instant Payout or Exchange",
      desc: "Receive immediate RTGS/NEFT/UPI settlement or upgrade into factory-direct 22K/18K new jewellery.",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="rounded-3xl bg-gradient-to-r from-[#171411] to-[#141210] text-white p-8 sm:p-12 border border-[#C9A449]/50">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5D061] text-[#141210] text-xs font-bold uppercase tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5" />
          Govt Approved Valuer • Old Gold & Silver Buyers
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-bold mt-3">
          Sell Old Gold, Old Silver & Second-Hand Jewellery in Ahmedabad
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#EDE4D3]/90 max-w-3xl leading-relaxed">
          Whether it is broken 22K/18K family gold, inherited silver utensils, or old
          British-India silver coins, Suvarna Shilpi Jewellers offers complete transparency and
          top-of-market Ahmedabad bullion payouts.
        </p>
      </div>

      {/* 4-Step Process */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {steps.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.title}
              className="rounded-2xl bg-white border border-[#C9A449]/45 p-5 shadow-xs space-y-2.5"
            >
              <div className="h-10 w-10 rounded-xl bg-[#141210] text-[#F5D061] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="font-display text-lg font-bold text-[#141210]">{s.title}</h2>
              <p className="text-xs text-[#5A524F] leading-relaxed">{s.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Calculator + Booking */}
      <BuybackCalculator rates={rates} whatsappNumber={settings.whatsapp} />
    </div>
  );
}

export default function SellOldGoldPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading buyback estimator...</div>}>
      <BuybackContent />
    </Suspense>
  );
}
