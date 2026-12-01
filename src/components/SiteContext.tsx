"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  DEFAULT_CHARACTER_PROFILE,
  InkCharacterProfile,
} from "@/lib/ink-character/types";
import { SmoothScroll } from "@/components/fx/SmoothScroll";
import { CustomCursor } from "@/components/fx/CustomCursor";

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
      <SmoothScroll />
      <CustomCursor />
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite must be used inside SiteProvider");
  return ctx;
}
