import { Suspense } from "react";
import type { Metadata } from "next";
import { WholesalePortalClient } from "@/components/WholesalePortalClient";
import { getProducts, getSiteSettings } from "@/lib/data";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Wholesale B2B Jewellery, Chains, Rings & Coins | Ahmedabad",
  description:
    "Partner with Suvarna Shilpi Jewellers — 18K jewellery wholesalers, ring wholesalers, chain manufacturers, designer diamond wholesalers, and gold & silver coin wholesalers in Ahmedabad.",
};

async function WholesaleContent() {
  const user = await getSessionUser();
  const showWholesale =
    user?.role === "ADMIN" ||
    user?.role === "STAFF" ||
    user?.role === "WHOLESALE_DEALER";

  const [lots, settings] = await Promise.all([
    getProducts({ wholesaleOnly: true, showWholesale }),
    getSiteSettings(),
  ]);

  return (
    <WholesalePortalClient
      lots={lots}
      settings={settings}
      dealerUser={user}
    />
  );
}

export default function WholesalePage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading B2B portal...</div>}>
      <WholesaleContent />
    </Suspense>
  );
}
