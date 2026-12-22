import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import {
  DEFAULT_METAL_RATES,
  calculateProductPrice,
  type MetalRateEntry,
  type PriceBreakdown,
} from "@/lib/pricing";
import {
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  buildCatalogSlug,
  DEFAULT_HERO_SLIDES,
  DEFAULT_TESTIMONIALS,
  DEFAULT_GALLERY_ITEMS,
  DEFAULT_BLOG_POSTS,
} from "../../prisma/catalog-data";

export interface HeroSlideData {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  image: string;
}

export interface TestimonialData {
  id: string;
  name: string;
  location: string;
  category: string;
  quote: string;
  rating: number;
}

export interface OfferData {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
}

export interface SiteSettingsData {
  brandName: string;
  tagline: string;
  trustedSinceYear: string;
  govtValuerLicenceNo: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  googleMapsEmbedUrl: string;
  googleBusinessUrl: string;
  announcementText: string;
  announcementActive: boolean;
  popupTitle: string;
  popupOffer: string;
  popupActive: boolean;
  showWholesaleRatesToDealers: boolean;
  watermarkEnabled: boolean;
  retailMarginPct: number;
  wholesaleMarginPct: number;
  heroSlides: HeroSlideData[];
  testimonials: TestimonialData[];
  offers: OfferData[];
}

export interface CategoryData {
  id: string;
  name: string;
  slug: string;
  description: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  image: string;
  sortOrder: number;
  featured: boolean;
  productCount?: number;
}

export interface ProductWithPrice {
  id: string;
  sku: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  metal: string;
  purity: string;
  weightGrams: number;
  makingChargePct: number;
  makingChargeFlat: number;
  diamondCarat: number | null;
  diamondClarity: string | null;
  fixedPrice: number | null;
  isWholesaleOnly: boolean;
  priceOnRequest: boolean;
  occasion: string;
  gender: string;
  style: string;
  images: string[];
  thumbnail: string;
  tags: string[];
  stockStatus: string;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestseller: boolean;
  coinYear: string | null;
  coinCondition: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  altText: string | null;
  viewCount: number;
  enquiryCount: number;
  price: PriceBreakdown;
  wholesalePrice?: PriceBreakdown;
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  brandName: "Suvarna Shilpi Jewellers",
  tagline: "A Govt Approved Valuer",
  trustedSinceYear: "1998",
  govtValuerLicenceNo: "",
  phone: "097258 16464",
  whatsapp: "919725816464",
  email: "info@suvarnashilpi.in",
  address:
    "Chimanlal Girdharlal Rd, Near Amar Complex, Swastik Society, Navrangpura, Ahmedabad, Gujarat 380009",
  hours: "Open Daily: 10:30 AM – 8:30 PM",
  googleMapsEmbedUrl:
    "https://www.google.com/maps?q=Suvarna+Shilpi+Jewellers+Chimanlal+Girdharlal+Rd+Near+Amar+Complex+Swastik+Society+Navrangpura+Ahmedabad+380009&output=embed",
  googleBusinessUrl:
    "https://maps.google.com/?q=Chimanlal+Girdharlal+Rd+Near+Amar+Complex+Swastik+Society+Navrangpura+Ahmedabad+380009",
  announcementText:
    "Factory-to-Customer Pricing from Our In-House Workshop • Govt Approved Gold & Silver Valuation Daily till 8:30 PM",
  announcementActive: true,
  popupTitle: "Factory-Direct Jewellery & Govt Approved Valuation",
  popupOffer:
    "Enjoy in-house workshop making charges on 22K & 18K jewellery, certified VVS-EF diamonds, or instant highest buyback value for old gold, silver & old silver coins.",
  popupActive: true,
  showWholesaleRatesToDealers: true,
  watermarkEnabled: true,
  retailMarginPct: 0,
  wholesaleMarginPct: 0,
  heroSlides: DEFAULT_HERO_SLIDES,
  testimonials: DEFAULT_TESTIMONIALS,
  offers: [
    {
      id: "off-1",
      title: "Zero Middleman Workshop Pricing",
      subtitle: "Chains & Rings direct from our C.G. Road manufacturing division",
      badge: "FACTORY DIRECT",
    },
    {
      id: "off-2",
      title: "Highest Buyback on Old Gold & Old Silver Coins",
      subtitle: "Live XRF testing in front of you with instant bank transfer",
      badge: "GOVT VALUER",
    },
  ],
};

