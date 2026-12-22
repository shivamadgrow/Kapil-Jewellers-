import { Suspense } from "react";
import type { Metadata } from "next";
import { Hammer, Sparkles, Gem, ShieldCheck } from "lucide-react";
import { LeadForm } from "@/components/LeadForm";
import { getSiteSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Custom Jewellery & In-House Handcraft Manufacturing | Ahmedabad",
  description:
    "Order bespoke bridal necklaces, custom engagement diamond rings, and handcrafted chains directly from Suvarna Shilpi Jewellers' in-house Ahmedabad workshop.",
};

async function CustomContent() {
  const settings = await getSiteSettings();
  const timeline = [
    { step: "01", title: "Sketch & CAD Blueprint", desc: "Share your photo or idea; our designers craft exact 3D proportions & weight targets." },
    { step: "02", title: "Workshop Wax & Alloying", desc: "22K, 18K, or 14K gold is precision-alloyed in-house for BIS hallmark compliance." },
    { step: "03", title: "Handcraft Karigari", desc: "Master artisans forge, filigree, or assemble every link & setting at our Navrangpura bench." },
    { step: "04", title: "Diamond & Gem Setting", desc: "VVS-EF natural diamonds or Polki/Kundan stones are microscope-set and secured." },
    { step: "05", title: "HUID & Factory Delivery", desc: "Final polish, HUID hallmarking, and delivery at factory-to-customer pricing." },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="rounded-3xl bg-gradient-to-r from-[#171411] to-[#141210] text-white p-8 sm:p-12 border border-[#C9A449]/50">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5D061] text-[#141210] text-xs font-bold uppercase tracking-wider">
          <Hammer className="w-3.5 h-3.5" />
          In-House Manufacturing & Craft Division
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-bold mt-3">
          Custom Jewellery Crafted Direct in Our Ahmedabad Workshop
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#EDE4D3]/90 max-w-3xl leading-relaxed">
          Have a dream bridal necklace, heritage heirloom recreation, or bespoke solitaire
          ring in mind? Upload your reference image and let our own master karigars bring
          it to life at direct workshop making charges.
        </p>
      </div>

      {/* Workshop Timeline */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {timeline.map((t) => (
          <div
            key={t.step}
            className="rounded-2xl bg-white border border-[#C9A449]/45 p-5 shadow-xs space-y-2"
          >
            <span className="font-display text-2xl font-bold text-[#D4A017]">{t.step}</span>
            <h2 className="font-display text-lg font-bold text-[#141210]">{t.title}</h2>
            <p className="text-xs text-[#5A524F] leading-relaxed">{t.desc}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4 rounded-2xl bg-[#F6F1E7] border border-[#C9A449]/50 p-7">
          <h2 className="font-display text-2xl font-bold text-[#141210]">
            Why Commission From Our Workshop?
          </h2>
          <div className="space-y-3 text-sm text-[#141210]">
            <p className="flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-[#D4A017] shrink-0 mt-1" />
              <span><strong>Zero Middleman Markup:</strong> Pay direct factory making charges even on one-of-a-kind pieces.</span>
            </p>
            <p className="flex items-start gap-2.5">
              <Gem className="w-4 h-4 text-[#D4A017] shrink-0 mt-1" />
              <span><strong>Exchange Old Gold:</strong> Use your existing family gold to craft modern bridal designs with transparent purity credit.</span>
            </p>
            <p className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#D4A017] shrink-0 mt-1" />
              <span><strong>Guaranteed BIS HUID:</strong> Every custom ornament carries official laser hallmarking & weight invoice.</span>
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <LeadForm
            type="CUSTOM_ORDER"
            title="Start Your Custom Jewellery Order"
            subtitle="Upload a reference photo or sketch, choose your metal & budget, and receive a workshop estimate."
            whatsappNumber={settings.whatsapp}
            showCustomDesignFields
          />
        </div>
      </div>
    </div>
  );
}

export default function CustomJewelleryPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading workshop page...</div>}>
      <CustomContent />
    </Suspense>
  );
}
