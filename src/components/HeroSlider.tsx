"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
} from "lucide-react";
import type { HeroSlideData, SiteSettingsData } from "@/lib/data";
import { buildWhatsAppUrl } from "@/lib/notifications";
import { useStore } from "@/components/StoreProvider";

export function HeroSlider({
  slides,
  settings,
}: {
  slides: HeroSlideData[];
  settings: SiteSettingsData;
}) {
  const [index, setIndex] = useState(0);
  const { t } = useStore();
  const activeSlides = slides.length > 0 ? slides : [];
  const current = activeSlides[index % activeSlides.length];

  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % activeSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [activeSlides.length]);

  if (!current) return null;

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#141210] via-[#171411] to-[#090807] text-[#FDFBF6]">
      {/* Decorative Amber Diamond Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-24 h-96 w-96 rounded-full bg-[#D4A017]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-[#F5D061]/10 blur-3xl"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Copy Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2 px-4 py-1.5 rounded-full bg-[#FDFBF6]/10 border border-[#C9A449]/50 text-xs font-semibold tracking-wider text-[#F7E3A1]">
              <ShieldCheck className="w-4 h-4 text-[#F5D061]" />
              <span>Trusted Since {settings.trustedSinceYear}</span>
              <span className="text-[#C9A449]">•</span>
              <span>{t.govtApprovedBadge}</span>
              <span className="text-[#C9A449]">•</span>
              <span className="text-[#F5D061]">{current.badge}</span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.45 }}
                className="space-y-4"
              >
                <h1 className="font-display text-3xl sm:text-5xl lg:text-[54px] font-bold leading-[1.12] tracking-tight text-white">
                  {current.title}
                </h1>
                <p className="text-base sm:text-lg text-[#EDE4D3]/90 max-w-2xl leading-relaxed">
                  {current.subtitle}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={current.primaryCtaHref}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#D4A017] to-[#F5D061] text-[#141210] text-sm font-bold shadow-lg hover:shadow-xl hover:brightness-105 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                {current.primaryCtaLabel || t.exploreCollection}
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href={current.secondaryCtaHref}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#F7E3A1]/60 bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition-all"
              >
                {current.secondaryCtaLabel || t.sellOldGold}
              </Link>

              <a
                href={buildWhatsAppUrl(
                  settings.whatsapp,
                  "Namaste Suvarna Shilpi Jewellers! I want to enquire about collections / live gold & silver rates."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-[#F5D061]/50 text-[#F7E3A1] text-sm font-semibold hover:bg-[#141210] transition-all"
              >
                <MessageCircle className="w-4 h-4 text-[#F5D061]" />
                {t.whatsappUs}
              </a>
            </div>

            {/* Trust Pillars Mini Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#C9A449]/25 text-xs">
              <div>
                <p className="font-bold text-[#F5D061]">In-House Factory</p>
                <p className="text-[#EDE4D3]/75">Direct Karigar Pricing</p>
              </div>
              <div>
                <p className="font-bold text-[#F5D061]">Govt Approved</p>
                <p className="text-[#EDE4D3]/75">Certified Valuation Desk</p>
              </div>
              <div>
                <p className="font-bold text-[#F5D061]">18K & 22K Wholesale</p>
                <p className="text-[#EDE4D3]/75">Rings, Chains & Coins</p>
              </div>
              <div>
                <p className="font-bold text-[#F5D061]">C.G. Road Showroom</p>
                <p className="text-[#EDE4D3]/75">{settings.hours}</p>
              </div>
            </div>
          </div>

          {/* Visual Showcase Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl overflow-hidden border-2 border-[#C9A449]/55 shadow-2xl bg-[#090807] aspect-[4/3]">
              <Image
                src={current.image}
                alt={current.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090807]/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/logo-white.svg"
                    alt="Suvarna Shilpi Jewellers Seal"
                    className="h-11 w-11 rounded-full"
                  />
                  <div>
                    <p className="text-xs font-bold text-[#F5D061] uppercase tracking-wider">
                      {t.factoryDirectTag}
                    </p>
                    <p className="text-xs text-white/90">
                      Navrangpura, Ahmedabad
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Previous slide"
                    onClick={() =>
                      setIndex((i) => (i - 1 + activeSlides.length) % activeSlides.length)
                    }
                    className="p-2 rounded-full bg-black/40 hover:bg-black/65 text-white border border-white/20"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next slide"
                    onClick={() => setIndex((i) => (i + 1) % activeSlides.length)}
                    className="p-2 rounded-full bg-black/40 hover:bg-black/65 text-white border border-white/20"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Slide dots */}
            <div className="flex justify-center gap-2 mt-4">
              {activeSlides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Go to slide ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`h-2 rounded-full transition-all ${
                    i === index ? "w-8 bg-[#F5D061]" : "w-2 bg-white/35"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
