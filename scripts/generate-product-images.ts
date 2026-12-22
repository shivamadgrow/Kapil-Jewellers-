import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { SEED_PRODUCTS, SEED_CATEGORIES } from "../prisma/catalog-data";

const SRC_DIR = path.join(process.cwd(), "assets", "studio-sources");
const OUT_DIR = path.join(process.cwd(), "public", "products");

const SOURCES = {
  heroBridal: path.join(SRC_DIR, "hero_obsidian_bridal.jpg"),
  heroDiamond: path.join(SRC_DIR, "hero_obsidian_diamond.jpg"),
  heroCoins: path.join(SRC_DIR, "hero_obsidian_coins.jpg"),
  heroBridalVelvet: path.join(SRC_DIR, "src_hero_bridal_1797589319789.jpg"),
  heroDiamondVelvet: path.join(SRC_DIR, "src_hero_diamond_1797589322813.jpg"),
  heroCoinsVelvet: path.join(SRC_DIR, "src_hero_coins_v2_1797589344078.jpg"),
  heroCoinsAlt: path.join(SRC_DIR, "src_hero_coins_1797589324945.jpg"),
  goldNecklace1: path.join(SRC_DIR, "src_gold_necklace_v2_1797589332918.jpg"),
  goldNecklace2: path.join(SRC_DIR, "src_gold_necklace_1797589319559.jpg"),
  bridalPolki: path.join(SRC_DIR, "bridal_polki_set_1797589351524.jpg"),
  templeHaram: path.join(SRC_DIR, "temple_nakshi_haram_necklace_1797589354621.jpg"),
  goldBangles: path.join(SRC_DIR, "gold_bangles_cnc_diamond_cut_1797589354101.jpg"),
  goldRopeChain: path.join(SRC_DIR, "gold_rope_chain_1797589354991.jpg"),
  solitaireRing: path.join(SRC_DIR, "solitaire_diamond_ring_18k_gold_1797589349574.jpg"),
  diamondNecklace: path.join(SRC_DIR, "diamond_necklace_set_studio_1797589358737.jpg"),
  silverPayal: path.join(SRC_DIR, "bridal_silver_payal_1797589361524.jpg"),
};

interface CropSpec {
  src: string;
  extract?: { left: number; top: number; width: number; height: number };
  macro?: { left: number; top: number; width: number; height: number };
  tintSilver?: boolean;
  flop?: boolean;
}

