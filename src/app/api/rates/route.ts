import { NextResponse } from "next/server";
import { z } from "zod";
import { metric } from "@vercel/functions";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { requireAdminOrStaff } from "@/lib/auth";
import { getMetalRates } from "@/lib/data";

const updateRateSchema = z.object({
  rates: z.array(
    z.object({
      key: z.string(),
      retailRatePerGram: z.number().positive(),
      wholesaleRatePerGram: z.number().positive(),
      buybackDeductionPct: z.number().min(0).max(50),
      gstPct: z.number().min(0).max(20).optional(),
      source: z.string().optional(),
    })
  ),
});

export async function GET() {
  const rates = await getMetalRates();
  return NextResponse.json({ rates });
}

export async function PATCH(request: Request) {
  const user = await requireAdminOrStaff();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  try {
    const body = await request.json();
    const parsed = updateRateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid rate payload" }, { status: 400 });
    }

    for (const r of parsed.data.rates) {
      await prisma.metalRate.update({
        where: { key: r.key },
        data: {
          retailRatePerGram: r.retailRatePerGram,
          wholesaleRatePerGram: r.wholesaleRatePerGram,
          buybackDeductionPct: r.buybackDeductionPct,
          ...(typeof r.gstPct === "number" ? { gstPct: r.gstPct } : {}),
          source: r.source || `Updated by ${user.name}`,
        },
      });
    }

    metric("rates.updated", 1, { mode: "manual" });
    const updated = await getMetalRates();
    return NextResponse.json({ rates: updated });
  } catch (err) {
    console.error("Rate update error:", err);
    return NextResponse.json({ error: "Failed to update rates" }, { status: 500 });
  }
}

// Live bullion API sync (supports GOLD_API_KEY or public spot feed fallback)
export async function POST() {
  const user = await requireAdminOrStaff();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await syncLiveBullionRates();
  return NextResponse.json(result);
}

export async function syncLiveBullionRates() {
  const startedAt = performance.now();
  try {
    let gold24kPerGram: number | null = null;
    let silver999PerGram: number | null = null;
    let sourceName = "Bullion API Sync";

    // Try goldapi.io if key is configured
    if (process.env.GOLD_API_KEY) {
      const [gRes, sRes] = await Promise.all([
        fetch("https://www.goldapi.io/api/XAU/INR", {
          headers: { "x-access-token": process.env.GOLD_API_KEY },
          cache: "no-store",
        }),
        fetch("https://www.goldapi.io/api/XAG/INR", {
          headers: { "x-access-token": process.env.GOLD_API_KEY },
          cache: "no-store",
        }),
      ]);
      if (gRes.ok) {
        const gData = await gRes.json();
        if (typeof gData.price_gram_24k === "number") {
          gold24kPerGram = Math.round(gData.price_gram_24k);
          sourceName = "GoldAPI.io (XAU/INR)";
        }
      }
      if (sRes.ok) {
        const sData = await sRes.json();
        if (typeof sData.price_gram_24k === "number") {
          silver999PerGram = Math.round(sData.price_gram_24k);
        }
      }
    }

    // Fallback: public bullion spot + FX calculation via metals.live / open exchange if GOLD_API_KEY absent
    if (!gold24kPerGram) {
      const [spotRes, fxRes] = await Promise.all([
        fetch("https://api.metals.live/v1/spot", { cache: "no-store" }).catch(() => null),
        fetch("https://open.er-api.com/v6/latest/USD", { cache: "no-store" }).catch(() => null),
      ]);
      if (spotRes?.ok && fxRes?.ok) {
        const spots = await spotRes.json();
        const fx = await fxRes.json();
        const inrRate = Number(fx?.rates?.INR);
        if (Array.isArray(spots) && inrRate > 0) {
          const goldObj = spots.find((x: Record<string, number>) => typeof x.gold === "number");
          const silverObj = spots.find((x: Record<string, number>) => typeof x.silver === "number");
          if (goldObj?.gold) {
            // Troy oz = 31.1035g + approx Indian import/bullion parity (~6%)
            gold24kPerGram = Math.round((goldObj.gold / 31.1035) * inrRate * 1.06);
            sourceName = "Live Spot Feed (USD/INR)";
          }
          if (silverObj?.silver) {
            silver999PerGram = Math.round((silverObj.silver / 31.1035) * inrRate * 1.06);
          }
        }
      }
    }

    if (gold24kPerGram && isDatabaseConfigured()) {
      const updates: Array<{ key: string; retail: number; wholesale: number }> = [
        { key: "GOLD_24K", retail: gold24kPerGram, wholesale: Math.round(gold24kPerGram * 0.992) },
        {
          key: "GOLD_22K",
          retail: Math.round(gold24kPerGram * 0.916),
          wholesale: Math.round(gold24kPerGram * 0.908),
        },
        {
          key: "GOLD_18K",
          retail: Math.round(gold24kPerGram * 0.75),
          wholesale: Math.round(gold24kPerGram * 0.742),
        },
        {
          key: "GOLD_14K",
          retail: Math.round(gold24kPerGram * 0.585),
          wholesale: Math.round(gold24kPerGram * 0.578),
        },
      ];
      if (silver999PerGram) {
        updates.push(
          { key: "SILVER_999", retail: silver999PerGram, wholesale: Math.max(1, silver999PerGram - 3) },
          {
            key: "SILVER_925",
            retail: Math.round(silver999PerGram * 0.925),
            wholesale: Math.round(silver999PerGram * 0.9),
          }
        );
      }

      for (const u of updates) {
        await prisma.metalRate.update({
          where: { key: u.key },
          data: {
            retailRatePerGram: u.retail,
            wholesaleRatePerGram: u.wholesale,
            source: sourceName,
          },
        }).catch(() => {});
      }
      metric("rates.sync", 1, { outcome: "live" });
    } else {
      metric("rates.sync", 1, { outcome: "cached_reference" });
    }

    const rates = await getMetalRates();
    return {
      ok: true,
      syncedFromLiveApi: Boolean(gold24kPerGram),
      source: gold24kPerGram ? sourceName : "Existing Admin Reference Rates",
      rates,
    };
  } catch (err) {
    console.error("Bullion sync error:", err);
    metric("rates.sync", 1, { outcome: "error" });
    const rates = await getMetalRates();
    return { ok: false, syncedFromLiveApi: false, rates };
  } finally {
    metric("rates.sync_duration_ms", performance.now() - startedAt);
  }
}
