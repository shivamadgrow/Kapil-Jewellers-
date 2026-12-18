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
        <div className="bg-[#5E060C] text-[#FFE8C2] text-xs py-1.5 px-4 border-b border-[#C9A96E]/30">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <p className="truncate font-medium tracking-wide">
              ✦ {settings.announcementText}
            </p>
            <div className="hidden md:flex items-center gap-4 shrink-0 text-[11px] text-[#FFD180]">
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
      <div className="bg-[#FFFDF9]/92 backdrop-blur-md border-b border-[#C9A96E]/35 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-20 gap-3">
            {/* Brand + Govt Approved Valuer Badge */}
            <Link href="/" className="flex items-center gap-3 shrink-0 group">
              <img
                src="/logo.svg"
                alt="Kapil Jewellers — A Govt Approved Valuer"
                className="h-14 w-14 rounded-full shadow-sm transition-transform duration-300 group-hover:scale-105"
              />
              <div className="flex flex-col">
                <span className="font-display text-lg sm:text-xl font-bold tracking-wider text-[#8B0A12] leading-tight">
                  KAPIL <span className="italic font-semibold">Jewellers</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-wide text-[#5E060C] mt-0.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#F28C1B]" />
                  {t.govtApprovedBadge}
                  {settings.govtValuerLicenceNo ? ` • Lic: ${settings.govtValuerLicenceNo}` : ""}
                </span>
              </div>
            </Link>

            {/* Desktop Primary Navigation */}
            <nav className="hidden xl:flex items-center gap-5 text-[13.5px] font-medium text-[#1E1B1A]">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="relative py-2 hover:text-[#8B0A12] transition-colors after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#F28C1B] hover:after:w-full after:transition-all"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Language Toggle */}
              <div className="hidden sm:flex items-center bg-[#F7F1EA] border border-[#C9A96E]/40 rounded-full p-0.5 text-[11px]">
                <Globe className="w-3.5 h-3.5 text-[#8B0A12] ml-2 mr-1" />
                {(["en", "gu", "hi"] as Locale[]).map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setLocale(loc)}
                    className={`px-2 py-1 rounded-full font-medium transition-colors ${
                      locale === loc
                        ? "bg-[#8B0A12] text-[#FFFDF9]"
                        : "text-[#5A524F] hover:text-[#8B0A12]"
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
                className="p-2.5 rounded-full border border-[#C9A96E]/40 bg-[#FFFDF9] hover:bg-[#F7F1EA] text-[#1E1B1A] transition-colors"
              >
                <Search className="w-4 h-4" />
              </button>

              {/* Wishlist */}
              <Link
                href="/wishlist"
                aria-label="Wishlist"
                className="relative p-2.5 rounded-full border border-[#C9A96E]/40 bg-[#FFFDF9] hover:bg-[#F7F1EA] text-[#1E1B1A] transition-colors"
              >
                <Heart className="w-4 h-4 text-[#8B0A12]" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-[#F28C1B] text-[#FFFDF9] text-[10px] font-bold flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              {/* WhatsApp CTA */}
              <a
                href={buildWhatsAppUrl(
                  settings.whatsapp,
                  "Namaste Kapil Jewellers! I would like to enquire about your jewellery & today's rates."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#8B0A12] to-[#5E060C] text-[#FFFDF9] text-xs font-semibold tracking-wide shadow-sm hover:shadow-md hover:from-[#9F0D16] hover:to-[#70080F] transition-all"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#FFB84D]" />
                {t.whatsappUs}
              </a>

              {/* Mobile Menu Button */}
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Toggle navigation menu"
                className="xl:hidden p-2 rounded-lg border border-[#C9A96E]/40 text-[#8B0A12]"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Secondary Quick Category Strip (Desktop) */}
          <div className="hidden lg:flex items-center justify-center gap-5 py-2 border-t border-[#C9A96E]/20 text-xs text-[#5A524F]">
            {categoryQuickLinks.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="hover:text-[#8B0A12] font-medium transition-colors"
              >
                {c.label}
              </Link>
            ))}
            <Link
              href="/wholesale-lots"
              className="text-[#8B0A12] font-semibold inline-flex items-center gap-0.5 hover:text-[#F28C1B]"
            >
              B2B Wholesale Lots <ChevronDown className="w-3 h-3 -rotate-90" />
            </Link>
          </div>
        </div>
      </div>

      {/* Expandable Search Bar with Live Autocomplete */}
      {searchOpen && (
        <div className="bg-[#FFFDF9] border-b border-[#C9A96E]/40 shadow-lg px-4 py-4">
          <div className="max-w-3xl mx-auto">
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#8B0A12] absolute left-3.5 top-1/2 -translate-y-1/2" />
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
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#C9A96E]/60 bg-[#F7F1EA]/50 text-sm focus:outline-none focus:ring-2 focus:ring-[#8B0A12]/30"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#8B0A12] text-white text-sm font-semibold hover:bg-[#5E060C]"
              >
                Search
              </button>
            </form>

            {suggestions.length > 0 && (
              <div className="mt-3 divide-y divide-[#C9A96E]/20 border border-[#C9A96E]/30 rounded-xl bg-white overflow-hidden">
                {suggestions.map((s) => (
                  <Link
                    key={s.id}
                    href={`/product/${s.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center justify-between gap-3 p-2.5 hover:bg-[#F7F1EA] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={s.thumbnail}
                        alt={s.name}
                        className="w-10 h-10 rounded-lg object-cover border border-[#C9A96E]/30"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#1E1B1A] truncate">
                          {s.name}
                        </p>
                        <p className="text-[11px] text-[#5A524F]">
                          {s.sku} • {s.metal} {s.purity}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#8B0A12] shrink-0">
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
        <div className="xl:hidden bg-[#FFFDF9] border-b border-[#C9A96E]/40 shadow-xl px-4 py-5 space-y-4 max-h-[82vh] overflow-y-auto">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8B0A12]">
              Language
            </span>
            <div className="flex gap-1 bg-[#F7F1EA] p-1 rounded-full">
              {(["en", "gu", "hi"] as Locale[]).map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setLocale(loc)}
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    locale === loc ? "bg-[#8B0A12] text-white" : "text-[#5A524F]"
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
                className="px-3 py-2.5 rounded-lg bg-[#F7F1EA]/70 font-medium text-[#1E1B1A] hover:bg-[#8B0A12] hover:text-white transition-colors"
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
                  className="px-3 py-1.5 rounded-full border border-[#C9A96E]/40 text-xs font-medium text-[#8B0A12]"
                >
                  {c.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <a
              href={`tel:${settings.phone.replace(/\s+/g, "")}`}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-[#8B0A12] text-[#8B0A12] text-sm font-semibold"
            >
              <Phone className="w-4 h-4" /> Call Showroom
            </a>
            <a
              href={buildWhatsAppUrl(settings.whatsapp, "Namaste Kapil Jewellers!")}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#8B0A12] text-white text-sm font-semibold"
            >
              <MessageCircle className="w-4 h-4 text-[#FFB84D]" /> WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
