import { Suspense } from "react";
import { HomeView } from "@/components/HomeView";
import {
  getCategories,
  getMetalRates,
  getProducts,
  getSiteSettings,
} from "@/lib/data";
import { getSessionUser } from "@/lib/auth";

async function HomeContent() {
  const user = await getSessionUser();
  const showWholesale =
    user?.role === "ADMIN" ||
    user?.role === "STAFF" ||
    user?.role === "WHOLESALE_DEALER";

  const [settings, rates, categories, featuredProducts, newArrivals, coinProducts] =
    await Promise.all([
      getSiteSettings(),
      getMetalRates(),
      getCategories(),
      getProducts({ featured: true, limit: 8, showWholesale }),
      getProducts({ newArrival: true, limit: 8, showWholesale }),
      getProducts({ search: "Coin", limit: 4, showWholesale }),
    ]);

  return (
    <HomeView
      settings={settings}
      rates={rates}
      categories={categories}
      featuredProducts={featuredProducts}
      newArrivals={newArrivals}
      coinProducts={coinProducts}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center bg-[#FFFDF9]">
          <div className="h-12 w-12 rotate-45 border-2 border-[#8B0A12] bg-[#F7F1EA] animate-pulse" />
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
