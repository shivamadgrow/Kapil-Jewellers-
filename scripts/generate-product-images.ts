import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { SEED_PRODUCTS, SEED_CATEGORIES } from "../prisma/catalog-data";

const OUT_DIR = path.join(process.cwd(), "public", "products");

function paletteForMetal(metal: string, purity: string, style: string) {
  if (metal === "SILVER") {
    return {
      primary: "#E6E8EB",
      mid: "#C4C9D0",
      dark: "#7F8792",
      highlight: "#FFFFFF",
      gem: style === "ANTIQUE" ? "#8B0A12" : "#5A7D9A",
      accent: "#9BA3AE",
    };
  }
  if (metal === "DIAMOND") {
    return {
      primary: purity === "18K" ? "#F4D68C" : "#F0C869",
      mid: "#D8A63C",
      dark: "#9B6D16",
      highlight: "#FFF9E6",
      gem: "#EBF7FF",
      accent: "#B8E1FF",
    };
  }
  if (style === "TEMPLE" || style === "ANTIQUE") {
    return {
      primary: "#E4B24E",
      mid: "#B87E22",
      dark: "#6F430C",
      highlight: "#FFE6A3",
      gem: "#9B111E",
      accent: "#2E7D5B",
    };
  }
  return {
    primary: "#F7D36A",
    mid: "#DCA026",
    dark: "#9A650C",
    highlight: "#FFF5C0",
    gem: style === "KUNDAN" ? "#A61C24" : "#F28C1B",
    accent: "#C9A96E",
  };
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildMotifSvg(
  motif: string,
  metal: string,
  purity: string,
  style: string,
  variant: 1 | 2,
  label: string,
  sku: string
): string {
  const safeLabel = escapeXml(label.slice(0, 34).toUpperCase());
  const safeSku = escapeXml(sku);
  const safePurity = escapeXml(purity);
  const c = paletteForMetal(metal, purity, style);
  const bgTop = variant === 1 ? "#FFFDF9" : "#FAF3EA";
  const bgBottom = variant === 1 ? "#F4ECE1" : "#EFE3D3";
  const rot = variant === 2 ? "rotate(-7 300 280)" : "rotate(0 300 280)";
  const scale = variant === 2 ? "translate(300 280) scale(1.06) translate(-300 -280)" : "";

  let artwork = "";

  switch (motif) {
    case "necklace":
    case "bridal":
    case "choker":
    case "diamond-necklace":
    case "wholesale-necklace": {
      const beads = Array.from({ length: 11 }, (_, i) => {
        const t = (i - 5) / 5;
        const x = 300 + t * 115;
        const y = 265 + Math.cos(t * 1.15) * 95;
        const r = motif === "choker" ? 9 : 11 - Math.abs(t) * 3;
        return `
          <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="url(#metalGrad)" stroke="${c.dark}" stroke-width="1.2"/>
          <circle cx="${(x - 2).toFixed(1)}" cy="${(y - 2).toFixed(1)}" r="${(r * 0.45).toFixed(1)}" fill="${c.gem}" opacity="0.9"/>
        `;
      }).join("");
      artwork = `
        <path d="M165 170 Q300 410 435 170" fill="none" stroke="url(#metalGrad)" stroke-width="${motif === "choker" ? 20 : 14}" stroke-linecap="round"/>
        <path d="M178 175 Q300 390 422 175" fill="none" stroke="${c.highlight}" stroke-width="2.5" opacity="0.7"/>
        ${motif === "bridal" ? `<path d="M148 160 Q300 455 452 160" fill="none" stroke="url(#metalGrad)" stroke-width="10" stroke-dasharray="4 3"/>` : ""}
        ${beads}
        <polygon points="300,342 325,374 300,414 275,374" fill="url(#gemGrad)" stroke="${c.dark}" stroke-width="1.8"/>
        <circle cx="300" cy="424" r="6" fill="${c.highlight}" stroke="${c.dark}" stroke-width="1"/>
      `;
      break;
    }

    case "mangalsutra": {
      const blackBeads = Array.from({ length: 16 }, (_, i) => {
        const t = i / 15;
        const x1 = 180 + t * 120;
        const y1 = 155 + Math.pow(t, 1.3) * 165;
        const x2 = 420 - t * 120;
        return `<circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="4.5" fill="#1E1B1A"/><circle cx="${x2.toFixed(1)}" cy="${y1.toFixed(1)}" r="4.5" fill="#1E1B1A"/>`;
      }).join("");
      artwork = `
        <path d="M180 155 Q300 380 420 155" fill="none" stroke="url(#metalGrad)" stroke-width="4"/>
        ${blackBeads}
        <circle cx="282" cy="338" r="18" fill="url(#metalGrad)" stroke="${c.dark}" stroke-width="1.6"/>
        <circle cx="318" cy="338" r="18" fill="url(#metalGrad)" stroke="${c.dark}" stroke-width="1.6"/>
        <polygon points="300,330 315,356 300,382 285,356" fill="url(#gemGrad)" stroke="${c.dark}" stroke-width="1.5"/>
      `;
      break;
    }

    case "chain":
    case "wholesale-chains": {
      const links = Array.from({ length: 18 }, (_, i) => {
        const angle = (i / 18) * Math.PI * 2;
        const rx = 115;
        const ry = 135;
        const cx = 300 + Math.cos(angle) * rx;
        const cy = 280 + Math.sin(angle) * ry;
        const deg = (angle * 180) / Math.PI + 90;
        return `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="15" ry="9" transform="rotate(${deg.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})" fill="none" stroke="url(#metalGrad)" stroke-width="6.5"/>`;
      }).join("");
      artwork = `
        <ellipse cx="300" cy="280" rx="115" ry="135" fill="none" stroke="${c.dark}" stroke-width="2" opacity="0.35"/>
        ${links}
        ${motif === "wholesale-chains" ? `<ellipse cx="300" cy="280" rx="82" ry="98" fill="none" stroke="url(#metalGrad)" stroke-width="7" stroke-dasharray="14 6"/>` : ""}
      `;
      break;
    }

    case "ring":
    case "diamond-ring":
    case "mens-ring":
    case "couple-rings":
    case "wholesale-rings": {
      const isDouble = motif === "couple-rings" || motif === "wholesale-rings";
      artwork = `
        <ellipse cx="${isDouble ? 265 : 300}" cy="310" rx="86" ry="74" fill="none" stroke="url(#metalGrad)" stroke-width="${motif === "mens-ring" ? 24 : 16}"/>
        <ellipse cx="${isDouble ? 265 : 300}" cy="310" rx="86" ry="74" fill="none" stroke="${c.highlight}" stroke-width="2.2" opacity="0.7"/>
        ${
          isDouble
            ? `<ellipse cx="345" cy="322" rx="76" ry="64" fill="none" stroke="url(#metalGrad)" stroke-width="14"/>`
            : ""
        }
        ${
          motif === "diamond-ring"
            ? `<g transform="translate(300,224)">
                 <polygon points="-28,0 -15,-18 15,-18 28,0 0,28" fill="url(#gemGrad)" stroke="${c.dark}" stroke-width="1.6"/>
                 <polygon points="-15,-18 15,-18 9,0 -9,0" fill="#FFFFFF" opacity="0.85"/>
                 <path d="M0 -38 L2 -26 L14 -24 L2 -22 L0 -10 L-2 -22 L-14 -24 L-2 -26 Z" fill="#FFB84D"/>
               </g>`
            : `<rect x="${isDouble ? 248 : 276}" y="224" width="48" height="22" rx="6" fill="url(#gemGrad)" stroke="${c.dark}" stroke-width="1.5"/>`
        }
      `;
      break;
    }

    case "earrings":
    case "diamond-earrings":
    case "studs":
    case "hoops": {
      const drawSingle = (cx: number) =>
        motif === "hoops"
          ? `<circle cx="${cx}" cy="290" r="62" fill="none" stroke="url(#metalGrad)" stroke-width="13"/>
             <circle cx="${cx}" cy="290" r="52" fill="none" stroke="${c.highlight}" stroke-width="2" opacity="0.6"/>`
          : motif === "studs"
          ? `<polygon points="${cx},245 ${cx + 36},281 ${cx},317 ${cx - 36},281" fill="url(#metalGrad)" stroke="${c.dark}" stroke-width="2"/>
             <circle cx="${cx}" cy="281" r="14" fill="url(#gemGrad)" stroke="${c.dark}" stroke-width="1.2"/>`
          : `<circle cx="${cx}" cy="222" r="22" fill="url(#metalGrad)" stroke="${c.dark}" stroke-width="1.6"/>
             <circle cx="${cx}" cy="222" r="9" fill="url(#gemGrad)"/>
             <path d="M${cx - 42} 295 Q${cx} 238 ${cx + 42} 295 Z" fill="url(#metalGrad)" stroke="${c.dark}" stroke-width="1.8"/>
             <circle cx="${cx - 24}" cy="308" r="6" fill="${c.highlight}" stroke="${c.dark}" stroke-width="1"/>
             <circle cx="${cx}" cy="314" r="7" fill="${c.gem}" stroke="${c.dark}" stroke-width="1"/>
             <circle cx="${cx + 24}" cy="308" r="6" fill="${c.highlight}" stroke="${c.dark}" stroke-width="1"/>`;
      artwork = `${drawSingle(225)}${drawSingle(375)}`;
      break;
    }

    case "bangles":
    case "kada": {
      artwork = `
        <ellipse cx="275" cy="295" rx="95" ry="72" fill="none" stroke="url(#metalGrad)" stroke-width="${motif === "kada" ? 26 : 18}"/>
        <ellipse cx="330" cy="272" rx="95" ry="72" fill="none" stroke="url(#metalGrad)" stroke-width="${motif === "kada" ? 22 : 16}"/>
        <ellipse cx="330" cy="272" rx="95" ry="72" fill="none" stroke="${c.highlight}" stroke-width="2.5" stroke-dasharray="10 8"/>
        <circle cx="255" cy="230" r="9" fill="url(#gemGrad)" stroke="${c.dark}" stroke-width="1.2"/>
        <circle cx="395" cy="218" r="9" fill="url(#gemGrad)" stroke="${c.dark}" stroke-width="1.2"/>
      `;
      break;
    }

    case "bracelet":
    case "diamond-bracelet": {
      const stones = Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const x = 300 + Math.cos(a) * 105;
        const y = 285 + Math.sin(a) * 72;
        return `<rect x="${(x - 9).toFixed(1)}" y="${(y - 9).toFixed(1)}" width="18" height="18" rx="4" fill="url(#gemGrad)" stroke="${c.dark}" stroke-width="1.2"/>`;
      }).join("");
      artwork = `
        <ellipse cx="300" cy="285" rx="105" ry="72" fill="none" stroke="url(#metalGrad)" stroke-width="14"/>
        ${stones}
      `;
      break;
    }

    case "gold-coin":
    case "silver-coin":
    case "old-coin":
    case "old-gold-coin":
    case "wholesale-coins": {
      const isGold = motif === "gold-coin" || motif === "old-gold-coin" || metal === "GOLD";
      artwork = `
        <circle cx="300" cy="280" r="118" fill="url(#metalGrad)" stroke="${c.dark}" stroke-width="4"/>
        <circle cx="300" cy="280" r="102" fill="none" stroke="${c.highlight}" stroke-width="2" stroke-dasharray="5 4"/>
        <circle cx="300" cy="280" r="88" fill="none" stroke="${c.dark}" stroke-width="1.5" opacity="0.5"/>
        <polygon points="300,220 318,262 362,262 326,288 340,330 300,305 260,330 274,288 238,262 282,262" fill="${isGold ? c.highlight : "#FFFFFF"}" opacity="0.72" stroke="${c.dark}" stroke-width="1.4"/>
        <text x="300" y="366" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="18" fill="${c.dark}">${purity} PURE</text>
      `;
      break;
    }

    case "gold-bar":
    case "silver-bar": {
      artwork = `
        <polygon points="190,210 385,180 430,335 235,365" fill="url(#metalGrad)" stroke="${c.dark}" stroke-width="3" stroke-linejoin="round"/>
        <polygon points="210,224 372,200 410,322 248,346" fill="none" stroke="${c.highlight}" stroke-width="2"/>
        <text x="310" y="275" text-anchor="middle" transform="rotate(-9 310 275)" font-family="Georgia, serif" font-weight="700" font-size="24" fill="${c.dark}">${purity} FINE</text>
        <text x="314" y="305" text-anchor="middle" transform="rotate(-9 314 305)" font-family="Arial, sans-serif" font-weight="700" font-size="13" letter-spacing="2" fill="${c.dark}">KAPIL BULLION</text>
      `;
      break;
    }

    case "idol":
    case "pooja":
    case "gift": {
      artwork = `
        <ellipse cx="300" cy="360" rx="125" ry="34" fill="url(#metalGrad)" stroke="${c.dark}" stroke-width="2"/>
        <path d="M240 350 Q245 240 300 205 Q355 240 360 350 Z" fill="url(#metalGrad)" stroke="${c.dark}" stroke-width="2"/>
        <circle cx="300" cy="215" r="32" fill="url(#metalGrad)" stroke="${c.dark}" stroke-width="2"/>
        <path d="M272 192 L300 155 L328 192 Z" fill="${c.highlight}" stroke="${c.dark}" stroke-width="1.5"/>
        <circle cx="300" cy="285" r="14" fill="url(#gemGrad)" stroke="${c.dark}" stroke-width="1.4"/>
      `;
      break;
    }

    default: {
      // Pendants, tikka, anklets, nosepins, wholesale generic
      artwork = `
        <path d="M225 165 L300 235 L375 165" fill="none" stroke="url(#metalGrad)" stroke-width="5"/>
        <circle cx="300" cy="295" r="64" fill="url(#metalGrad)" stroke="${c.dark}" stroke-width="2.5"/>
        <polygon points="300,248 338,295 300,342 262,295" fill="url(#gemGrad)" stroke="${c.dark}" stroke-width="1.6"/>
        <circle cx="300" cy="374" r="9" fill="${c.highlight}" stroke="${c.dark}" stroke-width="1.2"/>
      `;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
    <defs>
      <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgTop}"/>
        <stop offset="100%" stop-color="${bgBottom}"/>
      </linearGradient>
      <linearGradient id="metalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${c.highlight}"/>
        <stop offset="35%" stop-color="${c.primary}"/>
        <stop offset="75%" stop-color="${c.mid}"/>
        <stop offset="100%" stop-color="${c.dark}"/>
      </linearGradient>
      <linearGradient id="gemGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="45%" stop-color="${c.gem}"/>
        <stop offset="100%" stop-color="${c.accent}"/>
      </linearGradient>
      <radialGradient id="pedestalShadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#5E060C" stop-opacity="0.16"/>
        <stop offset="100%" stop-color="#5E060C" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <rect width="600" height="600" fill="url(#bgGrad)"/>
    <rect x="20" y="20" width="560" height="560" rx="18" fill="none" stroke="#C9A96E" stroke-opacity="0.32" stroke-width="1.5"/>

    <!-- Subtle faceted luxury watermark grid -->
    <polygon points="300,36 330,66 300,96 270,66" fill="none" stroke="#C9A96E" stroke-opacity="0.22" stroke-width="1.2"/>

    <!-- Studio pedestal shadow -->
    <ellipse cx="300" cy="455" rx="175" ry="26" fill="url(#pedestalShadow)"/>

    <g transform="${scale} ${rot}">
      ${artwork}
    </g>

    <!-- Studio sparkle accents -->
    <path d="M446 146 L450 158 L462 162 L450 166 L446 178 L442 166 L430 162 L442 158 Z" fill="#F28C1B" opacity="0.8"/>
    <path d="M158 184 L161 192 L169 195 L161 198 L158 206 L155 198 L147 195 L155 192 Z" fill="#C9A96E" opacity="0.7"/>

    <!-- Subtle Kapil Jewellers Studio Stamp -->
    <text x="300" y="542" text-anchor="middle" font-family="Georgia, serif" font-size="13" letter-spacing="3" fill="#8B0A12" opacity="0.55">KAPIL JEWELLERS &#x2022; ${safePurity}</text>
    <text x="300" y="562" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" letter-spacing="1.5" fill="#5A524F" opacity="0.5">${safeSku} &#x2022; ${safeLabel}</text>
  </svg>`;
}

function buildBannerSvg(
  title: string,
  subtitle: string,
  motif: string,
  metal: string,
  filename: string
): string {
  const c = paletteForMetal(metal, "22K", "ANTIQUE");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" width="1200" height="720">
    <defs>
      <linearGradient id="maroonBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#8B0A12"/>
        <stop offset="60%" stop-color="#5E060C"/>
        <stop offset="100%" stop-color="#380206"/>
      </linearGradient>
      <linearGradient id="goldShine" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFF2C6"/>
        <stop offset="50%" stop-color="${c.primary}"/>
        <stop offset="100%" stop-color="#C98A1A"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="720" fill="url(#maroonBg)"/>
    <circle cx="900" cy="360" r="290" fill="#F28C1B" opacity="0.1"/>
    <circle cx="900" cy="360" r="220" fill="none" stroke="#C9A96E" stroke-opacity="0.35" stroke-width="1.5"/>
    <polygon points="900,150 1020,270 900,530 780,270" fill="url(#goldShine)" opacity="0.92" stroke="#FFFDF9" stroke-width="2"/>
    <polygon points="825,270 975,270 900,530" fill="#FFB84D" opacity="0.72"/>
    <path d="M900 80 L908 110 L938 118 L908 126 L900 156 L892 126 L862 118 L892 110 Z" fill="#FFB84D"/>
    <text x="90" y="330" font-family="Georgia, serif" font-weight="700" font-size="52" fill="#FFFDF9">${escapeXml(title)}</text>
    <text x="90" y="385" font-family="Arial, sans-serif" font-size="24" fill="#FFE0A3">${escapeXml(subtitle)}</text>
    <text x="90" y="435" font-family="Arial, sans-serif" font-size="14" letter-spacing="3" fill="#C9A96E">KAPIL JEWELLERS &#x2022; NAVRANGPURA, AHMEDABAD (${escapeXml(filename)})</text>
  </svg>`;
}

