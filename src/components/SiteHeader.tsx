"use client";

import React, { useEffect, useState } from "react";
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
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);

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

  const navLinks = [
    { href: "/collections", label: t.navCollections },
    { href: "/wholesale", label: t.navWholesale },
    { href: "/sell-old-gold", label: t.navBuyback },
    { href: "/valuation-services", label: t.navValuation },
    { href: "/custom-jewellery", label: t.navCustom },
    { href: "/old-coins", label: t.navCoins },
    { href: "/about", label: t.navAbout },
    { href: "/contact", label: t.navContact },
  ];

  const categoryQuickLinks = [
    { href: "/gold-jewellery", label: "Gold (22K/18K)" },
    { href: "/diamond-jewellery", label: "Diamonds" },
    { href: "/silver-jewellery", label: "Silver & Pooja" },
    { href: "/gold-coins", label: "Gold Coins" },
    { href: "/silver-coins", label: "Silver & Old Coins" },
    { href: "/antique-jewellery", label: "Antique & Temple" },
    { href: "/chains", label: "Chains" },
    { href: "/rings", label: "Rings" },
    { href: "/bridal", label: "Bridal" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Announcement Bar */}
      {settings.announcementActive && settings.announcementText && (
        <div className="bg-[#171411] text-[#F7E3A1] text-xs py-1.5 px-4 border-b border-[#C9A449]/30">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <p className="truncate font-medium tracking-wide">
              ✦ {settings.announcementText}
            </p>
            <div className="hidden md:flex items-center gap-4 shrink-0 text-[11px] text-[#F7E3A1]">
              <span>{settings.hours}</span>
              <a
                href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                className="hover:text-white underline-offset-2 hover:underline"
              >
                {settings.phone}
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Main Sticky Blurred Header */}
      <div className="bg-[#FDFBF6]/92 backdrop-blur-md border-b border-[#C9A449]/35 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-20 gap-3">
            {/* Brand + Govt Approved Valuer Badge */}
            <Link href="/" className="flex items-center gap-3 shrink-0 group">
              <img
                src="/logo.svg"
                alt="Suvarna Shilpi Jewellers — A Govt Approved Valuer"
                className="h-14 w-14 rounded-full shadow-sm transition-transform duration-300 group-hover:scale-105"
              />
              <div className="flex flex-col">
                <span className="font-display text-base sm:text-lg font-bold tracking-wider text-[#141210] leading-tight">
                  SUVARNA SHILPI <span className="italic font-semibold text-[#8A5E06]">Jewellers</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-wide text-[#171411] mt-0.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D4A017]" />
                  {t.govtApprovedBadge}
                  {settings.govtValuerLicenceNo ? ` • Lic: ${settings.govtValuerLicenceNo}` : ""}
                </span>
              </div>
            </Link>

            {/* Desktop Primary Navigation */}
            <nav className="hidden xl:flex items-center gap-5 text-[13.5px] font-medium text-[#141210]">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="relative py-2 hover:text-[#141210] transition-colors after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#D4A017] hover:after:w-full after:transition-all"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Language Toggle */}
              <div className="hidden sm:flex items-center bg-[#F6F1E7] border border-[#C9A449]/40 rounded-full p-0.5 text-[11px]">
                <Globe className="w-3.5 h-3.5 text-[#141210] ml-2 mr-1" />
                {(["en", "gu", "hi"] as Locale[]).map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setLocale(loc)}
                    className={`px-2 py-1 rounded-full font-medium transition-colors ${
                      locale === loc
                        ? "bg-[#141210] text-[#FDFBF6]"
                        : "text-[#5A524F] hover:text-[#141210]"
                    }`}
                  >
                    {LOCALE_LABELS[loc]}
                  </button>
                ))}
              </div>

              {/* Search Trigger */}
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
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
                  <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-[#D4A017] text-[#FDFBF6] text-[10px] font-bold flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              {/* WhatsApp CTA */}
              <a
                href={buildWhatsAppUrl(
                  settings.whatsapp,
                  "Namaste Suvarna Shilpi Jewellers! I would like to enquire about your jewellery & today's rates."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#141210] to-[#171411] text-[#FDFBF6] text-xs font-semibold tracking-wide shadow-sm hover:shadow-md hover:from-[#29231D] hover:to-[#1E1A15] transition-all"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#F5D061]" />
                {t.whatsappUs}
              </a>

              {/* Mobile Menu Button */}
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Toggle navigation menu"
                className="xl:hidden p-2 rounded-lg border border-[#C9A449]/40 text-[#141210]"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Secondary Quick Category Strip (Desktop) */}
          <div className="hidden lg:flex items-center justify-center gap-5 py-2 border-t border-[#C9A449]/20 text-xs text-[#5A524F]">
            {categoryQuickLinks.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="hover:text-[#141210] font-medium transition-colors"
              >
                {c.label}
              </Link>
            ))}
            <Link
              href="/wholesale-lots"
              className="text-[#141210] font-semibold inline-flex items-center gap-0.5 hover:text-[#D4A017]"
            >
              B2B Wholesale Lots <ChevronDown className="w-3 h-3 -rotate-90" />
            </Link>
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
                className="px-5 py-2.5 rounded-xl bg-[#141210] text-white text-sm font-semibold hover:bg-[#171411]"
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
                        <p className="text-[11px] text-[#5A524F]">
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
        <div className="xl:hidden bg-[#FDFBF6] border-b border-[#C9A449]/40 shadow-xl px-4 py-5 space-y-4 max-h-[82vh] overflow-y-auto">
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
                    locale === loc ? "bg-[#141210] text-white" : "text-[#5A524F]"
                  }`}
                >
                  {LOCALE_LABELS[loc]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-sm">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg bg-[#F6F1E7]/70 font-medium text-[#141210] hover:bg-[#141210] hover:text-white transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5A524F] mb-2">
              Categories
            </p>
            <div className="flex flex-wrap gap-1.5">
              {categoryQuickLinks.map((c) => (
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
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#141210] text-white text-sm font-semibold"
            >
              <MessageCircle className="w-4 h-4 text-[#F5D061]" /> WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
