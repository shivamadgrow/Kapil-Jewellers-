export interface MetalRateEntry {
  key: string;
  label: string;
  purityFactor: number;
  retailRatePerGram: number;
  wholesaleRatePerGram: number;
  buybackDeductionPct: number;
  gstPct: number;
  source?: string;
  updatedAt?: Date | string;
}

export interface PriceableProduct {
  metal: string;
  purity: string;
  weightGrams: number;
  makingChargePct: number;
  makingChargeFlat: number;
  diamondCarat?: number | null;
  fixedPrice?: number | null;
  isWholesaleOnly?: boolean;
  priceOnRequest?: boolean;
}

export interface PriceBreakdown {
  displayText: string;
  isPriceOnRequest: boolean;
  ratePerGram: number;
  metalValue: number;
  makingCharge: number;
  subtotal: number;
  gstAmount: number;
  gstPct: number;
  totalPrice: number;
}

export const PURITY_FACTORS: Record<string, number> = {
  "24K": 0.999,
  "22K": 0.916,
  "18K": 0.75,
  "14K": 0.585,
  "999": 0.999,
  "925": 0.925,
  OLD_SILVER: 0.85,
};

export const DEFAULT_METAL_RATES: MetalRateEntry[] = [
  {
    key: "GOLD_24K",
    label: "Gold 24K (999)",
    purityFactor: 0.999,
    retailRatePerGram: 7850,
    wholesaleRatePerGram: 7790,
    buybackDeductionPct: 1.5,
    gstPct: 3,
    source: "Ahmedabad Bullion Reference",
  },
  {
    key: "GOLD_22K",
    label: "Gold 22K (916)",
    purityFactor: 0.916,
    retailRatePerGram: 7210,
    wholesaleRatePerGram: 7130,
    buybackDeductionPct: 2.0,
    gstPct: 3,
    source: "Ahmedabad Bullion Reference",
  },
  {
    key: "GOLD_18K",
    label: "Gold 18K (750)",
    purityFactor: 0.75,
    retailRatePerGram: 5910,
    wholesaleRatePerGram: 5830,
    buybackDeductionPct: 3.0,
    gstPct: 3,
    source: "Ahmedabad Bullion Reference",
  },
  {
    key: "GOLD_14K",
    label: "Gold 14K (585)",
    purityFactor: 0.585,
    retailRatePerGram: 4620,
    wholesaleRatePerGram: 4540,
    buybackDeductionPct: 4.0,
    gstPct: 3,
    source: "Ahmedabad Bullion Reference",
  },
  {
    key: "SILVER_999",
    label: "Silver 999 (Fine)",
    purityFactor: 0.999,
    retailRatePerGram: 98,
    wholesaleRatePerGram: 95,
    buybackDeductionPct: 3.0,
    gstPct: 3,
    source: "Ahmedabad Bullion Reference",
  },
  {
    key: "SILVER_925",
    label: "Silver 925 (Sterling)",
    purityFactor: 0.925,
    retailRatePerGram: 91,
    wholesaleRatePerGram: 88,
    buybackDeductionPct: 5.0,
    gstPct: 3,
    source: "Ahmedabad Bullion Reference",
  },
];

