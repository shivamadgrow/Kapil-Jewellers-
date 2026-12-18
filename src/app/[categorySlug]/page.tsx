import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { getCategories, getProducts, getSiteSettings } from "@/lib/data";
import { getSessionUser } from "@/lib/auth";
import { SEED_CATEGORIES } from "../../../prisma/catalog-data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categorySlug: string }>;
}): Promise<Metadata> {
  const { categorySlug } = await params;
  const cat = SEED_CATEGORIES.find((c) => c.slug === categorySlug);
  if (!cat) return { title: "Category Not Found" };
  return {
    title: cat.seoTitle,
    description: cat.seoDescription,
  };
}

async function CategoryContent({
  params,
}: {
  params: Promise<{ categorySlug: string }>;
}) {
  const { categorySlug } = await params;
  const seedCat = SEED_CATEGORIES.find((c) => c.slug === categorySlug);
  if (!seedCat) notFound();

  const user = await getSessionUser();
  const showWholesale =
    user?.role === "ADMIN" ||
    user?.role === "STAFF" ||
    user?.role === "WHOLESALE_DEALER";

  const [products, categories, settings] = await Promise.all([
    getProducts({ category: categorySlug, showWholesale }),
    getCategories(),
    getSiteSettings(),
  ]);

  const activeCategory = categories.find((c) => c.slug === categorySlug) || seedCat;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: "Collections", item: "/collections" },
      {
        "@type": "ListItem",
        position: 3,
        name: activeCategory.name,
        item: `/${categorySlug}`,
      },
    ],
  };

  return (
    <>
      <CatalogBrowser
        initialProducts={products}
        categories={categories}
        whatsappNumber={settings.whatsapp}
        lockedCategorySlug={categorySlug}
        title={activeCategory.name}
        subtitle={activeCategory.description}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
    </>
  );
}

export default function CategoryPage({
  params,
}: {
  params: Promise<{ categorySlug: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading category...</div>}>
      <CategoryContent params={params} />
    </Suspense>
  );
}
