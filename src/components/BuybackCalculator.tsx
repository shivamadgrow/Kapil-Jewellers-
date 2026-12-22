"use client";

import React, { useMemo, useState } from "react";
import { Calculator, ShieldCheck, AlertCircle } from "lucide-react";
import {
  calculateBuybackEstimate,
  formatINR,
  type MetalRateEntry,
} from "@/lib/pricing";
import { LeadForm } from "@/components/LeadForm";

export function BuybackCalculator({
  rates,
  whatsappNumber,
}: {
  rates: MetalRateEntry[];
  whatsappNumber: string;
}) {
  const [metal, setMetal] = useState<"GOLD" | "SILVER">("GOLD");
  const [purity, setPurity] = useState<string>("22K");
  const [weight, setWeight] = useState<string>("25");

  const purityOptions =
    metal === "GOLD"
      ? [
          { value: "24K", label: "24K (999 Pure Gold / Coins)" },
          { value: "22K", label: "22K (916 Hallmarked Jewellery)" },
          { value: "18K", label: "18K (750 Studded / Designer)" },
          { value: "14K", label: "14K (585 Jewellery)" },
        ]
      : [
          { value: "999", label: "999 Fine Silver / Bars / Coins" },
          { value: "925", label: "925 Sterling / Victoria & George V Coins" },
          { value: "OLD_SILVER", label: "Old Silver Jewellery / Utensils (Est. 85%)" },
        ];

  const weightNum = Math.max(0, parseFloat(weight) || 0);

  const estimate = useMemo(
    () =>
      calculateBuybackEstimate({
        metal,
        purity,
        weightGrams: weightNum,
        rates,
      }),
    [metal, purity, weightNum, rates]
  );

  const handleMetalChange = (nextMetal: "GOLD" | "SILVER") => {
    setMetal(nextMetal);
    setPurity(nextMetal === "GOLD" ? "22K" : "925");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Calculator Panel */}
      <div className="lg:col-span-6 rounded-2xl bg-gradient-to-br from-[#FDFBF6] to-[#F6F1E7] border-2 border-[#C9A449]/60 p-6 sm:p-8 shadow-md space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-[#141210] text-[#F5D061]">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-[#141210]">
              Instant Old Gold & Silver Estimator
            </h2>
            <p className="text-xs text-[#5A524F]">
              Powered by today&apos;s live Ahmedabad bullion buyback rates
            </p>
          </div>
        </div>

        {/* Metal Switch */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#5A524F] mb-2">
            1. Select Metal
          </label>
          <div className="grid grid-cols-2 gap-3">
            {(["GOLD", "SILVER"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => handleMetalChange(m)}
                className={`py-3 rounded-xl font-bold text-sm border transition-all ${
                  metal === m
                    ? "bg-[#141210] text-white border-[#141210] shadow-sm"
                    : "bg-white text-[#141210] border-[#C9A449]/50 hover:border-[#141210]"
                }`}
              >
                {m === "GOLD" ? "Old Gold / Coins" : "Old Silver / Coins"}
              </button>
            ))}
          </div>
        </div>

        {/* Purity */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#5A524F] mb-2">
            2. Select Purity / Type
          </label>
          <select
            value={purity}
            onChange={(e) => setPurity(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#C9A449]/60 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#141210]/25"
          >
            {purityOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Weight */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#5A524F] mb-2">
            3. Approximate Net Weight (Grams)
          </label>
          <input
            type="number"
            min="0.1"
            step="0.1"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#C9A449]/60 bg-white text-lg font-bold text-[#141210] focus:outline-none focus:ring-2 focus:ring-[#141210]/25"
          />
        </div>

        {/* Live Result Box */}
        <div className="rounded-2xl bg-[#171411] text-[#FDFBF6] p-6 space-y-3 border border-[#C9A449]/60">
          <div className="flex items-center justify-between text-xs text-[#F7E3A1]">
            <span>Reference Rate ({purity})</span>
            <span className="font-semibold">
              {formatINR(estimate.ratePerGram)} / gram
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-[#EDE4D3]/80">
            <span>Gross Bullion Value ({weightNum.toFixed(2)} g)</span>
            <span>{formatINR(estimate.grossValue)}</span>
          </div>
          <div className="flex items-center justify-between text-xs text-[#EDE4D3]/80">
            <span>Refining / Melting Deduction ({estimate.deductionPct}%)</span>
            <span>- {formatINR(estimate.deductionAmount)}</span>
          </div>
          <div className="pt-3 border-t border-[#C9A449]/35 flex items-baseline justify-between">
            <span className="text-sm font-semibold text-[#F5D061]">
              Estimated Instant Payout
            </span>
            <span className="font-display text-3xl font-bold text-white">
              {formatINR(estimate.estimatedPayout)}
            </span>
          </div>
        </div>

        <div className="flex items-start gap-2.5 text-xs text-[#5A524F] bg-white/80 rounded-xl p-3.5 border border-[#C9A449]/35">
          <AlertCircle className="w-4 h-4 text-[#141210] shrink-0 mt-0.5" />
          <p>
            <strong>Valuation Disclaimer:</strong> Final payout depends on non-destructive
            XRF / Karatmeter purity verification, stone/wax weight deduction, and live spot
            rate at the time of settlement at our Navrangpura showroom.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#141210]">
          <ShieldCheck className="w-4 h-4 text-[#D4A017]" />
          <span>Govt Approved Valuer • Instant RTGS / NEFT / UPI Settlement</span>
        </div>
      </div>

      {/* Booking Form */}
      <div className="lg:col-span-6">
        <LeadForm
          type="BUYBACK"
          title="Book Your Free XRF Purity Valuation"
          subtitle="Lock an appointment at C.G. Road, Navrangpura or request doorstep guidance for bulk old gold/silver."
          whatsappNumber={whatsappNumber}
          prefilledMetal={metal}
          prefilledPurity={purity}
          prefilledWeight={weightNum}
          prefilledEstimatedValue={estimate.estimatedPayout}
          showPreferredDate
        />
      </div>
    </div>
  );
}
