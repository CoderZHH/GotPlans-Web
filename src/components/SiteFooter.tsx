"use client";

import React from "react";
import Link from "next/link";
import { InkCharacterCanvas } from "@/components/InkCharacterCanvas";
import { useSite } from "@/components/SiteContext";
import { SITE_CONFIG } from "@/lib/site-config";

export function SiteFooter({ showDownloadHero = true }: { showDownloadHero?: boolean }) {
  const { lang, profile } = useSite();

  return (
    <footer
      id={showDownloadHero ? "download" : undefined}
      className="w-full max-w-[760px] mx-auto px-5 sm:px-8 pt-6 pb-14"
    >
      {showDownloadHero && (
        <div className="text-center pb-20">
          <div className="flex justify-center mb-4">
            <InkCharacterCanvas
              profile={profile}
              pose={{ kind: "waving" }}
              surfaceFill="#F6F4EF"
              className="w-24 h-24"
            />
          </div>
          <h2 className="text-[32px] sm:text-[44px] font-semibold tracking-[-0.03em] text-[#1C1B19] mb-6">
            {lang === "zh" ? "有事么 · GotPlans?" : "GotPlans?"}
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href="https://github.com/CoderZHH/GotPlans/releases"
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3 rounded-full bg-[#1C1B19] text-[#F6F4EF] text-[14px] font-medium hover:opacity-90 transition-opacity inline-flex items-center gap-2"
            >
              <span>{lang === "zh" ? "macOS · 即将上架 App Store" : "macOS · App Store Soon"}</span>
            </a>
            <a
              href="https://github.com/CoderZHH/GotPlans"
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3 rounded-full bg-white border border-[#1C1B19]/12 text-[#1C1B19] text-[14px] font-medium hover:border-[#1C1B19]/30 transition-colors"
            >
              <span>{lang === "zh" ? "iPhone · 即将上架 App Store" : "iPhone · App Store Soon"}</span>
            </a>
          </div>
        </div>
      )}

      <div className="pt-6 border-t border-[#1C1B19]/8 flex flex-wrap items-center justify-between gap-4 text-[12.5px] text-[#1C1B19]/45">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#BF3B36]" />
            <span>© 2026 有事么 · GotPlans?</span>
          </div>
          {SITE_CONFIG.icpNumber && (
            <a
              href="https://beian.miit.gov.cn/"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#1C1B19] transition-colors"
            >
              {SITE_CONFIG.icpNumber}
            </a>
          )}
        </div>
        <div className="flex items-center gap-6">
          <Link href="/support/" className="hover:text-[#1C1B19] transition-colors">
            {lang === "zh" ? "技术支持" : "Support"}
          </Link>
          <Link href="/privacy/" className="hover:text-[#1C1B19] transition-colors">
            {lang === "zh" ? "隐私政策" : "Privacy"}
          </Link>
          <a
            href="https://github.com/CoderZHH/GotPlans"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#1C1B19] transition-colors"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