function getSpecForProduct(
  motif: string,
  metal: string,
  style: string,
  index: number
): CropSpec {
  const alt = index % 2 === 1;

  if (motif === "bridal") {
    return {
      src: alt ? SOURCES.heroBridalVelvet : SOURCES.bridalPolki,
      extract: alt ? { left: 260, top: 80, width: 760, height: 640 } : undefined,
      macro: alt
        ? { left: 420, top: 150, width: 460, height: 460 }
        : { left: 250, top: 120, width: 520, height: 520 },
    };
  }

  if (motif === "choker") {
    return {
      src: SOURCES.bridalPolki,
      extract: { left: 210, top: 90, width: 600, height: 480 },
      macro: { left: 320, top: 160, width: 380, height: 340 },
    };
  }

  if (motif === "necklace" || motif === "wholesale-necklace") {
    if (style === "TEMPLE" || style === "ANTIQUE") {
      return {
        src: SOURCES.templeHaram,
        macro: { left: 290, top: 560, width: 440, height: 430 },
      };
    }
    return {
      src: alt ? SOURCES.goldNecklace2 : SOURCES.goldNecklace1,
      macro: { left: 260, top: 450, width: 500, height: 460 },
      flop: index % 4 === 3,
    };
  }

  if (motif === "diamond-necklace" || motif === "wholesale-diamond") {
    return {
      src: alt ? SOURCES.heroDiamondVelvet : SOURCES.diamondNecklace,
      extract: alt ? { left: 40, top: 40, width: 820, height: 640 } : undefined,
      macro: alt
        ? { left: 330, top: 150, width: 420, height: 420 }
        : { left: 240, top: 440, width: 540, height: 480 },
    };
  }

  if (motif === "earrings" || motif === "studs" || motif === "hoops") {
    if (metal === "SILVER") {
      return {
        src: SOURCES.bridalPolki,
        extract: { left: 95, top: 590, width: 260, height: 290 },
        macro: { left: 730, top: 610, width: 220, height: 250 },
        tintSilver: true,
      };
    }
    return {
      src: alt ? SOURCES.heroBridalVelvet : SOURCES.bridalPolki,
      extract: alt
        ? { left: 90, top: 170, width: 250, height: 270 }
        : { left: 95, top: 590, width: 260, height: 290 },
      macro: alt
        ? { left: 950, top: 340, width: 270, height: 280 }
        : { left: 730, top: 610, width: 220, height: 250 },
    };
  }

  if (motif === "diamond-earrings") {
    return {
      src: SOURCES.diamondNecklace,
      extract: { left: 40, top: 520, width: 200, height: 250 },
      macro: { left: 790, top: 520, width: 195, height: 250 },
    };
  }

  if (motif === "bangles" || motif === "kada") {
    if (metal === "SILVER") {
      return {
        src: SOURCES.goldBangles,
        macro: { left: 320, top: 240, width: 520, height: 480 },
        tintSilver: true,
      };
    }
    if (style === "ANTIQUE" || style === "TEMPLE" || motif === "kada") {
      return {
        src: alt ? SOURCES.heroBridalVelvet : SOURCES.goldBangles,
        extract: alt ? { left: 840, top: 90, width: 440, height: 260 } : undefined,
        macro: alt
          ? { left: 220, top: 45, width: 280, height: 180 }
          : { left: 300, top: 250, width: 520, height: 460 },
      };
    }
    return {
      src: SOURCES.goldBangles,
      macro: { left: 280, top: 240, width: 540, height: 480 },
      flop: alt,
    };
  }

  if (motif === "chain" || motif === "wholesale-chains") {
    return {
      src: SOURCES.goldRopeChain,
      macro: { left: 390, top: 180, width: 480, height: 450 },
      tintSilver: metal === "SILVER",
      flop: alt,
    };
  }

  if (motif === "diamond-ring" || motif === "ring" || motif === "mens-ring" || motif === "couple-rings" || motif === "wholesale-rings") {
    return {
      src: alt ? SOURCES.heroDiamondVelvet : SOURCES.solitaireRing,
      extract: alt ? { left: 360, top: 165, width: 390, height: 420 } : undefined,
      macro: alt
        ? { left: 420, top: 190, width: 260, height: 260 }
        : { left: 260, top: 140, width: 500, height: 500 },
      tintSilver: metal === "SILVER",
    };
  }

  if (motif === "diamond-bracelet" || motif === "bracelet") {
    if (metal === "SILVER") {
      return {
        src: SOURCES.silverPayal,
        extract: { left: 470, top: 150, width: 460, height: 680 },
        macro: { left: 80, top: 200, width: 430, height: 560 },
      };
    }
    return {
      src: SOURCES.heroDiamondVelvet,
      extract: { left: 670, top: 250, width: 640, height: 490 },
      macro: { left: 740, top: 340, width: 420, height: 390 },
    };
  }

  if (motif === "anklet" || motif === "wholesale-silver") {
    return {
      src: SOURCES.silverPayal,
      macro: { left: 100, top: 440, width: 450, height: 450 },
    };
  }

  if (motif === "gold-coin" || motif === "old-gold-coin") {
    return {
      src: alt ? SOURCES.heroCoinsAlt : SOURCES.heroCoinsVelvet,
      extract: alt
        ? { left: 360, top: 100, width: 480, height: 480 }
        : { left: 690, top: 340, width: 540, height: 385 },
      macro: alt
        ? { left: 520, top: 410, width: 320, height: 300 }
        : { left: 720, top: 370, width: 280, height: 280 },
    };
  }

  if (motif === "gold-bar") {
    return {
      src: SOURCES.heroCoinsAlt,
      extract: { left: 380, top: 110, width: 480, height: 480 },
      macro: { left: 510, top: 220, width: 320, height: 320 },
    };
  }

  if (motif === "silver-coin" || motif === "old-coin" || motif === "wholesale-coins") {
    return {
      src: alt ? SOURCES.heroCoinsAlt : SOURCES.heroCoinsVelvet,
      extract: alt
        ? { left: 710, top: 250, width: 590, height: 470 }
        : { left: 800, top: 90, width: 520, height: 385 },
      macro: alt
        ? { left: 725, top: 415, width: 280, height: 280 }
        : { left: 910, top: 145, width: 270, height: 270 },
    };
  }

  if (motif === "silver-bar") {
    return {
      src: SOURCES.heroCoinsVelvet,
      extract: { left: 430, top: 170, width: 460, height: 380 },
      macro: { left: 520, top: 185, width: 320, height: 280 },
    };
  }

  if (motif === "idol" || motif === "pooja" || motif === "gift") {
    return {
      src: SOURCES.templeHaram,
      extract: { left: 320, top: 580, width: 385, height: 390 },
      macro: { left: 390, top: 640, width: 250, height: 260 },
      tintSilver: metal === "SILVER",
    };
  }

  if (motif === "tikka") {
    return {
      src: SOURCES.heroBridalVelvet,
      extract: { left: 575, top: 95, width: 250, height: 250 },
      macro: { left: 595, top: 140, width: 200, height: 200 },
    };
  }

  if (motif === "mangalsutra" || motif === "pendant" || motif === "diamond-pendant") {
    if (metal === "DIAMOND") {
      return {
        src: SOURCES.diamondNecklace,
        extract: { left: 260, top: 490, width: 500, height: 420 },
        macro: { left: 380, top: 560, width: 260, height: 260 },
      };
    }
    return {
      src: alt ? SOURCES.goldNecklace1 : SOURCES.templeHaram,
      extract: alt
        ? { left: 300, top: 490, width: 420, height: 400 }
        : { left: 320, top: 580, width: 385, height: 390 },
      macro: { left: 360, top: 540, width: 300, height: 300 },
    };
  }

  return {
    src: SOURCES.goldNecklace1,
    macro: { left: 270, top: 440, width: 480, height: 450 },
  };
}

