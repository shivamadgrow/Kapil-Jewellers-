import { Suspense } from "react";
import type { Metadata } from "next";
import { Coins, ShieldCheck } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { LeadForm } from "@/components/LeadForm";
import { getProducts, getSiteSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Old & Antique Silver & Gold Coins Dealer in Ahmedabad | Victoria & George V",
  description:
    "Ahmedabad's established silver coin & old silver coin dealers. Buy or sell authenticated Victoria, Edward VII, George V, Kutch Kori, and 24K/999 bullion coins.",
};

async function OldCoinsContent() {
  const [allCoins, settings] = await Promise.all([
    getProducts({ onlyCollectibleCoins: true }),
    getSiteSettings(),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="rounded-3xl bg-gradient-to-r from-[#090807] via-[#171411] to-[#141210] text-white p-8 sm:p-12 border border-[#C9A449]/50">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5D061] text-[#141210] text-xs font-bold uppercase tracking-wider">
          <Coins className="w-3.5 h-3.5" />
          Silver Coin & Old Silver Coin Dealers
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-bold mt-3">
          Old & Antique Silver & Gold Coins Vault
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#EDE4D3]/90 max-w-3xl leading-relaxed">
          Every heritage Queen Victoria, Edward VII, George V, Kutch Kori, and British
          Sovereign coin is authenticated by our Govt Approved Valuer desk for exact
          weight, XRF silver/gold fineness, and mint provenance.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {allCoins.map((coin) => (
          <ProductCard
            key={coin.id}
            product={coin}
            whatsappNumber={settings.whatsapp}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-4">
        <div className="lg:col-span-5 rounded-2xl bg-[#F6F1E7] border border-[#C9A449]/50 p-7 space-y-4">
          <div className="flex items-center gap-2 text-[#141210] font-bold">
            <ShieldCheck className="w-5 h-5 text-[#D4A017]" />
            <span>Have Old Silver Coins to Sell?</span>
          </div>
          <p className="text-sm text-[#5A524F] leading-relaxed">
            We buy single coins as well as inherited family coin collections in
            Ahmedabad. Rare dates, mint marks, and princely state coins earn numismatic
            premiums above melt value.
          </p>
        </div>
        <div className="lg:col-span-7">
          <LeadForm
            type="BUYBACK"
            title="Sell or Request Specific Old Silver / Gold Coins"
            subtitle="Share coin ruler/year or quantity and our numismatics desk will respond."
            whatsappNumber={settings.whatsapp}
          />
        </div>
      </div>
    </div>
  );
}

export default function OldCoinsPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading antique coins vault...</div>}>
      <OldCoinsContent />
    </Suspense>
  );
}
