"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Heart,
  Phone,
  Menu,
  X,
  ShieldCheck,
  MessageCircle,
  Globe,
  ChevronDown,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { LOCALE_LABELS, type Locale } from "@/lib/i18n";
import { buildWhatsAppUrl } from "@/lib/notifications";
import type { SiteSettingsData } from "@/lib/data";

interface SearchSuggestion {
  id: string;
  sku: string;
  name: string;
  slug: string;
  purity: string;
  metal: string;
  thumbnail: string;
  priceText: string;
}

export function SiteHeader({ settings }: { settings: SiteSettingsData }) {
  const { locale, setLocale, t, wishlist } = useStore();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<"collections" | "more" | "lang" | null>(null);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!searchOpen || trimmed.length < 2) {
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/products?suggest=1&q=${encodeURIComponent(trimmed)}`
        );
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.suggestions || []);
        }
      } catch {}
    }, 220);
    return () => clearTimeout(timer);
  }, [query, searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchOpen(false);
    router.push(`/collections?q=${encodeURIComponent(query.trim())}`);
  };

  const categoryQuickLinks = [
    { href: "/collections", label: "All Collections (169+)" },
    { href: "/gold-jewellery", label: "22K & 18K Gold" },
    { href: "/diamond-jewellery", label: "Diamond Jewellery" },
    { href: "/silver-jewellery", label: "Silver & Pooja" },
    { href: "/antique-jewellery", label: "Antique & Temple" },
    { href: "/bridal", label: "Bridal Trousseau" },
    { href: "/chains", label: "Chains (Factory Direct)" },
    { href: "/rings", label: "Rings & Solitaires" },
    { href: "/gold-coins", label: "24K Gold Coins & Bars" },
    { href: "/silver-coins", label: "Silver & Old Coins" },
    { href: "/mens-jewellery", label: "Men's Jewellery" },
    { href: "/kids-jewellery", label: "Kids' Jewellery" },
    { href: "/wholesale-lots", label: "B2B Wholesale Lots" },
  ];

  const moreLinks = [
    { href: "/custom-jewellery", label: t.navCustom },
    { href: "/about", label: t.navAbout },
    { href: "/gallery", label: "Showroom & Workshop Gallery" },
    { href: "/blog", label: "Jewellery & Valuation Guides" },
    { href: "/faq", label: "FAQs" },
    { href: "/contact", label: t.navContact },
  ];

  const mobileLinks = [
    { href: "/collections", label: t.navCollections },
    { href: "/wholesale", label: t.navWholesale },
    { href: "/sell-old-gold", label: t.navBuyback },
    { href: "/valuation-services", label: t.navValuation },
    { href: "/custom-jewellery", label: t.navCustom },
    { href: "/old-coins", label: t.navCoins },
    { href: "/about", label: t.navAbout },
    { href: "/contact", label: t.navContact },
  ];

  return (
    <header ref={navRef} className="sticky top-0 z-50 w-full">
      {/* Slim Top Announcement Bar */}
      {settings.announcementActive && settings.announcementText && (
        <div className="bg-[#171411] text-[#F7E3A1] text-[11px] py-1.5 px-4 border-b border-[#C9A449]/25">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <p className="truncate font-medium tracking-wide">
              ✦ {settings.announcementText}
            </p>
            <div className="hidden md:flex items-center gap-4 shrink-0 text-[#F7E3A1]/90 whitespace-nowrap">
              <span>{settings.hours}</span>
              <a
                href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                className="font-semibold hover:text-white underline-offset-2 hover:underline"
              >
                {settings.phone}
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Spacious Single-Row Main Header */}
      <div className="bg-[#FDFBF6]/95 backdrop-blur-md border-b border-[#C9A449]/30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-[74px] gap-4">
            {/* Brand Emblem & Wordmark */}
            <Link href="/" className="flex items-center gap-3 shrink-0 group">
              <img
                src="/logo.svg"
                alt="Suvarna Shilpi Jewellers — A Govt Approved Valuer"
                className="h-12 w-12 rounded-full shadow-sm transition-transform duration-300 group-hover:scale-105"
              />
              <div className="flex flex-col whitespace-nowrap">
                <span className="font-display text-base sm:text-[17px] font-bold tracking-wider text-[#141210] leading-tight">
                  SUVARNA SHILPI{" "}
                  <span className="italic font-semibold text-[#8A5E06]">Jewellers</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold tracking-wide text-[#5A5248] mt-0.5">
                  <ShieldCheck className="w-3 h-3 text-[#D4A017] shrink-0" />
                  {t.govtApprovedBadge}
                  {settings.govtValuerLicenceNo ? ` • ${settings.govtValuerLicenceNo}` : ""}
                </span>
              </div>
            </Link>

            {/* Spacious Desktop Nav (Strictly Single-Line, No Wrapping) */}
            <nav className="hidden lg:flex items-center gap-6 text-[13.5px] font-medium text-[#141210]">
              {/* Collections Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setOpenMenu((cur) => (cur === "collections" ? null : "collections"))
                  }
                  className="inline-flex items-center gap-1 py-2 whitespace-nowrap hover:text-[#8A5E06] transition-colors"
                >
                  <span>{t.navCollections}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#8A5E06] transition-transform ${
                      openMenu === "collections" ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openMenu === "collections" && (
                  <div className="absolute left-0 top-full mt-2 w-72 rounded-2xl bg-[#FDFBF6] border border-[#C9A449]/50 shadow-xl p-3 grid grid-cols-1 gap-0.5 z-50">
                    {categoryQuickLinks.map((c) => (
                      <Link
                        key={c.href}
                        href={c.href}
                        onClick={() => setOpenMenu(null)}
                        className="px-3 py-2 rounded-xl text-xs font-medium text-[#141210] hover:bg-[#F6F1E7] hover:text-[#8A5E06] transition-colors"
                      >
                        {c.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link
                href="/wholesale"
                className="py-2 whitespace-nowrap hover:text-[#8A5E06] transition-colors"
              >
                {t.navWholesale}
              </Link>

              <Link
                href="/sell-old-gold"
                className="py-2 whitespace-nowrap hover:text-[#8A5E06] transition-colors"
              >
                {t.navBuyback}
              </Link>

              <Link
                href="/valuation-services"
                className="py-2 whitespace-nowrap hover:text-[#8A5E06] transition-colors"
              >
                {t.navValuation}
              </Link>

              <Link
                href="/old-coins"
                className="py-2 whitespace-nowrap hover:text-[#8A5E06] transition-colors"
              >
                {t.navCoins}
              </Link>

              {/* More Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setOpenMenu((cur) => (cur === "more" ? null : "more"))
                  }
                  className="inline-flex items-center gap-1 py-2 whitespace-nowrap hover:text-[#8A5E06] transition-colors"
                >
                  <span>More</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#8A5E06] transition-transform ${
                      openMenu === "more" ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openMenu === "more" && (
                  <div className="absolute right-0 top-full mt-2 w-60 rounded-2xl bg-[#FDFBF6] border border-[#C9A449]/50 shadow-xl p-2.5 flex flex-col gap-0.5 z-50">
                    {moreLinks.map((m) => (
                      <Link
                        key={m.href}
                        href={m.href}
                        onClick={() => setOpenMenu(null)}
                        className="px-3 py-2 rounded-xl text-xs font-medium text-[#141210] hover:bg-[#F6F1E7] hover:text-[#8A5E06] transition-colors"
                      >
                        {m.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </nav>

            {/* Right Utility Controls */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Compact Language Dropdown */}
              <div className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() =>
                    setOpenMenu((cur) => (cur === "lang" ? null : "lang"))
                  }
                  aria-label="Select language"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#C9A449]/45 bg-[#F6F1E7]/80 hover:bg-[#F6F1E7] text-xs font-semibold text-[#141210] whitespace-nowrap"
                >
                  <Globe className="w-3.5 h-3.5 text-[#8A5E06]" />
                  <span>{LOCALE_LABELS[locale]}</span>
                  <ChevronDown className="w-3 h-3 text-[#5A5248]" />
                </button>
                {openMenu === "lang" && (
                  <div className="absolute right-0 top-full mt-2 w-32 rounded-xl bg-[#FDFBF6] border border-[#C9A449]/50 shadow-xl p-1.5 flex flex-col gap-0.5 z-50">
                    {(["en", "gu", "hi"] as Locale[]).map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => {
                          setLocale(loc);
                          setOpenMenu(null);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-left text-xs font-medium transition-colors ${
                          locale === loc
                            ? "bg-[#141210] text-[#F5D061]"
                            : "text-[#141210] hover:bg-[#F6F1E7]"
                        }`}
                      >
                        {LOCALE_LABELS[loc]}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Search Trigger */}
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setSearchOpen((v) => !v);
                }}
                aria-label="Search jewellery"
                className="p-2.5 rounded-full border border-[#C9A449]/40 bg-[#FDFBF6] hover:bg-[#F6F1E7] text-[#141210] transition-colors"
              >
                <Search className="w-4 h-4" />
              </button>

              {/* Wishlist */}
              <Link
                href="/wishlist"
                aria-label="Wishlist"
                className="relative p-2.5 rounded-full border border-[#C9A449]/40 bg-[#FDFBF6] hover:bg-[#F6F1E7] text-[#141210] transition-colors"
              >
                <Heart className="w-4 h-4 text-[#141210]" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-[#D4A017] text-[#141210] text-[10px] font-bold flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              {/* Single-Line WhatsApp CTA */}
              <a
                href={buildWhatsAppUrl(
                  settings.whatsapp,
                  "Namaste Suvarna Shilpi Jewellers! I would like to enquire about your jewellery & today's rates."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#141210] text-[#FDFBF6] border border-[#C9A449]/40 text-xs font-semibold tracking-wide whitespace-nowrap shadow-xs hover:bg-[#29231D] transition-all"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#F5D061] shrink-0" />
                <span>WhatsApp</span>
              </a>

              {/* Mobile Menu Toggle */}
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Toggle navigation menu"
                className="lg:hidden p-2 rounded-lg border border-[#C9A449]/40 text-[#141210]"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Expandable Search Bar with Live Autocomplete */}
      {searchOpen && (
        <div className="bg-[#FDFBF6] border-b border-[#C9A449]/40 shadow-lg px-4 py-4">
          <div className="max-w-3xl mx-auto">
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#141210] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  autoFocus
                  value={query}
                  onChange={(e) => {
                    const val = e.target.value;
                    setQuery(val);
                    if (val.trim().length < 2) setSuggestions([]);
                  }}
                  placeholder={t.searchPlaceholder}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#C9A449]/60 bg-[#F6F1E7]/50 text-sm focus:outline-none focus:ring-2 focus:ring-[#141210]/30"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#141210] text-[#F5D061] text-sm font-semibold hover:bg-[#171411]"
              >
                Search
              </button>
            </form>

            {suggestions.length > 0 && (
              <div className="mt-3 divide-y divide-[#C9A449]/20 border border-[#C9A449]/30 rounded-xl bg-white overflow-hidden">
                {suggestions.map((s) => (
                  <Link
                    key={s.id}
                    href={`/product/${s.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center justify-between gap-3 p-2.5 hover:bg-[#F6F1E7] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={s.thumbnail}
                        alt={s.name}
                        className="w-10 h-10 rounded-lg object-cover border border-[#C9A449]/30"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#141210] truncate">
                          {s.name}
                        </p>
                        <p className="text-[11px] text-[#5A5248]">
                          {s.sku} • {s.metal} {s.purity}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#141210] shrink-0">
                      {s.priceText}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#FDFBF6] border-b border-[#C9A449]/40 shadow-xl px-4 py-5 space-y-4 max-h-[82vh] overflow-y-auto">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#141210]">
              Language
            </span>
            <div className="flex gap-1 bg-[#F6F1E7] p-1 rounded-full">
              {(["en", "gu", "hi"] as Locale[]).map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setLocale(loc)}
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    locale === loc ? "bg-[#141210] text-[#F5D061]" : "text-[#5A5248]"
                  }`}
                >
                  {LOCALE_LABELS[loc]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-sm">
            {mobileLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg bg-[#F6F1E7]/70 font-medium text-[#141210] hover:bg-[#141210] hover:text-[#F5D061] transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5A5248] mb-2">
              Categories
            </p>
            <div className="flex flex-wrap gap-1.5">
              {categoryQuickLinks.slice(1).map((c) => (
                <Link
                  key={c.href}
                  href={c.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-1.5 rounded-full border border-[#C9A449]/40 text-xs font-medium text-[#141210]"
                >
                  {c.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <a
              href={`tel:${settings.phone.replace(/\s+/g, "")}`}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-[#141210] text-[#141210] text-sm font-semibold"
            >
              <Phone className="w-4 h-4" /> Call Showroom
            </a>
            <a
              href={buildWhatsAppUrl(settings.whatsapp, "Namaste Suvarna Shilpi Jewellers!")}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#141210] text-[#F5D061] text-sm font-semibold"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
