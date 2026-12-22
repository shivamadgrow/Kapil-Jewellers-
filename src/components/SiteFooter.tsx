"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShieldCheck, MapPin, Phone, Clock, Mail, Sparkles } from "lucide-react";
import type { SiteSettingsData } from "@/lib/data";

export function SiteFooter({ settings }: { settings: SiteSettingsData }) {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const year = 2026;
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email && !phone) return;
    setStatus("saving");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "NEWSLETTER",
          name: email ? email.split("@")[0] : "Newsletter Subscriber",
          phone: phone || "0000000000",
          email,
          message: "Subscribed to daily Ahmedabad bullion rate & festival offer alerts",
          sourcePage: "footer",
        }),
      });
      setStatus(res.ok ? "done" : "error");
      if (res.ok) {
        setEmail("");
        setPhone("");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <footer className="bg-gradient-to-b from-[#171411] to-[#090807] text-[#F6F1E7] border-t-2 border-[#C9A449]/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column with White Version Logo */}
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <img
                src="/logo-white.svg"
                alt="Suvarna Shilpi Jewellers — White Emblem"
                className="h-16 w-16 rounded-full shadow-lg"
              />
              <div>
                <p className="font-display text-xl font-bold tracking-wider text-[#F5D061]">
                  SUVARNA SHILPI <span className="italic font-normal text-white">Jewellers</span>
                </p>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5D061]">
                  <ShieldCheck className="w-4 h-4" />
                  {settings.tagline}
                </p>
              </div>
            </div>

            <p className="text-sm text-[#EDE4D3]/85 leading-relaxed">
              Trusted since {settings.trustedSinceYear} in Navrangpura, Ahmedabad. In-house
              handcraft jewellery & chain manufacturing, 18K diamond wholesale, silver &
              old silver coin dealers, and Govt Approved old gold/silver buyers.
            </p>

            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#141210]/80 border border-[#C9A449]/45 text-xs">
              <Sparkles className="w-4 h-4 text-[#F5D061] shrink-0" />
              <span>
                Govt Approved Valuer
                {settings.govtValuerLicenceNo
                  ? ` • Reg. ${settings.govtValuerLicenceNo}`
                  : " • Official Valuation Desk"}
              </span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-display text-lg font-semibold text-[#F7E3A1] mb-4">
              Showroom & Wholesale
            </h3>
            <ul className="space-y-2.5 text-sm text-[#EDE4D3]/85">
              <li><Link href="/gold-jewellery" className="hover:text-[#F5D061]">22K & 18K Gold Jewellery</Link></li>
              <li><Link href="/diamond-jewellery" className="hover:text-[#F5D061]">IGI Diamond Jewellery</Link></li>
              <li><Link href="/antique-jewellery" className="hover:text-[#F5D061]">Antique & Temple Showroom</Link></li>
              <li><Link href="/chains" className="hover:text-[#F5D061]">In-House Chain Manufacturers</Link></li>
              <li><Link href="/rings" className="hover:text-[#F5D061]">Retail & Wholesale Rings</Link></li>
              <li><Link href="/silver-coins" className="hover:text-[#F5D061]">Silver & Old Silver Coins</Link></li>
              <li><Link href="/gold-coins" className="hover:text-[#F5D061]">24K Gold Coins & Bullion</Link></li>
              <li><Link href="/wholesale" className="hover:text-[#F5D061]">B2B Wholesale Portal</Link></li>
            </ul>
          </div>

          {/* Services & Links */}
          <div>
            <h3 className="font-display text-lg font-semibold text-[#F7E3A1] mb-4">
              Valuation & Services
            </h3>
            <ul className="space-y-2.5 text-sm text-[#EDE4D3]/85">
              <li><Link href="/sell-old-gold" className="hover:text-[#F5D061]">Sell Old Gold & Silver</Link></li>
              <li><Link href="/valuation-services" className="hover:text-[#F5D061]">Govt Approved Valuation</Link></li>
              <li><Link href="/custom-jewellery" className="hover:text-[#F5D061]">Custom Workshop Craft</Link></li>
              <li><Link href="/old-coins" className="hover:text-[#F5D061]">Old & Collectible Coins</Link></li>
              <li><Link href="/gallery" className="hover:text-[#F5D061]">Showroom & Workshop Gallery</Link></li>
              <li><Link href="/blog" className="hover:text-[#F5D061]">Jewellery & Bullion Guides</Link></li>
              <li><Link href="/faq" className="hover:text-[#F5D061]">FAQs</Link></li>
              <li><Link href="/admin" className="hover:text-[#F5D061]">Admin & Staff Portal</Link></li>
            </ul>
          </div>

          {/* Contact + Newsletter */}
          <div className="space-y-4">
            <h3 className="font-display text-lg font-semibold text-[#F7E3A1]">
              Visit Navrangpura Showroom
            </h3>
            <div className="space-y-2.5 text-sm text-[#EDE4D3]/90">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#F5D061] shrink-0 mt-1" />
                <span>{settings.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#F5D061] shrink-0" />
                <a href={`tel:${settings.phone.replace(/\s+/g, "")}`} className="hover:text-white font-semibold">
                  {settings.phone}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#F5D061] shrink-0" />
                <span>{settings.hours}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#F5D061] shrink-0" />
                <span>{settings.email}</span>
              </p>
            </div>

            <form onSubmit={handleNewsletter} className="pt-2 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#F5D061]">
                Daily Rate & Festival Alerts
              </p>
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email for rate alerts"
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-[#FDFBF6]/10 border border-[#C9A449]/40 text-xs text-white placeholder:text-[#EDE4D3]/50 focus:outline-none focus:border-[#F5D061]"
                />
                <button
                  type="submit"
                  disabled={status === "saving"}
                  className="px-3.5 py-2 rounded-lg bg-[#D4A017] text-[#141210] text-xs font-bold hover:bg-[#F5D061] transition-colors shrink-0"
                >
                  {status === "saving" ? "..." : "Join"}
                </button>
              </div>
              {status === "done" && (
                <p className="text-xs text-[#F5D061]">Subscribed to Suvarna Shilpi Jewellers updates!</p>
              )}
            </form>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#C9A449]/25 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#EDE4D3]/70">
          <p>
            © {year} {settings.brandName} — {settings.tagline}. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white">Terms of Service</Link>
            <Link href="/sitemap.xml" className="hover:text-white">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
