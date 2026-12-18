import { NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { requireAdminOrStaff } from "@/lib/auth";

export async function GET() {
  const user = await requireAdminOrStaff();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      totalProducts: 0,
      totalLeads: 0,
      leadsByType: [],
      leadsByStatus: [],
      topProducts: [],
    });
  }

  const [totalProducts, totalLeads, leadsByType, leadsByStatus, topProducts] =
    await Promise.all([
      prisma.product.count(),
      prisma.lead.count(),
      prisma.lead.groupBy({ by: ["type"], _count: { _all: true } }),
      prisma.lead.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.product.findMany({
        orderBy: [{ enquiryCount: "desc" }, { viewCount: "desc" }],
        take: 8,
        select: {
          id: true,
          sku: true,
          name: true,
          viewCount: true,
          enquiryCount: true,
          metal: true,
          purity: true,
        },
      }),
    ]);

  return NextResponse.json({
    totalProducts,
    totalLeads,
    leadsByType,
    leadsByStatus,
    topProducts,
  });
}
