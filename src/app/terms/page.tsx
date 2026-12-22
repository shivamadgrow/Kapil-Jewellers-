import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#141210]">
        Terms of Service & Pricing Disclaimer
      </h1>
      <p className="text-sm text-[#5A524F] leading-relaxed">
        1. <strong>Live Bullion Pricing:</strong> Displayed jewellery and bullion prices are
        calculated dynamically from reference gold/silver rates, estimated net weights, and
        applicable making charges + 3% GST. Final invoice values are locked at the time of
        showroom confirmation or wholesale proforma order.
      </p>
      <p className="text-sm text-[#5A524F] leading-relaxed">
        2. <strong>Old Gold & Silver Buyback Estimates:</strong> Online buyback calculator
        figures are indicative estimates. Final payouts follow physical inspection, XRF
        purity testing, stone/lac weight deduction, and statutory KYC verification at our
        Navrangpura showroom.
      </p>
      <p className="text-sm text-[#5A524F] leading-relaxed">
        3. <strong>Wholesale B2B Orders:</strong> Wholesale lots and dealer rates apply to
        verified jewellery trade partners and bulk orders subject to availability and GST
        documentation.
      </p>
    </div>
  );
}