async function renderWebp(svg: string, outPath: string) {
  await sharp(Buffer.from(svg))
    .webp({ quality: 86, effort: 4 })
    .toFile(outPath);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  console.log(`Generating studio WebP imagery in ${OUT_DIR}...`);

  // Category visuals
  for (const cat of SEED_CATEGORIES) {
    const fileName = path.basename(cat.image);
    const metal = cat.slug.includes("silver")
      ? "SILVER"
      : cat.slug.includes("diamond")
      ? "DIAMOND"
      : "GOLD";
    const motif = cat.slug.includes("coin")
      ? cat.slug.includes("silver")
        ? "silver-coin"
        : "gold-coin"
      : cat.slug.includes("chain")
      ? "chain"
      : cat.slug.includes("ring")
      ? "diamond-ring"
      : cat.slug.includes("bridal")
      ? "bridal"
      : cat.slug.includes("wholesale")
      ? "wholesale-rings"
      : "necklace";

    const svg = buildMotifSvg(motif, metal, "22K", "HANDCRAFTED", 1, cat.name, "CAT");
    await renderWebp(svg, path.join(OUT_DIR, fileName));
  }

  // Hero slides
  await renderWebp(
    buildBannerSvg("22K & Bridal Heritage", "In-House Manufacturing • Factory Direct", "bridal", "GOLD", "HERO-1"),
    path.join(OUT_DIR, "hero-bridal.webp")
  );
  await renderWebp(
    buildBannerSvg("18K Diamond & Solitaires", "IGI Certified • Wholesale & Retail", "diamond", "DIAMOND", "HERO-2"),
    path.join(OUT_DIR, "hero-diamond.webp")
  );
  await renderWebp(
    buildBannerSvg("Old Gold & Silver Coins", "Govt Approved Valuer • Instant Payout", "coins", "SILVER", "HERO-3"),
    path.join(OUT_DIR, "hero-coins.webp")
  );

  // Product studio photos (primary + alternate angle)
  let count = 0;
  for (const p of SEED_PRODUCTS) {
    const base = p.sku.toLowerCase();
    const svg1 = buildMotifSvg(p.motif, p.metal, p.purity, p.style, 1, p.name, p.sku);
    const svg2 = buildMotifSvg(p.motif, p.metal, p.purity, p.style, 2, p.name, p.sku);
    await Promise.all([
      renderWebp(svg1, path.join(OUT_DIR, `${base}-1.webp`)),
      renderWebp(svg2, path.join(OUT_DIR, `${base}-2.webp`)),
    ]);
    count += 2;
  }

  console.log(`Generated ${count} product images + ${SEED_CATEGORIES.length} category images + 3 hero banners.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
