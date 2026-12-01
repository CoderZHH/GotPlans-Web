"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  DEFAULT_CHARACTER_PROFILE,
  InkCharacterProfile,
} from "@/lib/ink-character/types";

const SmoothScroll = dynamic(
  () => import("@/components/fx/SmoothScroll").then((m) => m.SmoothScroll),
  { ssr: false }
);
const CustomCursor = dynamic(
  () => import("@/components/fx/CustomCursor").then((m) => m.CustomCursor),
  { ssr: false }
);

export type Lang = "zh" | "en";

interface SiteContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  profile: InkCharacterProfile;
  setProfile: React.Dispatch<React.SetStateAction<InkCharacterProfile>>;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("zh");
  const [profile, setProfile] = useState<InkCharacterProfile>(DEFAULT_CHARACTER_PROFILE);
  const [fxReady, setFxReady] = useState(false);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("gotplans.web.lang");
      if (savedLang === "en" || savedLang === "zh") setLangState(savedLang);
      const savedProfile = localStorage.getItem("gotplans.web.character");
      if (savedProfile) {
        const parsed = JSON.parse(savedProfile) as Partial<InkCharacterProfile>;
        setProfile((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // ignore storage errors
    }

    // Defer Lenis smooth scroll & custom cursor until after first paint
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setFxReady(true), { timeout: 600 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(() => setFxReady(true), 120);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("gotplans.web.character", JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem("gotplans.web.lang", next);
    } catch {
      // ignore
    }
  };

  const toggleLang = () => setLang(lang === "zh" ? "en" : "zh");

  return (
    <SiteContext.Provider value={{ lang, setLang, toggleLang, profile, setProfile }}>
      {fxReady && (
        <>
          <SmoothScroll />
          <CustomCursor />
        </>
      )}
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite must be used inside SiteProvider");
  return ctx;
}
