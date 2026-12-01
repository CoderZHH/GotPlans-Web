"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { InkCharacterCanvas } from "@/components/InkCharacterCanvas";
import { useSite } from "@/components/SiteContext";

export function SiteNav() {
  const { lang, toggleLang, profile } = useSite();
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const prev = scrollY.getPrevious() ?? 0;
    if (latest > 80 && latest > prev) {
      setHidden(true);
    } else if (latest < prev || latest <= 80) {
      setHidden(false);
    }
  });

  return (
    <motion.header
      animate={{ y: hidden ? "-120%" : "0%" }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 inset-x-0 z-50 px-5 sm:px-8 lg:px-10 pt-3.5 pb-2 pointer-events-none"
    >
      <div className="max-w-[1840px] mx-auto flex items-center justify-between">
        <Link
          href="/"
          className="liquid-glass pointer-events-auto rounded-full pl-1.5 pr-4 py-1.5 flex items-center gap-2 transition-transform active:scale-[0.98]"
        >
          <div className="w-7 h-7 rounded-full bg-[#F6F4EF] overflow-hidden flex items-center justify-center">
            <InkCharacterCanvas
              profile={profile}
              pose={{ kind: "idle" }}
              compactBust
              surfaceFill="#F6F4EF"
              className="w-7 h-7"
            />
          </div>
          <span className="font-semibold text-[13.5px] tracking-tight text-[#1C1B19]">
            {lang === "zh" ? "有事么" : "GotPlans?"}
          </span>
        </Link>

        <nav className="liquid-glass pointer-events-auto rounded-full px-1.5 py-1.5 flex items-center gap-0.5 text-[12.5px]">
          <Link
            href="/support/"
            className={`px-3 py-1 rounded-full transition-colors ${
              pathname?.startsWith("/support")
                ? "text-[#1C1B19] font-medium"
                : "text-[#1C1B19]/60 hover:text-[#1C1B19]"
            }`}
          >
            {lang === "zh" ? "支持" : "Support"}
          </Link>

          <Link
            href="/privacy/"
            className={`px-3 py-1 rounded-full transition-colors ${
              pathname?.startsWith("/privacy")
                ? "text-[#1C1B19] font-medium"
                : "text-[#1C1B19]/60 hover:text-[#1C1B19]"
            }`}
          >
            {lang === "zh" ? "隐私" : "Privacy"}
          </Link>

          <button
            onClick={toggleLang}
            className="px-2.5 py-1 rounded-full text-[11.5px] text-[#1C1B19]/60 hover:text-[#1C1B19] transition-colors cursor-pointer"
            aria-label="Switch language"
          >
            {lang === "zh" ? "EN" : "中"}
          </button>

          <Link
            href="/#download"
            className="ml-1 px-4 py-1 rounded-full bg-[#1C1B19] text-[#F6F4EF] font-medium hover:opacity-90 transition-opacity"
          >
            {lang === "zh" ? "下载" : "Get"}
          </Link>
        </nav>
      </div>
    </motion.header>
  );
}
