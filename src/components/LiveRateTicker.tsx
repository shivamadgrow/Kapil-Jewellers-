"use client";

import React from "react";
import { TrendingUp } from "lucide-react";
import type { MetalRateEntry } from "@/lib/pricing";
import { useStore } from "@/components/StoreProvider";

export function LiveRateTicker({ rates }: { rates: MetalRateEntry[] }) {
  const { t } = useStore();
  const displayRates = rates.length > 0 ? rates : [];
  const doubled = [...displayRates, ...displayRates];

  return (
    <section
      aria-label="Live gold and silver bullion rates"
      className="bg-[#090807] text-[#FDFBF6] border-y border-[#C9A449]/45 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto flex items-center">
        <div className="shrink-0 bg-[#141210] px-4 py-2.5 flex items-center gap-2 border-r border-[#C9A449]/40 z-10">
          <TrendingUp className="w-4 h-4 text-[#F5D061]" />
          <span className="text-xs font-bold uppercase tracking-wider text-[#F7E3A1]">
            {t.liveRatesTitle}
          </span>
        </div>

        <div className="flex-1 overflow-hidden py-2.5">
          <div className="animate-ticker">
            {doubled.map((r, idx) => (
              <div
                key={`${r.key}-${idx}`}
                className="flex items-center gap-2 px-6 border-r border-[#C9A449]/20 text-xs whitespace-nowrap"
              >
                <span className="font-semibold text-[#F5D061]">{r.label}:</span>
                <span className="font-bold text-white">
                  ₹{r.retailRatePerGram.toLocaleString("en-IN")}/g
                </span>
                <span className="text-[#EDE4D3]/65">
                  (₹{(r.retailRatePerGram * 10).toLocaleString("en-IN")}/10g)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
