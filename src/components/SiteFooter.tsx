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
    <footer className="bg-gradient-to-b from-[#5E060C] to-[#380206] text-[#F7F1EA] border-t-2 border-[#C9A96E]/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column with White Version Logo */}
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <img
                src="/logo-white.svg"
                alt="Kapil Jewellers — White Emblem"
                className="h-16 w-16 rounded-full shadow-lg"
              />
              <div>
                <p className="font-display text-2xl font-bold tracking-wider text-white">
                  KAPIL <span className="italic font-normal text-[#FFE0A3]">Jewellers</span>
                </p>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFB84D]">
                  <ShieldCheck className="w-4 h-4" />
                  {settings.tagline}
                </p>
              </div>
            </div>

            <p className="text-sm text-[#EFE5D8]/85 leading-relaxed">
              Trusted since {settings.trustedSinceYear} in Navrangpura, Ahmedabad. In-house
              handcraft jewellery & chain manufacturing, 18K diamond wholesale, silver &
              old silver coin dealers, and Govt Approved old gold/silver buyers.
            </p>

            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#8B0A12]/80 border border-[#C9A96E]/45 text-xs">
              <Sparkles className="w-4 h-4 text-[#FFB84D] shrink-0" />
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
            <h3 className="font-display text-lg font-semibold text-[#FFE0A3] mb-4">
              Showroom & Wholesale
            </h3>
            <ul className="space-y-2.5 text-sm text-[#EFE5D8]/85">
              <li><Link href="/gold-jewellery" className="hover:text-[#FFB84D]">22K & 18K Gold Jewellery</Link></li>
              <li><Link href="/diamond-jewellery" className="hover:text-[#FFB84D]">IGI Diamond Jewellery</Link></li>
              <li><Link href="/antique-jewellery" className="hover:text-[#FFB84D]">Antique & Temple Showroom</Link></li>
              <li><Link href="/chains" className="hover:text-[#FFB84D]">In-House Chain Manufacturers</Link></li>
              <li><Link href="/rings" className="hover:text-[#FFB84D]">Retail & Wholesale Rings</Link></li>
              <li><Link href="/silver-coins" className="hover:text-[#FFB84D]">Silver & Old Silver Coins</Link></li>
              <li><Link href="/gold-coins" className="hover:text-[#FFB84D]">24K Gold Coins & Bullion</Link></li>
              <li><Link href="/wholesale" className="hover:text-[#FFB84D]">B2B Wholesale Portal</Link></li>
            </ul>
          </div>

          {/* Services & Links */}
          <div>
            <h3 className="font-display text-lg font-semibold text-[#FFE0A3] mb-4">
              Valuation & Services
            </h3>
            <ul className="space-y-2.5 text-sm text-[#EFE5D8]/85">
              <li><Link href="/sell-old-gold" className="hover:text-[#FFB84D]">Sell Old Gold & Silver</Link></li>
              <li><Link href="/valuation-services" className="hover:text-[#FFB84D]">Govt Approved Valuation</Link></li>
              <li><Link href="/custom-jewellery" className="hover:text-[#FFB84D]">Custom Workshop Craft</Link></li>
              <li><Link href="/old-coins" className="hover:text-[#FFB84D]">Old & Collectible Coins</Link></li>
              <li><Link href="/gallery" className="hover:text-[#FFB84D]">Showroom & Workshop Gallery</Link></li>
              <li><Link href="/blog" className="hover:text-[#FFB84D]">Jewellery & Bullion Guides</Link></li>
              <li><Link href="/faq" className="hover:text-[#FFB84D]">FAQs</Link></li>
              <li><Link href="/admin" className="hover:text-[#FFB84D]">Admin & Staff Portal</Link></li>
            </ul>
          </div>

          {/* Contact + Newsletter */}
          <div className="space-y-4">
            <h3 className="font-display text-lg font-semibold text-[#FFE0A3]">
              Visit Navrangpura Showroom
            </h3>
            <div className="space-y-2.5 text-sm text-[#EFE5D8]/90">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#FFB84D] shrink-0 mt-1" />
                <span>{settings.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#FFB84D] shrink-0" />
                <a href={`tel:${settings.phone.replace(/\s+/g, "")}`} className="hover:text-white font-semibold">
                  {settings.phone}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#FFB84D] shrink-0" />
                <span>{settings.hours}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#FFB84D] shrink-0" />
                <span>{settings.email}</span>
              </p>
            </div>

            <form onSubmit={handleNewsletter} className="pt-2 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#FFB84D]">
                Daily Rate & Festival Alerts
              </p>
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email for rate alerts"
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-[#FFFDF9]/10 border border-[#C9A96E]/40 text-xs text-white placeholder:text-[#EFE5D8]/50 focus:outline-none focus:border-[#FFB84D]"
                />
                <button
                  type="submit"
                  disabled={status === "saving"}
                  className="px-3.5 py-2 rounded-lg bg-[#F28C1B] text-[#1E1B1A] text-xs font-bold hover:bg-[#FFB84D] transition-colors shrink-0"
                >
                  {status === "saving" ? "..." : "Join"}
                </button>
              </div>
              {status === "done" && (
                <p className="text-xs text-[#FFB84D]">Subscribed to Kapil Jewellers updates!</p>
              )}
            </form>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#C9A96E]/25 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#EFE5D8]/70">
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
