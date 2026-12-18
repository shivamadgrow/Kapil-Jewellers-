import { Suspense } from "react";
import type { Metadata } from "next";
import { ShieldCheck, FileCheck2, Landmark, Plane, Scale, CheckCircle2 } from "lucide-react";
import { LeadForm } from "@/components/LeadForm";
import { getSiteSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Govt Approved Valuer Services in Ahmedabad | Official Jewellery Valuation",
  description:
    "Official Govt Approved Jewellery Valuer in Navrangpura, Ahmedabad for Income Tax, Wealth Tax, Visa/Immigration, Bank Loan/Locker, Insurance & Probate reports.",
};

async function ValuationContent() {
  const settings = await getSiteSettings();
  const purposes = [
    {
      icon: Plane,
      title: "Visa & Immigration Net-Worth",
      desc: "Recognized jewellery valuation certificates for Canada, UK, USA, Australia & Schengen financial sponsorship.",
    },
    {
      icon: Landmark,
      title: "Income Tax & Capital Gains",
      desc: "Fair Market Value (FMV) reports as of 01.04.2001 or date of inheritance/sale for CA & tax filings.",
    },
    {
      icon: FileCheck2,
      title: "Bank Locker, Probate & Partition",
      desc: "Itemized weight, purity, diamond grade, and signed valuation schedules for courts, banks & family estates.",
    },
    {
      icon: Scale,
      title: "Insurance & Fine Art / Antique Coins",
      desc: "Appraisal of heirloom Kundan/Polki jewellery, diamonds, silver bullion, and collectible old silver coins.",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="rounded-3xl bg-gradient-to-br from-[#5E060C] to-[#8B0A12] text-white p-8 sm:p-12 border border-[#C9A96E]/50">
        <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFB84D] text-[#1E1B1A] text-xs font-bold uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4" />
          <span>{settings.tagline}</span>
          {settings.govtValuerLicenceNo && (
            <span>• Reg. No: {settings.govtValuerLicenceNo}</span>
          )}
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold mt-4">
          Official Govt Approved Jewellery & Bullion Valuation
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#EFE5D8]/90 max-w-3xl leading-relaxed">
          Kapil Jewellers provides certified, non-destructive gold, diamond, silver, and
          antique coin valuation reports at our Navrangpura, C.G. Road showroom—accepted
          by banks, Chartered Accountants, embassies, and legal authorities.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {purposes.map((p) => {
          const Icon = p.icon;
          return (
            <div
              key={p.title}
              className="rounded-2xl bg-white border border-[#C9A96E]/45 p-6 space-y-3 shadow-xs"
            >
              <div className="h-11 w-11 rounded-xl bg-[#8B0A12] text-[#FFB84D] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="font-display text-xl font-bold text-[#8B0A12]">{p.title}</h2>
              <p className="text-xs text-[#5A524F] leading-relaxed">{p.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 rounded-2xl bg-[#F7F1EA] border border-[#C9A96E]/50 p-7 space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#8B0A12]">
            Documents & What to Bring
          </h2>
          <ul className="space-y-3 text-sm text-[#1E1B1A]">
            {[
              "Original PAN Card & Aadhaar / Passport copy of owner",
              "Physical jewellery, coins, or silverware for XRF purity inspection",
              "Existing purchase invoices or diamond certificates (if available)",
              "Valuation reference date (for Capital Gains / Income Tax reports)",
              "Bank / Embassy / CA format requirements if specific",
            ].map((doc) => (
              <li key={doc} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#F28C1B] shrink-0 mt-0.5" />
                <span>{doc}</span>
              </li>
            ))}
          </ul>
          <div className="rounded-xl bg-white p-4 border border-[#C9A96E]/40 text-xs text-[#5A524F]">
            <strong className="text-[#8B0A12]">Same-Day Turnaround:</strong> Most retail
            & visa valuation certificates are prepared same-day at our C.G. Road office
            between 10:30 AM and 8:30 PM.
          </div>
        </div>

        <div className="lg:col-span-7">
          <LeadForm
            type="VALUATION"
            title="Schedule a Govt Approved Valuation Appointment"
            subtitle="Tell us the purpose (Visa, Tax, Bank, Insurance) and approximate item count."
            whatsappNumber={settings.whatsapp}
            showPreferredDate
          />
        </div>
      </div>
    </div>
  );
}

export default function ValuationServicesPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading valuation services...</div>}>
      <ValuationContent />
    </Suspense>
  );
}
