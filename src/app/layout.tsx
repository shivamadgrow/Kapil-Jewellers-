import type { Metadata } from "next";
import { Suspense } from "react";
import {
  Playfair_Display,
  Cormorant_Garamond,
  Jost,
  Inter,
} from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { FloatingActions } from "@/components/FloatingActions";
import { getSiteSettings, DEFAULT_SITE_SETTINGS } from "@/lib/data";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://suvarnashilpi.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default:
      "Suvarna Shilpi Jewellers — A Govt Approved Valuer | Navrangpura, Ahmedabad (Retail, Wholesale & Old Gold Buyback)",
    template: "%s | Suvarna Shilpi Jewellers Ahmedabad",
  },
  description:
    "Suvarna Shilpi Jewellers, C.G. Road, Navrangpura, Ahmedabad — Govt Approved Valuer, in-house jewellery & chain manufacturers, 18K & 22K gold/diamond wholesalers, silver & old silver coin dealers, and instant old gold & silver buyers.",
  keywords: [
    "jewellery shop in Navrangpura",
    "jewellers in Ahmedabad",
    "gold jewellery wholesaler Ahmedabad",
    "silver coin dealer Ahmedabad",
    "old silver coin dealers Ahmedabad",
    "old gold buyers Ahmedabad",
    "sell old silver jewellery Ahmedabad",
    "govt approved valuer Ahmedabad",
    "diamond jewellery showroom Ahmedabad",
    "18K jewellery wholesale",
    "antique jewellery Ahmedabad",
    "Suvarna Shilpi Jewellers",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Suvarna Shilpi Jewellers — A Govt Approved Valuer",
    title: "Suvarna Shilpi Jewellers | Govt Approved Valuer & In-House Jewellery Manufacturers, Ahmedabad",
    description:
      "Factory-to-customer 22K & 18K gold, certified diamond, wholesale lots, silver & antique coins, and Govt Approved old gold/silver valuation in Navrangpura, Ahmedabad.",
    images: [{ url: "/products/hero-bridal.webp", width: 1200, height: 720 }],
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

async function HeaderShell() {
  const settings = await getSiteSettings();
  return <SiteHeader settings={settings} />;
}

async function FooterAndFloatingShell() {
  const settings = await getSiteSettings();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JewelryStore",
    name: settings.brandName,
    description:
      "A Govt Approved Valuer — Retail & wholesale 22K/18K gold, diamond, antique jewellery, silver & old silver coin dealer, and old gold/silver buyer in Navrangpura, Ahmedabad.",
    url: siteUrl,
    telephone: settings.phone,
    email: settings.email,
    image: `${siteUrl}/products/hero-bridal.webp`,
    logo: `${siteUrl}/logo.svg`,
    priceRange: "₹₹ - ₹₹₹₹",
    address: {
      "@type": "PostalAddress",
      streetAddress:
        "Chimanlal Girdharlal Rd, Near Amar Complex, Swastik Society, Navrangpura",
      addressLocality: "Ahmedabad",
      addressRegion: "GJ",
      postalCode: "380009",
      addressCountry: "IN",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "10:30",
        closes: "20:30",
      },
    ],
  };

  return (
    <>
      <SiteFooter settings={settings} />
      <FloatingActions settings={settings} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${cormorant.variable} ${jost.variable} ${inter.variable} antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-[#FDFBF6] text-[#141210]">
        <StoreProvider>
          <Suspense fallback={<SiteHeader settings={DEFAULT_SITE_SETTINGS} />}>
            <HeaderShell />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Suspense fallback={<SiteFooter settings={DEFAULT_SITE_SETTINGS} />}>
            <FooterAndFloatingShell />
          </Suspense>
        </StoreProvider>
      </body>
    </html>
  );
}
