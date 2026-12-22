import { Suspense } from "react";
import type { Metadata } from "next";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { getCategories, getProducts, getSiteSettings } from "@/lib/data";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Collections & Showroom Catalogue",
  description:
    "Browse 110+ BIS hallmarked 22K & 18K gold, certified IGI diamond, antique Kundan, silver payal, gold/silver coins & B2B wholesale lots at Suvarna Shilpi Jewellers Ahmedabad.",
};

async function CollectionsContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const user = await getSessionUser();
  const showWholesale =
    user?.role === "ADMIN" ||
    user?.role === "STAFF" ||
    user?.role === "WHOLESALE_DEALER";

  const [products, categories, settings] = await Promise.all([
    getProducts({ showWholesale }),
    getCategories(),
    getSiteSettings(),
  ]);

  return (
    <CatalogBrowser
      initialProducts={products}
      categories={categories}
      whatsappNumber={settings.whatsapp}
      lockedCategorySlug={sp.category || undefined}
      initialSearch={sp.q || ""}
      title="Jewellery & Bullion Collections"
      subtitle="Factory-to-customer pricing straight from our Navrangpura workshop — filter by metal, purity, weight, style, or occasion."
    />
  );
}

export default function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading collection...</div>}>
      <CollectionsContent searchParams={searchParams} />
    </Suspense>
  );
}
