"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { DICTIONARY, type Locale } from "@/lib/i18n";

interface StoreContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  t: (typeof DICTIONARY)["en"];
  wishlist: string[];
  toggleWishlist: (id: string) => void;
  isWishlisted: (id: string) => boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [showLoader, setShowLoader] = useState(false);

  useEffect(() => {
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    const initTimer = setTimeout(() => {
      try {
        const savedLocale = localStorage.getItem("kj_locale") as Locale | null;
        if (savedLocale && (savedLocale === "en" || savedLocale === "gu" || savedLocale === "hi")) {
          setLocaleState(savedLocale);
        }
        const savedWish = localStorage.getItem("kj_wishlist");
        if (savedWish) {
          const parsed = JSON.parse(savedWish);
          if (Array.isArray(parsed)) setWishlist(parsed);
        }
        const seenIntro = sessionStorage.getItem("kj_intro_seen");
        if (!seenIntro) {
          setShowLoader(true);
          sessionStorage.setItem("kj_intro_seen", "1");
          hideTimer = setTimeout(() => setShowLoader(false), 650);
        }
      } catch {
        // Ignore storage errors
      }
    }, 0);
    return () => {
      clearTimeout(initTimer);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, []);

  const setLocale = (loc: Locale) => {
    setLocaleState(loc);
    try {
      localStorage.setItem("kj_locale", loc);
    } catch {}
  };

  const toggleWishlist = (id: string) => {
    setWishlist((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem("kj_wishlist", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const isWishlisted = (id: string) => wishlist.includes(id);

  return (
    <StoreContext.Provider
      value={{
        locale,
        setLocale,
        t: DICTIONARY[locale],
        wishlist,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {showLoader && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#171411]/95 backdrop-blur-sm transition-opacity duration-500"
        >
          <div className="relative flex h-24 w-24 items-center justify-center">
            <div className="h-16 w-16 rotate-45 rounded-lg border-2 border-[#F5D061] bg-[#141210] shadow-[0_0_40px_rgba(212,160,23,0.45)] animate-pulse" />
            <img
              src="/logo.svg"
              alt=""
              className="absolute h-16 w-16 rounded-full shadow-lg"
            />
          </div>
          <p className="mt-4 font-display text-sm tracking-[0.28em] text-[#F7E3A1] uppercase">
            Suvarna Shilpi Jewellers
          </p>
        </div>
      )}
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
