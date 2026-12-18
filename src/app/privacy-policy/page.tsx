import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#8B0A12]">
        Privacy Policy
      </h1>
      <p className="text-sm text-[#5A524F] leading-relaxed">
        Kapil Jewellers (&ldquo;A Govt Approved Valuer&rdquo;), located at Swastik, Bhagwati
        Chambers, C.G. Road, Navrangpura, Ahmedabad 380009, respects your privacy. Contact
        details, GST numbers, and reference images submitted through retail, wholesale,
        buyback, valuation, or custom craft enquiry forms are used strictly to respond to
        your request and comply with applicable KYC / bullion regulations.
      </p>
      <p className="text-sm text-[#5A524F] leading-relaxed">
        We never sell or rent customer data. Local browser storage is used only to remember
        your wishlist, selected language (English / Gujarati / Hindi), and cookie notice
        consent. For data updates or deletion requests, call +91 94281 11356 or email
        info@kapiljewellers.in.
      </p>
    </div>
  );
}
