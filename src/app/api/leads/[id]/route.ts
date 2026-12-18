import { NextResponse } from "next/server";
import { z } from "zod";
import type { LeadStatus } from "@prisma/client";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { requireAdminOrStaff } from "@/lib/auth";
import { sanitizeText } from "@/lib/security";

const patchLeadSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "QUOTED", "CONVERTED", "CLOSED"]).optional(),
  notes: z.string().max(2000).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await requireAdminOrStaff();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = patchLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const updated = await prisma.lead.update({
    where: { id },
    data: {
      ...(parsed.data.status ? { status: parsed.data.status as LeadStatus } : {}),
      ...(typeof parsed.data.notes === "string"
        ? { notes: sanitizeText(parsed.data.notes, 2000) }
        : {}),
    },
  });

  return NextResponse.json({ lead: updated });
}
