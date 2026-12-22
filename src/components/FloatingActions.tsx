"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Phone, MessageCircle, X, Sparkles, ShieldCheck } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/notifications";
import type { SiteSettingsData } from "@/lib/data";

export function FloatingActions({ settings }: { settings: SiteSettingsData }) {
  const [showPopup, setShowPopup] = useState(false);
  const [showCookie, setShowCookie] = useState(false);

  useEffect(() => {
    const timers: Array<ReturnType<typeof setTimeout>> = [];
    try {
      const cookieAccepted = localStorage.getItem("kj_cookie_ok");
      if (!cookieAccepted) {
        timers.push(setTimeout(() => setShowCookie(true), 0));
      }

      const popupDismissed = localStorage.getItem("kj_popup_seen");
      if (settings.popupActive && !popupDismissed) {
        timers.push(setTimeout(() => setShowPopup(true), 4500));
      }
    } catch {}
    return () => timers.forEach(clearTimeout);
  }, [settings.popupActive]);

  const dismissPopup = () => {
    setShowPopup(false);
    try {
      localStorage.setItem("kj_popup_seen", "1");
    } catch {}
  };

  const acceptCookies = () => {
    setShowCookie(false);
    try {
      localStorage.setItem("kj_cookie_ok", "1");
    } catch {}
  };

  return (
    <>
      {/* Sticky Floating Call & WhatsApp Buttons */}
      <div className="fixed bottom-5 right-4 sm:right-6 z-40 flex flex-col gap-2.5 items-end">
        <a
          href={`tel:${settings.phone.replace(/\s+/g, "")}`}
          aria-label="Call Suvarna Shilpi Jewellers"
          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#FDFBF6] text-[#141210] border border-[#141210]/30 shadow-lg hover:shadow-xl hover:scale-105 transition-all text-xs font-bold"
        >
          <Phone className="w-4 h-4 text-[#141210]" />
          <span className="hidden sm:inline">{settings.phone}</span>
        </a>
        <a
          href={buildWhatsAppUrl(
            settings.whatsapp,
            "Namaste Suvarna Shilpi Jewellers! I'd like to enquire about jewellery / old gold valuation."
          )}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-[#141210] to-[#171411] text-white border border-[#F5D061]/50 shadow-xl hover:scale-105 transition-all text-xs font-bold"
        >
          <MessageCircle className="w-4 h-4 text-[#F5D061]" />
          <span>WhatsApp Us</span>
        </a>
      </div>

      {/* First-Visit Offer / Trust Popup */}
      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
          <div className="relative max-w-md w-full rounded-2xl bg-[#FDFBF6] border-2 border-[#C9A449] shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-[#141210] to-[#171411] px-6 py-5 text-white relative">
              <button
                type="button"
                onClick={dismissPopup}
                aria-label="Close offer popup"
                className="absolute top-3.5 right-3.5 p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F5D061] mb-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                {settings.tagline} • Since {settings.trustedSinceYear}
              </div>
              <h3 className="font-display text-xl font-bold leading-snug">
                {settings.popupTitle}
              </h3>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-[#5A524F] leading-relaxed">
                {settings.popupOffer}
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <Link
                  href="/collections"
                  onClick={dismissPopup}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#141210] text-white text-sm font-semibold hover:bg-[#171411]"
                >
                  <Sparkles className="w-4 h-4 text-[#F5D061]" />
                  Explore Designs
                </Link>
                <Link
                  href="/sell-old-gold"
                  onClick={dismissPopup}
                  className="flex-1 inline-flex items-center justify-center py-2.5 px-4 rounded-xl border border-[#141210] text-[#141210] text-sm font-semibold hover:bg-[#F6F1E7]"
                >
                  Sell Old Gold
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cookie Consent Bar */}
      {showCookie && (
        <div className="fixed bottom-4 left-4 z-40 max-w-sm rounded-xl bg-[#141210]/95 text-[#FDFBF6] p-4 shadow-xl border border-[#C9A449]/35 text-xs flex flex-col gap-2.5">
          <p className="text-[#EDE4D3]/90 leading-relaxed">
            We use essential cookies to preserve your wishlist, language preference, and live
            bullion pricing experience.
          </p>
          <div className="flex items-center justify-end gap-3">
            <Link href="/privacy-policy" className="underline text-[#F7E3A1]">
              Privacy Policy
            </Link>
            <button
              type="button"
              onClick={acceptCookies}
              className="px-3.5 py-1.5 rounded-lg bg-[#D4A017] text-[#141210] font-bold hover:bg-[#F5D061]"
            >
              Accept
            </button>
          </div>
        </div>
      )}
    </>
  );
}