function getFallbackCategories(): CategoryData[] {
  return SEED_CATEGORIES.map((c, idx) => ({
    id: `cat-${idx + 1}`,
    ...c,
  }));
}

function getFallbackProducts(
  rates: MetalRateEntry[],
  settings: SiteSettingsData,
  showWholesale = false
): ProductWithPrice[] {
  const catMap = new Map(SEED_CATEGORIES.map((c, idx) => [c.slug, { id: `cat-${idx + 1}`, ...c }]));
  return SEED_PRODUCTS.map((p, idx) => {
    const cat = catMap.get(p.categorySlug);
    const skuLower = p.sku.toLowerCase();
    const img1 = `/products/${skuLower}-1.webp`;
    const img2 = `/products/${skuLower}-2.webp`;
    const price = calculateProductPrice(
      {
        metal: p.metal,
        purity: p.purity,
        weightGrams: p.weightGrams,
        makingChargePct: p.makingChargePct,
        makingChargeFlat: p.makingChargeFlat ?? 0,
        diamondCarat: p.diamondCarat,
        fixedPrice: p.fixedPrice,
        isWholesaleOnly: p.isWholesaleOnly,
        priceOnRequest: p.priceOnRequest,
      },
      rates,
      {
        isWholesale: false,
        retailMarginPct: settings.retailMarginPct,
      }
    );
    const wholesalePrice = showWholesale
      ? calculateProductPrice(
          {
            metal: p.metal,
            purity: p.purity,
            weightGrams: p.weightGrams,
            makingChargePct: p.makingChargePct,
            makingChargeFlat: p.makingChargeFlat ?? 0,
            diamondCarat: p.diamondCarat,
            fixedPrice: p.fixedPrice,
            isWholesaleOnly: false,
            priceOnRequest: false,
          },
          rates,
          {
            isWholesale: true,
            wholesaleMarginPct: settings.wholesaleMarginPct,
          }
        )
      : undefined;

    return {
      id: `prod-${idx + 1}`,
      sku: p.sku,
      name: p.name,
      slug: buildCatalogSlug(p.name, p.sku),
      shortDescription: p.shortDescription,
      description: p.description,
      categoryId: cat?.id || "cat-1",
      categoryName: cat?.name || "Gold Jewellery",
      categorySlug: p.categorySlug,
      metal: p.metal,
      purity: p.purity,
      weightGrams: p.weightGrams,
      makingChargePct: p.makingChargePct,
      makingChargeFlat: p.makingChargeFlat ?? 0,
      diamondCarat: p.diamondCarat ?? null,
      diamondClarity: p.diamondClarity ?? null,
      fixedPrice: p.fixedPrice ?? null,
      isWholesaleOnly: Boolean(p.isWholesaleOnly),
      priceOnRequest: Boolean(p.priceOnRequest),
      occasion: p.occasion,
      gender: p.gender,
      style: p.style,
      images: [img1, img2],
      thumbnail: img1,
      tags: p.tags,
      stockStatus: "IN_STOCK",
      isFeatured: Boolean(p.isFeatured),
      isNewArrival: Boolean(p.isNewArrival),
      isBestseller: Boolean(p.isBestseller),
      coinYear: p.coinYear ?? null,
      coinCondition: p.coinCondition ?? null,
      seoTitle: `${p.name} (${p.purity}) | Suvarna Shilpi Jewellers Ahmedabad`,
      seoDescription: p.shortDescription,
      altText: `${p.name} in ${p.purity} ${p.metal.toLowerCase()}`,
      viewCount: 0,
      enquiryCount: 0,
      price,
      wholesalePrice,
    };
  });
}

