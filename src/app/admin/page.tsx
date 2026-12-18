import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireAdminOrStaff } from "@/lib/auth";
import {
  getCategories,
  getMetalRates,
  getProducts,
  getSiteSettings,
} from "@/lib/data";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

async function AdminContent() {
  const user = await requireAdminOrStaff();
  if (!user) {
    redirect("/admin/login");
  }

  const [products, categories, rates, settings] = await Promise.all([
    getProducts({ showWholesale: true }),
    getCategories(),
    getMetalRates(),
    getSiteSettings(),
  ]);

  let leads: Array<{
    id: string;
    type: string;
    name: string;
    phone: string;
    email: string | null;
    city: string | null;
    businessName: string | null;
    gstNumber: string | null;
    productName: string | null;
    metal: string | null;
    purity: string | null;
    weightGrams: number | null;
    estimatedValue: number | null;
    message: string | null;
    preferredDate: string | null;
    status: string;
    notes: string | null;
    createdAt: string;
  }> = [];

  let stats = {
    totalProducts: products.length,
    totalLeads: 0,
    leadsByType: [] as Array<{ type: string; count: number }>,
    topProducts: products.slice(0, 5).map((p) => ({
      id: p.id,
      sku: p.sku,
      name: p.name,
      viewCount: p.viewCount,
      enquiryCount: p.enquiryCount,
    })),
  };

  if (isDatabaseConfigured()) {
    try {
      const [dbLeads, totalProducts, totalLeads, byType, top] = await Promise.all([
        prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 200 }),
        prisma.product.count(),
        prisma.lead.count(),
        prisma.lead.groupBy({ by: ["type"], _count: { _all: true } }),
        prisma.product.findMany({
          orderBy: [{ enquiryCount: "desc" }, { viewCount: "desc" }],
          take: 8,
          select: {
            id: true,
            sku: true,
            name: true,
            viewCount: true,
            enquiryCount: true,
          },
        }),
      ]);

      leads = dbLeads.map((l) => ({
        ...l,
        createdAt: l.createdAt.toISOString(),
      }));

      stats = {
        totalProducts,
        totalLeads,
        leadsByType: byType.map((b) => ({ type: b.type, count: b._count._all })),
        topProducts: top,
      };
    } catch {}
  }

  return (
    <AdminDashboardClient
      user={user}
      initialProducts={products}
      categories={categories}
      initialRates={rates}
      initialLeads={leads}
      initialSettings={settings}
      stats={stats}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading admin console...</div>}>
      <AdminContent />
    </Suspense>
  );
}
