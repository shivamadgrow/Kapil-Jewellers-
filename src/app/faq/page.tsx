import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQs)",
  description:
    "Answers about Suvarna Shilpi Jewellers Ahmedabad: Govt Approved Valuation, selling old gold & old silver coins, factory-direct making charges, and 18K wholesale orders.",
};

const FAQS = [
  {
    q: "Why does Suvarna Shilpi Jewellers offer lower making charges than other Navrangpura showrooms?",
    a: "We have our own in-house manufacturing and handcraft division in Ahmedabad. Because chains, rings, antique pieces, and diamond mounts are produced directly in our workshop without third-party wholesaler markups, you receive factory-to-customer pricing.",
  },
  {
    q: "How do you test and buy old gold, old silver jewellery, and old silver coins?",
    a: "Every item is weighed on Govt-calibrated scales and inspected in front of you using non-destructive XRF purity testing. Payouts follow live Ahmedabad bullion rates with instant RTGS/NEFT/UPI settlement.",
  },
  {
    q: "Do you issue official Govt Approved Valuer certificates for Visa, Bank & Income Tax?",
    a: "Yes. Our Govt Approved Valuer desk prepares itemized appraisal reports accepted by Chartered Accountants, banks, embassies (visa/immigration), and courts for tax, capital gains, probate, and insurance.",
  },
  {
    q: "Do you deal in old British-India & Princely State silver coins?",
    a: "Yes. We are well-known silver coin dealers and old silver coin dealers in Ahmedabad—both buying and selling authenticated Victoria, Edward VII, George V, George VI, and Gujarat Princely State coins.",
  },
  {
    q: "How can retail jewellers partner for 18K wholesale, rings, chains, or bullion coins?",
    a: "Visit our /wholesale portal to download the automated PDF catalogue, submit your GSTIN and quantity requirement, or sign in with approved dealer credentials to view B2B wholesale rates.",
  },
  {
    q: "What are your Navrangpura showroom hours?",
    a: "Our showroom at Chimanlal Girdharlal Rd, Near Amar Complex, Swastik Society, Navrangpura, Ahmedabad 380009 is open daily till 8:30 PM. Call or WhatsApp 097258 16464.",
  },
];

export default function FaqPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="rounded-3xl bg-gradient-to-r from-[#171411] to-[#141210] text-white p-8 sm:p-10 border border-[#C9A449]/50">
        <p className="text-xs font-bold uppercase tracking-widest text-[#F5D061]">
          Helpful Answers
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold mt-2">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="space-y-4">
        {FAQS.map((f) => (
          <details
            key={f.q}
            open
            className="rounded-2xl bg-white border border-[#C9A449]/45 p-6 shadow-xs"
          >
            <summary className="font-display text-lg font-bold text-[#141210] cursor-pointer">
              {f.q}
            </summary>
            <p className="mt-2.5 text-sm text-[#5A524F] leading-relaxed">{f.a}</p>
          </details>
        ))}
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </div>
  );
}
