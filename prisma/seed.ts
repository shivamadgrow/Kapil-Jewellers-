import { PrismaClient, UserRole, MetalType, StockStatus, LeadType, LeadStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  buildCatalogSlug,
  DEFAULT_HERO_SLIDES,
  DEFAULT_TESTIMONIALS,
  DEFAULT_GALLERY_ITEMS,
  DEFAULT_BLOG_POSTS,
} from "./catalog-data";
import { DEFAULT_METAL_RATES } from "../src/lib/pricing";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Suvarna Shilpi Jewellers database...");

  // 1. Users (Admin, Staff, Wholesale Dealer)
  const adminHash = await bcrypt.hash(process.env.ADMIN_SEED_PASSWORD || "SuvarnaAdmin@2026", 10);
  const staffHash = await bcrypt.hash(process.env.STAFF_SEED_PASSWORD || "SuvarnaStaff@2026", 10);
  const dealerHash = await bcrypt.hash(process.env.DEALER_SEED_PASSWORD || "DealerB2B@2026", 10);

  await prisma.user.upsert({
    where: { email: "admin@suvarnashilpi.in" },
    update: {},
    create: {
      email: "admin@suvarnashilpi.in",
      name: "Suvarna Shilpi Proprietor (Admin)",
      passwordHash: adminHash,
      role: UserRole.ADMIN,
      active: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "staff@suvarnashilpi.in" },
    update: {},
    create: {
      email: "staff@suvarnashilpi.in",
      name: "Showroom Valuer & Staff",
      passwordHash: staffHash,
      role: UserRole.STAFF,
      active: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "dealer@suvarnashilpi.in" },
    update: {},
    create: {
      email: "dealer@suvarnashilpi.in",
      name: "Gujarat Bullion & Retail Partner",
      passwordHash: dealerHash,
      role: UserRole.WHOLESALE_DEALER,
      companyName: "Shree Ambica Ornaments Pvt. Ltd.",
      gstNumber: "24AABCS1429B1Z5",
      phone: "+91 98250 12345",
      active: true,
    },
  });

  // 2. Live Metal Rates
  for (const r of DEFAULT_METAL_RATES) {
    await prisma.metalRate.upsert({
      where: { key: r.key },
      update: {
        label: r.label,
        purityFactor: r.purityFactor,
      },
      create: {
        key: r.key,
        label: r.label,
        purityFactor: r.purityFactor,
        retailRatePerGram: r.retailRatePerGram,
        wholesaleRatePerGram: r.wholesaleRatePerGram,
        buybackDeductionPct: r.buybackDeductionPct,
        gstPct: r.gstPct,
        source: r.source || "Ahmedabad Bullion Reference",
      },
    });
  }

  // 3. Site Settings
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {
      brandName: "Suvarna Shilpi Jewellers",
      phone: "097258 16464",
      whatsapp: "919725816464",
      email: "info@suvarnashilpi.in",
      address:
        "Chimanlal Girdharlal Rd, Near Amar Complex, Swastik Society, Navrangpura, Ahmedabad, Gujarat 380009",
      googleMapsEmbedUrl:
        "https://www.google.com/maps?q=Suvarna+Shilpi+Jewellers+Chimanlal+Girdharlal+Rd+Near+Amar+Complex+Swastik+Society+Navrangpura+Ahmedabad+380009&output=embed",
      googleBusinessUrl:
        "https://maps.google.com/?q=Chimanlal+Girdharlal+Rd+Near+Amar+Complex+Swastik+Society+Navrangpura+Ahmedabad+380009",
    },
    create: {
      id: "default",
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
    },
  });

  // 4. Categories
  const categoryMap = new Map<string, string>();
  for (const cat of SEED_CATEGORIES) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        seoTitle: cat.seoTitle,
        seoDescription: cat.seoDescription,
        image: cat.image,
        sortOrder: cat.sortOrder,
        featured: cat.featured,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        seoTitle: cat.seoTitle,
        seoDescription: cat.seoDescription,
        image: cat.image,
        sortOrder: cat.sortOrder,
        featured: cat.featured,
      },
    });
    categoryMap.set(cat.slug, saved.id);
  }

  // 5. Products (110+ items)
  for (const p of SEED_PRODUCTS) {
    const categoryId = categoryMap.get(p.categorySlug);
    if (!categoryId) continue;

    const skuLower = p.sku.toLowerCase();
    const slug = buildCatalogSlug(p.name, p.sku);
    const img1 = `/products/${skuLower}-1.webp`;
    const img2 = `/products/${skuLower}-2.webp`;

    await prisma.product.upsert({
      where: { sku: p.sku },
      update: {
        name: p.name,
        slug,
        shortDescription: p.shortDescription,
        description: p.description,
        categoryId,
        metal: p.metal as MetalType,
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
        stockStatus: StockStatus.IN_STOCK,
        isFeatured: Boolean(p.isFeatured),
        isNewArrival: Boolean(p.isNewArrival),
        isBestseller: Boolean(p.isBestseller),
        coinYear: p.coinYear ?? null,
        coinCondition: p.coinCondition ?? null,
        seoTitle: `${p.name} (${p.purity}) | Suvarna Shilpi Jewellers Ahmedabad`,
        seoDescription: `${p.shortDescription} Shop at Suvarna Shilpi Jewellers, C.G. Road, Navrangpura, Ahmedabad — Govt Approved Valuer & in-house manufacturer.`,
        altText: `${p.name} in ${p.purity} ${p.metal.toLowerCase()} — Suvarna Shilpi Jewellers Ahmedabad`,
      },
      create: {
        sku: p.sku,
        name: p.name,
        slug,
        shortDescription: p.shortDescription,
        description: p.description,
        categoryId,
        metal: p.metal as MetalType,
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
        stockStatus: StockStatus.IN_STOCK,
        isFeatured: Boolean(p.isFeatured),
        isNewArrival: Boolean(p.isNewArrival),
        isBestseller: Boolean(p.isBestseller),
        coinYear: p.coinYear ?? null,
        coinCondition: p.coinCondition ?? null,
        seoTitle: `${p.name} (${p.purity}) | Suvarna Shilpi Jewellers Ahmedabad`,
        seoDescription: `${p.shortDescription} Shop at Suvarna Shilpi Jewellers, C.G. Road, Navrangpura, Ahmedabad — Govt Approved Valuer & in-house manufacturer.`,
        altText: `${p.name} in ${p.purity} ${p.metal.toLowerCase()} — Suvarna Shilpi Jewellers Ahmedabad`,
      },
    });
  }

  // 6. Gallery items
  const existingGallery = await prisma.galleryItem.count();
  if (existingGallery === 0) {
    await prisma.galleryItem.createMany({
      data: DEFAULT_GALLERY_ITEMS,
    });
  }

  // 7. Blog posts
  for (const post of DEFAULT_BLOG_POSTS) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        coverImage: post.coverImage,
        tags: post.tags,
        seoTitle: post.seoTitle,
        seoDescription: post.seoDescription,
      },
      create: {
        ...post,
        published: true,
      },
    });
  }

  // 8. Sample Leads for Admin CRM preview (only if empty)
  const existingLeads = await prisma.lead.count();
  if (existingLeads === 0) {
    await prisma.lead.createMany({
      data: [
        {
          type: LeadType.RETAIL,
          name: "Nidhi Parikh",
          phone: "+91 98980 44112",
          email: "nidhi.parikh@example.com",
          city: "Ahmedabad",
          productName: "Maharani 22K Bridal Rani Haar & Choker Suite",
          message: "Visiting Navrangpura showroom tomorrow at 5:30 PM with family.",
          status: LeadStatus.CONTACTED,
          sourcePage: "/product/maharani-22k-bridal-rani-haar-choker-suite-kj-brd-001",
        },
        {
          type: LeadType.WHOLESALE,
          name: "Ramesh Soni",
          phone: "+91 98251 77889",
          businessName: "Soni Brothers Jewellers, Surat",
          gstNumber: "24AABCS9821E1Z2",
          categoryInterest: "18K Designer Diamond Rings & 22K Chains",
          quantity: "40+ pieces / 350g lot",
          message: "Please share wholesale price list & PDF catalogue.",
          status: LeadStatus.QUOTED,
          sourcePage: "/wholesale",
        },
        {
          type: LeadType.BUYBACK,
          name: "Kiranben Dave",
          phone: "+91 94260 55210",
          metal: "GOLD",
          purity: "22K",
          weightGrams: 48.5,
          estimatedValue: 342670,
          message: "Have 48.5g old 22K bangles & 6 Victoria silver coins to sell.",
          status: LeadStatus.NEW,
          sourcePage: "/sell-old-gold",
        },
        {
          type: LeadType.VALUATION,
          name: "CA Vivek Trivedi",
          phone: "+91 98240 66109",
          city: "Navrangpura, Ahmedabad",
          message: "Need Govt Approved Valuer report for visa sponsorship documentation.",
          preferredDate: "2026-12-21",
          status: LeadStatus.NEW,
          sourcePage: "/valuation-services",
        },
      ],
    });
  }

  console.log(`Seed complete! Categories: ${SEED_CATEGORIES.length}, Products: ${SEED_PRODUCTS.length}`);
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
