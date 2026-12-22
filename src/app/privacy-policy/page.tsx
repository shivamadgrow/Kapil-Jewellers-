import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#141210]">
        Privacy Policy
      </h1>
      <p className="text-sm text-[#5A524F] leading-relaxed">
        Suvarna Shilpi Jewellers (&ldquo;A Govt Approved Valuer&rdquo;), located at
        Chimanlal Girdharlal Rd, Near Amar Complex, Swastik Society, Navrangpura,
        Ahmedabad, Gujarat 380009, respects your privacy. Contact
        details, GST numbers, and reference images submitted through retail, wholesale,
        buyback, valuation, or custom craft enquiry forms are used strictly to respond to
        your request and comply with applicable KYC / bullion regulations.
      </p>
      <p className="text-sm text-[#5A524F] leading-relaxed">
        We never sell or rent customer data. Local browser storage is used only to remember
        your wishlist, selected language (English / Gujarati / Hindi), and cookie notice
        consent. For data updates or deletion requests, call 097258 16464 or email
        info@suvarnashilpi.in.
      </p>
    </div>
  );
}
