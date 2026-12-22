"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, FileDown, Lock, Unlock, LogOut, CheckCircle2 } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { LeadForm } from "@/components/LeadForm";
import type { ProductWithPrice, SiteSettingsData } from "@/lib/data";

export function WholesalePortalClient({
  lots,
  settings,
  dealerUser,
}: {
  lots: ProductWithPrice[];
  settings: SiteSettingsData;
  dealerUser: { name: string; email: string; companyName?: string | null; role: string } | null;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Invalid wholesale dealer login.");
      } else {
        router.refresh();
      }
    } catch {
      setAuthError("Could not reach server.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/session", { method: "POST" });
    router.refresh();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-14">
      {/* Hero */}
      <div className="rounded-3xl bg-gradient-to-br from-[#171411] via-[#141210] to-[#090807] text-white p-8 sm:p-12 border border-[#C9A449]/50 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4A017] text-[#141210] text-xs font-bold uppercase tracking-wider">
            <Building2 className="w-3.5 h-3.5" />
            B2B Wholesale & Manufacturing
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
            18K Gold, Diamond, Chain, Ring & Coin Wholesalers in Ahmedabad
          </h1>
          <p className="text-sm sm:text-base text-[#EDE4D3]/90 leading-relaxed">
            Suvarna Shilpi Jewellers supplies retail showrooms and corporate buyers with in-house
            manufactured 22K/18K chains, casting & hand-crafted ring lots, IGI-certified
            designer diamond jewellery, and 24K/999 bullion coin trays.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href="/api/catalogue/pdf?type=wholesale"
              download="Suvarna-Shilpi-Wholesale-Catalogue.pdf"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F5D061] text-[#141210] text-sm font-bold hover:bg-[#F7E3A1]"
            >
              <FileDown className="w-4 h-4" />
              Download Live PDF Catalogue
            </a>
            <a
              href="#wholesale-enquiry"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/50 text-white text-sm font-semibold hover:bg-white/15"
            >
              Submit Bulk Requirement
            </a>
          </div>
        </div>

        {/* Approved Dealer Login Panel */}
        <div className="lg:col-span-5 rounded-2xl bg-[#FDFBF6] text-[#141210] p-6 border-2 border-[#C9A449] shadow-xl">
          {dealerUser ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[#141210] font-bold">
                <Unlock className="w-5 h-5 text-[#D4A017]" />
                <span>Approved Wholesale Session Active</span>
              </div>
              <p className="text-sm font-semibold">{dealerUser.name}</p>
              {dealerUser.companyName && (
                <p className="text-xs text-[#5A524F]">{dealerUser.companyName}</p>
              )}
              <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {settings.showWholesaleRatesToDealers
                  ? "Wholesale dealer rates are now unlocked across the catalog."
                  : "Dealer account authenticated (live quotes via WhatsApp / PDF)."}
              </p>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#141210] text-[#141210] text-xs font-bold hover:bg-[#F6F1E7]"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-3">
              <div className="flex items-center gap-2 text-[#141210]">
                <Lock className="w-4 h-4 text-[#D4A017]" />
                <h2 className="font-display text-lg font-bold">
                  Approved Dealer Login
                </h2>
              </div>
              <p className="text-xs text-[#5A524F]">
                Sign in with your approved B2B partner credentials to unlock wholesale
                making & bullion rate tiers.
              </p>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Dealer Email"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9A449]/60 text-sm"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9A449]/60 text-sm"
              />
              {authError && (
                <p className="text-xs text-red-700 font-semibold">{authError}</p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-[#141210] text-white text-sm font-bold hover:bg-[#171411]"
              >
                {loading ? "Signing in..." : "Unlock Dealer Rates"}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* B2B Specializations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            title: "18K Jewellery Wholesalers",
            desc: "Fast-moving lightweight 18K yellow & rose gold collections engineered for modern retail counters.",
          },
          {
            title: "Chain Manufacturers",
            desc: "Direct rope, box, curb, hollow & Italian gold/silver chains in calibrated weights with HUID.",
          },
          {
            title: "Ring & Diamond Wholesalers",
            desc: "Bulk casting ring trays and IGI-certified VVS-EF diamond sets at workshop-direct making charges.",
          },
          {
            title: "Gold & Silver Coin Wholesalers",
            desc: "Tamper-proof 24K gold & 999 silver coin trays plus authenticated old silver rupee lots.",
          },
        ].map((card) => (
          <div
            key={card.title}
            className="rounded-2xl bg-white border border-[#C9A449]/45 p-5 shadow-xs space-y-2"
          >
            <h3 className="font-display text-lg font-bold text-[#141210]">
              {card.title}
            </h3>
            <p className="text-xs text-[#5A524F] leading-relaxed">{card.desc}</p>
          </div>
        ))}
      </div>

      {/* Wholesale Lots Grid */}
      <section className="space-y-6">
        <div>
          <h2 className="font-display text-3xl font-bold text-[#141210]">
            Active B2B Wholesale Lots
          </h2>
          <p className="text-sm text-[#5A524F]">
            Lots display as &ldquo;Price on Request&rdquo; publicly. Approved logged-in
            dealers can view live wholesale estimates when enabled.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {lots.map((lot) => (
            <ProductCard
              key={lot.id}
              product={lot}
              whatsappNumber={settings.whatsapp}
            />
          ))}
        </div>
      </section>

      {/* Bulk Enquiry Form */}
      <section id="wholesale-enquiry" className="max-w-3xl mx-auto">
        <LeadForm
          type="WHOLESALE"
          title="B2B Bulk Enquiry & Dealer Onboarding"
          subtitle="Share your GSTIN, category interest, and approximate quantity for our latest wholesale rate sheet."
          whatsappNumber={settings.whatsapp}
          showBusinessFields
        />
      </section>
    </div>
  );
}