export async function getSiteSettings(): Promise<SiteSettingsData> {
  if (!isDatabaseConfigured()) return DEFAULT_SITE_SETTINGS;
  try {
    const row = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    if (!row) return DEFAULT_SITE_SETTINGS;
    return {
      brandName: row.brandName,
      tagline: row.tagline,
      trustedSinceYear: row.trustedSinceYear,
      govtValuerLicenceNo: row.govtValuerLicenceNo,
      phone: row.phone,
      whatsapp: row.whatsapp,
      email: row.email,
      address: row.address,
      hours: row.hours,
      googleMapsEmbedUrl: row.googleMapsEmbedUrl,
      googleBusinessUrl: row.googleBusinessUrl,
      announcementText: row.announcementText,
      announcementActive: row.announcementActive,
      popupTitle: row.popupTitle,
      popupOffer: row.popupOffer,
      popupActive: row.popupActive,
      showWholesaleRatesToDealers: row.showWholesaleRatesToDealers,
      watermarkEnabled: row.watermarkEnabled,
      retailMarginPct: row.retailMarginPct,
      wholesaleMarginPct: row.wholesaleMarginPct,
      heroSlides: Array.isArray(row.heroSlides) && row.heroSlides.length > 0
        ? (row.heroSlides as unknown as HeroSlideData[])
        : DEFAULT_HERO_SLIDES,
      testimonials: Array.isArray(row.testimonials) && row.testimonials.length > 0
        ? (row.testimonials as unknown as TestimonialData[])
        : DEFAULT_TESTIMONIALS,
      offers: Array.isArray(row.offers)
        ? (row.offers as unknown as OfferData[])
        : DEFAULT_SITE_SETTINGS.offers,
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function getMetalRates(): Promise<MetalRateEntry[]> {
  if (!isDatabaseConfigured()) return DEFAULT_METAL_RATES;
  try {
    const rows = await prisma.metalRate.findMany({ orderBy: { key: "asc" } });
    if (!rows || rows.length === 0) return DEFAULT_METAL_RATES;
    return rows.map((r) => ({
      key: r.key,
      label: r.label,
      purityFactor: r.purityFactor,
      retailRatePerGram: r.retailRatePerGram,
      wholesaleRatePerGram: r.wholesaleRatePerGram,
      buybackDeductionPct: r.buybackDeductionPct,
      gstPct: r.gstPct,
      source: r.source,
      updatedAt: r.updatedAt.toISOString(),
    }));
  } catch {
    return DEFAULT_METAL_RATES;
  }
}

export async function getCategories(): Promise<CategoryData[]> {
  if (!isDatabaseConfigured()) return getFallbackCategories();
  try {
    const rows = await prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: true } } },
    });
    if (!rows || rows.length === 0) return getFallbackCategories();
    return rows.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      seoTitle: c.seoTitle,
      seoDescription: c.seoDescription,
      image: c.image,
      sortOrder: c.sortOrder,
      featured: c.featured,
      productCount: c._count.products,
    }));
  } catch {
    return getFallbackCategories();
  }
}

export interface ProductQueryFilters {
  category?: string;
  metal?: string;
  purity?: string;
  occasion?: string;
  gender?: string;
  style?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  minWeight?: number;
  maxWeight?: number;
  featured?: boolean;
  newArrival?: boolean;
  bestseller?: boolean;
  wholesaleOnly?: boolean;
  onlyCollectibleCoins?: boolean;
  sort?: string;
  limit?: number;
  showWholesale?: boolean;
}