export function buildCatalogSlug(name: string, sku: string): string {
  const slugPart = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `${slugPart}-${sku.toLowerCase()}`;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function resolveRateEntry(
  metal: string,
  purity: string,
  rates: MetalRateEntry[]
): MetalRateEntry {
  const m = metal.toUpperCase();
  const p = purity.toUpperCase();
  let key = "GOLD_22K";
  if (m === "SILVER") {
    key = p === "925" || p === "OLD_SILVER" ? "SILVER_925" : "SILVER_999";
  } else if (m === "DIAMOND") {
    key = p === "14K" ? "GOLD_14K" : p === "22K" ? "GOLD_22K" : "GOLD_18K";
  } else {
    if (p === "24K" || p === "999") key = "GOLD_24K";
    else if (p === "18K" || p === "750") key = "GOLD_18K";
    else if (p === "14K" || p === "585") key = "GOLD_14K";
    else key = "GOLD_22K";
  }
  return (
    rates.find((r) => r.key === key) ||
    DEFAULT_METAL_RATES.find((r) => r.key === key) ||
    DEFAULT_METAL_RATES[1]
  );
}

export function calculateProductPrice(
  product: PriceableProduct,
  rates: MetalRateEntry[],
  options?: {
    isWholesale?: boolean;
    retailMarginPct?: number;
    wholesaleMarginPct?: number;
  }
): PriceBreakdown {
  const isWholesale = Boolean(options?.isWholesale);
  if (product.priceOnRequest || (product.isWholesaleOnly && !isWholesale)) {
    return {
      displayText: "Price on Request",
      isPriceOnRequest: true,
      ratePerGram: 0,
      metalValue: 0,
      makingCharge: 0,
      subtotal: 0,
      gstAmount: 0,
      gstPct: 3,
      totalPrice: 0,
    };
  }

  const rate = resolveRateEntry(product.metal, product.purity, rates);
  const ratePerGram = isWholesale ? rate.wholesaleRatePerGram : rate.retailRatePerGram;

  if (product.fixedPrice && product.fixedPrice > 0) {
    const marginMultiplier = isWholesale
      ? 1 + (options?.wholesaleMarginPct ?? 0) / 100 - 0.08
      : 1 + (options?.retailMarginPct ?? 0) / 100;
    const subtotal = Math.round(product.fixedPrice * marginMultiplier);
    const gstAmount = Math.round(subtotal * (rate.gstPct / 100));
    const totalPrice = subtotal + gstAmount;
    return {
      displayText: formatINR(totalPrice),
      isPriceOnRequest: false,
      ratePerGram,
      metalValue: subtotal,
      makingCharge: 0,
      subtotal,
      gstAmount,
      gstPct: rate.gstPct,
      totalPrice,
    };
  }

  const metalValue = product.weightGrams * ratePerGram;
  const effectiveMakingPct = isWholesale
    ? Math.max(2, product.makingChargePct * 0.55)
    : product.makingChargePct;
  const diamondEstimate =
    product.metal === "DIAMOND" && product.diamondCarat
      ? product.diamondCarat * (isWholesale ? 52000 : 62000)
      : 0;
  const makingCharge =
    metalValue * (effectiveMakingPct / 100) +
    (isWholesale ? product.makingChargeFlat * 0.6 : product.makingChargeFlat);
  const marginPct = isWholesale
    ? options?.wholesaleMarginPct ?? 0
    : options?.retailMarginPct ?? 0;
  const subtotal = (metalValue + makingCharge + diamondEstimate) * (1 + marginPct / 100);
  const gstAmount = subtotal * (rate.gstPct / 100);
  const totalPrice = Math.round(subtotal + gstAmount);

  return {
    displayText: formatINR(totalPrice),
    isPriceOnRequest: false,
    ratePerGram,
    metalValue: Math.round(metalValue),
    makingCharge: Math.round(makingCharge),
    subtotal: Math.round(subtotal),
    gstAmount: Math.round(gstAmount),
    gstPct: rate.gstPct,
    totalPrice,
  };
}

export function calculateBuybackEstimate(params: {
  metal: "GOLD" | "SILVER";
  purity: string;
  weightGrams: number;
  rates: MetalRateEntry[];
}) {
  const { metal, purity, weightGrams, rates } = params;
  const rate = resolveRateEntry(metal, purity, rates);
  const base24Or999 =
    metal === "GOLD"
      ? rates.find((r) => r.key === "GOLD_24K")?.retailRatePerGram ?? 7850
      : rates.find((r) => r.key === "SILVER_999")?.retailRatePerGram ?? 98;

  const factor = PURITY_FACTORS[purity.toUpperCase()] ?? rate.purityFactor;
  const effectiveRatePerGram =
    purity.toUpperCase() === "OLD_SILVER"
      ? base24Or999 * factor
      : rate.retailRatePerGram || base24Or999 * factor;

  const grossValue = weightGrams * effectiveRatePerGram;
  const deductionPct =
    purity.toUpperCase() === "OLD_SILVER" ? 6 : rate.buybackDeductionPct;
  const deductionAmount = grossValue * (deductionPct / 100);
  const estimatedPayout = Math.max(0, Math.round(grossValue - deductionAmount));

  return {
    ratePerGram: Math.round(effectiveRatePerGram),
    grossValue: Math.round(grossValue),
    deductionPct,
    deductionAmount: Math.round(deductionAmount),
    estimatedPayout,
  };
}