async function renderSquarePhoto(spec: CropSpec, outPath: string, useMacro = false) {
  let pipeline = sharp(spec.src);
  const region = useMacro ? spec.macro : spec.extract;
  if (region) {
    pipeline = pipeline.extract(region);
  }
  if (spec.flop && !useMacro) {
    pipeline = pipeline.flop();
  }
  if (spec.tintSilver) {
    pipeline = pipeline.grayscale().modulate({ brightness: 1.06 });
  }
  await pipeline
    .resize(640, 640, {
      fit: "cover",
      position: "centre",
    })
    .webp({ quality: 88 })
    .toFile(outPath);
}

async function renderHeroBanner(srcPath: string, outPath: string) {
  await sharp(srcPath)
    .resize(1280, 720, { fit: "cover", position: "centre" })
    .webp({ quality: 88 })
    .toFile(outPath);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  console.log("Rendering real photorealistic WebP studio photography...");

  // 1. Hero Banners (1280x720)
  await Promise.all([
    renderHeroBanner(SOURCES.heroBridal, path.join(OUT_DIR, "hero-bridal.webp")),
    renderHeroBanner(SOURCES.heroDiamond, path.join(OUT_DIR, "hero-diamond.webp")),
    renderHeroBanner(SOURCES.heroCoins, path.join(OUT_DIR, "hero-coins.webp")),
  ]);

  // 2. Category Covers (640x640 real photography)
  const categorySpecs: Record<string, CropSpec> = {
    "cat-gold.webp": { src: SOURCES.goldNecklace1 },
    "cat-silver.webp": { src: SOURCES.silverPayal },
    "cat-diamond.webp": { src: SOURCES.diamondNecklace },
    "cat-gold-coins.webp": {
      src: SOURCES.heroCoinsVelvet,
      extract: { left: 690, top: 340, width: 540, height: 385 },
    },
    "cat-silver-coins.webp": {
      src: SOURCES.heroCoinsVelvet,
      extract: { left: 800, top: 90, width: 520, height: 385 },
    },
    "cat-antique.webp": { src: SOURCES.templeHaram },
    "cat-chains.webp": { src: SOURCES.goldRopeChain },
    "cat-rings.webp": { src: SOURCES.solitaireRing },
    "cat-bridal.webp": { src: SOURCES.bridalPolki },
    "cat-mens.webp": {
      src: SOURCES.heroBridalVelvet,
      extract: { left: 840, top: 90, width: 440, height: 260 },
    },
    "cat-kids.webp": { src: SOURCES.goldBangles },
    "cat-wholesale.webp": {
      src: SOURCES.heroBridalVelvet,
      extract: { left: 260, top: 80, width: 760, height: 640 },
    },
  };

  for (const cat of SEED_CATEGORIES) {
    const fileName = path.basename(cat.image);
    const spec = categorySpecs[fileName] || { src: SOURCES.goldNecklace1 };
    await renderSquarePhoto(spec, path.join(OUT_DIR, fileName), false);
  }

  // 3. All 169 Products (Primary + Macro Detail Second Angle)
  let renderedCount = 0;
  for (const [idx, p] of SEED_PRODUCTS.entries()) {
    const base = p.sku.toLowerCase();
    const spec = getSpecForProduct(p.motif, p.metal, p.style, idx);
    await Promise.all([
      renderSquarePhoto(spec, path.join(OUT_DIR, `${base}-1.webp`), false),
      renderSquarePhoto(spec, path.join(OUT_DIR, `${base}-2.webp`), true),
    ]);
    renderedCount += 2;
  }

  console.log(
    `Done! Rendered 3 real hero banners, ${SEED_CATEGORIES.length} category photos, and ${renderedCount} product studio WebP photos.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