export async function getProducts(
  filters: ProductQueryFilters = {}
): Promise<ProductWithPrice[]> {
  const [rates, settings] = await Promise.all([getMetalRates(), getSiteSettings()]);
  const showWholesale = Boolean(filters.showWholesale && settings.showWholesaleRatesToDealers);

  let items: ProductWithPrice[] = [];

  if (isDatabaseConfigured()) {
    try {
      const dbProducts = await prisma.product.findMany({
        include: { category: true },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      });
      if (dbProducts.length > 0) {
        items = dbProducts.map((p) => {
          const price = calculateProductPrice(
            {
              metal: p.metal,
              purity: p.purity,
              weightGrams: p.weightGrams,
              makingChargePct: p.makingChargePct,
              makingChargeFlat: p.makingChargeFlat,
              diamondCarat: p.diamondCarat,
              fixedPrice: p.fixedPrice,
              isWholesaleOnly: p.isWholesaleOnly,
              priceOnRequest: p.priceOnRequest,
            },
            rates,
            { isWholesale: false, retailMarginPct: settings.retailMarginPct }
          );
          const wholesalePrice = showWholesale
            ? calculateProductPrice(
                {
                  metal: p.metal,
                  purity: p.purity,
                  weightGrams: p.weightGrams,
                  makingChargePct: p.makingChargePct,
                  makingChargeFlat: p.makingChargeFlat,
                  diamondCarat: p.diamondCarat,
                  fixedPrice: p.fixedPrice,
                  isWholesaleOnly: false,
                  priceOnRequest: false,
                },
                rates,
                { isWholesale: true, wholesaleMarginPct: settings.wholesaleMarginPct }
              )
            : undefined;

          return {
            id: p.id,
            sku: p.sku,
            name: p.name,
            slug: p.slug,
            shortDescription: p.shortDescription,
            description: p.description,
            categoryId: p.categoryId,
            categoryName: p.category.name,
            categorySlug: p.category.slug,
            metal: p.metal,
            purity: p.purity,
            weightGrams: p.weightGrams,
            makingChargePct: p.makingChargePct,
            makingChargeFlat: p.makingChargeFlat,
            diamondCarat: p.diamondCarat,
            diamondClarity: p.diamondClarity,
            fixedPrice: p.fixedPrice,
            isWholesaleOnly: p.isWholesaleOnly,
            priceOnRequest: p.priceOnRequest,
            occasion: p.occasion,
            gender: p.gender,
            style: p.style,
            images: p.images,
            thumbnail: p.thumbnail,
            tags: p.tags,
            stockStatus: p.stockStatus,
            isFeatured: p.isFeatured,
            isNewArrival: p.isNewArrival,
            isBestseller: p.isBestseller,
            coinYear: p.coinYear,
            coinCondition: p.coinCondition,
            seoTitle: p.seoTitle,
            seoDescription: p.seoDescription,
            altText: p.altText,
            viewCount: p.viewCount,
            enquiryCount: p.enquiryCount,
            price,
            wholesalePrice,
          };
        });
      }
    } catch {
      // Fallback below
    }
  }

  if (items.length === 0) {
    items = getFallbackProducts(rates, settings, showWholesale);
  }

  // Apply rich filters uniformly
  const q = filters.search?.trim().toLowerCase();
  let filtered = items.filter((item) => {
    if (filters.category && item.categorySlug !== filters.category) return false;
    if (filters.metal && item.metal.toUpperCase() !== filters.metal.toUpperCase()) return false;
    if (filters.purity && item.purity.toUpperCase() !== filters.purity.toUpperCase()) return false;
    if (filters.occasion && item.occasion.toLowerCase() !== filters.occasion.toLowerCase())
      return false;
    if (filters.gender && item.gender.toUpperCase() !== filters.gender.toUpperCase()) return false;
    if (filters.style && item.style.toUpperCase() !== filters.style.toUpperCase()) return false;
    if (filters.featured && !item.isFeatured) return false;
    if (filters.newArrival && !item.isNewArrival) return false;
    if (filters.bestseller && !item.isBestseller) return false;
    if (filters.wholesaleOnly && !item.isWholesaleOnly) return false;
    if (filters.onlyCollectibleCoins && !item.coinYear) return false;
    if (typeof filters.minWeight === "number" && item.weightGrams < filters.minWeight)
      return false;
    if (typeof filters.maxWeight === "number" && item.weightGrams > filters.maxWeight)
      return false;
    if (
      typeof filters.minPrice === "number" &&
      !item.price.isPriceOnRequest &&
      item.price.totalPrice < filters.minPrice
    )
      return false;
    if (
      typeof filters.maxPrice === "number" &&
      !item.price.isPriceOnRequest &&
      item.price.totalPrice > filters.maxPrice
    )
      return false;
    if (q) {
      const hay = [
        item.name,
        item.sku,
        item.shortDescription,
        item.categoryName,
        item.metal,
        item.purity,
        item.style,
        ...item.tags,
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  switch (filters.sort) {
    case "price-asc":
      filtered = [...filtered].sort((a, b) => a.price.totalPrice - b.price.totalPrice);
      break;
    case "price-desc":
      filtered = [...filtered].sort((a, b) => b.price.totalPrice - a.price.totalPrice);
      break;
    case "weight-asc":
      filtered = [...filtered].sort((a, b) => a.weightGrams - b.weightGrams);
      break;
    case "weight-desc":
      filtered = [...filtered].sort((a, b) => b.weightGrams - a.weightGrams);
      break;
    case "newest":
      filtered = [...filtered].sort(
        (a, b) => Number(b.isNewArrival) - Number(a.isNewArrival)
      );
      break;
    default:
      filtered = [...filtered].sort(
        (a, b) =>
          Number(b.isFeatured) +
          Number(b.isBestseller) -
          (Number(a.isFeatured) + Number(a.isBestseller))
      );
  }

  if (filters.limit && filters.limit > 0) {
    return filtered.slice(0, filters.limit);
  }
  return filtered;
}

export async function getProductBySlug(
  slug: string,
  showWholesale = false
): Promise<{ product: ProductWithPrice | null; related: ProductWithPrice[] }> {
  const all = await getProducts({ showWholesale });
  const product = all.find((p) => p.slug === slug) || null;
  if (!product) return { product: null, related: [] };

  if (isDatabaseConfigured()) {
    prisma.product
      .update({
        where: { slug },
        data: { viewCount: { increment: 1 } },
      })
      .catch(() => {});
  }

  const related = all
    .filter((p) => p.slug !== slug && p.categorySlug === product.categorySlug)
    .slice(0, 4);

  return { product, related };
}

export async function getGalleryItems() {
  if (!isDatabaseConfigured()) return DEFAULT_GALLERY_ITEMS;
  try {
    const rows = await prisma.galleryItem.findMany({ orderBy: { sortOrder: "asc" } });
    return rows.length > 0 ? rows : DEFAULT_GALLERY_ITEMS;
  } catch {
    return DEFAULT_GALLERY_ITEMS;
  }
}

export async function getBlogPosts() {
  if (!isDatabaseConfigured()) {
    return DEFAULT_BLOG_POSTS.map((p, idx) => ({
      ...p,
      id: `blog-${idx + 1}`,
      createdAt: new Date("2026-12-01").toISOString(),
    }));
  }
  try {
    const rows = await prisma.blogPost.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
    });
    if (rows.length === 0) {
      return DEFAULT_BLOG_POSTS.map((p, idx) => ({
        ...p,
        id: `blog-${idx + 1}`,
        createdAt: new Date("2026-12-01").toISOString(),
      }));
    }
    return rows.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    }));
  } catch {
    return DEFAULT_BLOG_POSTS.map((p, idx) => ({
      ...p,
      id: `blog-${idx + 1}`,
      createdAt: new Date("2026-12-01").toISOString(),
    }));
  }
}
