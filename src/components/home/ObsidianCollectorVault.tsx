"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { Laptop, Smartphone, Tablet, Watch } from "lucide-react";
import { InkCharacterCanvas } from "@/components/InkCharacterCanvas";
import { Magnetic } from "@/components/fx/Magnetic";
import { useSite } from "@/components/SiteContext";
import { SITE_CONFIG } from "@/lib/site-config";
import { characterFromSeed, InkCharacterProfile } from "@/lib/ink-character/types";

const PARADE_SEEDS = [
  "有事么", "阿青", "Momo", "小满", "Luna", "栗子", "Kiki",
  "星河", "豆豆", "知夏", "团子", "Haru", "青黛", "松烟",
];

export function ObsidianCollectorVault() {
  const { lang, profile } = useSite();
  const vaultRef = useRef<HTMLElement | null>(null);
  const [serial, setSerial] = useState(1);

  // Scroll-bound 180° flip + rolling mechanical serial number!
  const { scrollYProgress } = useScroll({
    target: vaultRef,
    offset: ["start end", "center center"],
  });

  const smoothScroll = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  const scrollFlipY = useTransform(smoothScroll, [0, 0.35, 0.85, 1], [0, 0, 180, 180]);

  useMotionValueEvent(smoothScroll, "change", (p) => {
    if (p < 0.45) setSerial(1);
    else {
      const r = Math.min(1, (p - 0.45) / 0.5);
      setSerial(Math.max(1, Math.round(1 + r * 41)));
    }
  });

  // Flanking collector specimen cards
  const specimens = useMemo<InkCharacterProfile[]>(
    () => [
      characterFromSeed("vault-specimen-left"),
      characterFromSeed("vault-specimen-right"),
    ],
    []
  );

  const paradeProfiles = useMemo<InkCharacterProfile[]>(
    () => PARADE_SEEDS.map((s) => characterFromSeed(s)),
    []
  );

  // Natural Mouse ±14° 3D tilt + holographic foil reflection
  const rawX = useMotionValue(0.5);
  const rawY = useMotionValue(0.5);
  const smoothX = useSpring(rawX, { stiffness: 220, damping: 24 });
  const smoothY = useSpring(rawY, { stiffness: 220, damping: 24 });

  const mouseRotY = useTransform(smoothX, [0, 1], [-14, 14]);
  const mouseRotX = useTransform(smoothY, [0, 1], [14, -14]);
  const combinedRotY = useTransform(
    [scrollFlipY, mouseRotY],
    ([sy, my]) => Number(sy) + Number(my)
  );

  const spotX = useTransform(smoothX, [0, 1], ["0%", "100%"]);
  const spotY = useTransform(smoothY, [0, 1], ["0%", "100%"]);
  const prismX = useTransform(smoothX, [0, 1], [-36, 36]);
  const prismY = useTransform(smoothY, [0, 1], [-26, 26]);

  const spotBg = useMotionTemplate`radial-gradient(circle at ${spotX} ${spotY}, rgba(255,255,255,0.24), transparent 58%)`;

  return (
    <section
      ref={vaultRef}
      id="vault"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        rawX.set((e.clientX - r.left) / r.width);
        rawY.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => {
        rawX.set(0.5);
        rawY.set(0.5);
      }}
      className="obsidian-mat relative pt-24 sm:pt-32 pb-12 text-[#F4F4F5] overflow-hidden"
    >
      {/* Giant Architectural Stroke Watermark */}
      <div
        aria-hidden="true"
        style={{
          fontSize: "clamp(180px, 26vw, 380px)",
          color: "transparent",
          WebkitTextStroke: "1px rgba(255, 255, 255, 0.06)",
        }}
        className="absolute -top-6 right-4 sm:right-12 font-semibold tracking-tighter leading-none pointer-events-none select-none"
      >
        ¥6
      </div>

      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-10 relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* LEFT 7 COLS: Fanned Specimen Cards + Scroll-Flipping 3:4 Holographic Black Card */}
          <div className="lg:col-span-7 flex items-center justify-center py-4 relative">
            {/* Left Flanking Collector Specimen Card */}
            <div
              aria-hidden="true"
              className="hidden sm:flex flex-col justify-between w-[220px] h-[294px] rounded-[24px] obsidian-card-surface p-5 -mr-16 -rotate-12 scale-90 opacity-55 pointer-events-none select-none"
            >
              <div className="flex items-center justify-between">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3E7A56]" />
                <span className="text-[10px] text-white/40">EX-LIBRIS</span>
              </div>
              <div className="my-auto flex justify-center">
                <InkCharacterCanvas
                  profile={specimens[0]}
                  pose={{ kind: "sipping" }}
                  dark
                  gaze="none"
                  surfaceFill="#121215"
                  fps={18}
                  className="w-28 h-28"
                />
              </div>
              <div className="text-[14px] font-semibold tabular-nums text-white/70">
                NO. 0007
              </div>
            </div>

            {/* Centerpiece Scroll-Flipping & Mouse-Tilting 3:4 Card */}
            <div style={{ perspective: 1400 }} className="relative z-20 select-none">
              <motion.div
                style={{ rotateX: mouseRotX, rotateY: combinedRotY }}
                className="relative w-[288px] h-[384px] sm:w-[324px] sm:h-[432px] preserve-3d"
              >
                {/* FACE A: Archival Paper Ex-Libris Bookplate */}
                <div className="absolute inset-0 rounded-[30px] backface-hidden bg-[#F6F4EF] text-[#1C1B19] border border-white/30 p-6 flex flex-col justify-between overflow-hidden shadow-[0_40px_90px_-20px_rgba(0,0,0,0.75)]">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-semibold tracking-tight">
                      {lang === "zh" ? "有事么 · 专属编号卡" : "GotPlans · Member Card"}
                    </span>
                    <span className="w-2 h-2 rounded-full bg-[#BF3B36]" />
                  </div>

                  <div className="my-auto flex flex-col items-center justify-center">
                    <div className="w-48 h-48 rounded-full bg-white border border-[#1C1B19]/8 flex items-center justify-center shadow-inner">
                      <InkCharacterCanvas
                        profile={profile}
                        pose={{ kind: "cheering" }}
                        surfaceFill="#FFFFFF"
                        fps={30}
                        className="w-40 h-40"
                      />
                    </div>
                  </div>

                  <div className="pt-3.5 border-t border-[#1C1B19]/10 flex items-center justify-between text-[13px]">
                    <span className="font-semibold tabular-nums">
                      NO. {String(serial).padStart(4, "0")}
                    </span>
                    <span className="text-[#1C1B19]/50">¥6 · Mac & iPhone</span>
                  </div>
                </div>

                {/* FACE B: Liquid Holographic Obsidian Black Card */}
                <div
                  style={{ transform: "rotateY(180deg)" }}
                  className="absolute inset-0 rounded-[30px] backface-hidden obsidian-card-surface p-6 flex flex-col justify-between overflow-hidden text-[#F4F4F5]"
                >
                  <motion.div
                    style={{ background: spotBg }}
                    className="absolute inset-0 pointer-events-none"
                  />
                  <motion.div
                    style={{
                      x: prismX,
                      y: prismY,
                      background:
                        "linear-gradient(122deg, transparent 20%, rgba(126,232,214,0.5) 37%, rgba(182,152,255,0.58) 49%, rgba(245,208,138,0.54) 59%, rgba(232,128,120,0.36) 68%, transparent 82%)",
                    }}
                    className="absolute -inset-1/4 pointer-events-none mix-blend-color-dodge opacity-55"
                  />

                  <div className="relative z-10 flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#BF3B36]" />
                      <span className="text-[12px] font-medium text-white/75 tracking-tight">
                        {lang === "zh" ? "有事么 · 终身黑卡" : "GotPlans · Lifetime"}
                      </span>
                    </div>
                    <div
                      className="w-9 h-7 rounded-[6px] border border-[#E5C98B]/50 flex items-center justify-center"
                      style={{
                        background:
                          "linear-gradient(135deg, rgba(235,209,151,0.36), rgba(168,136,78,0.14))",
                      }}
                    >
                      <div className="w-5 h-3.5 border border-[#E5C98B]/45 rounded-[2px]" />
                    </div>
                  </div>

                  <div className="relative z-10 my-auto flex items-center justify-center">
                    <div className="relative w-48 h-48 flex items-center justify-center">
                      <svg
                        className="absolute inset-0 w-full h-full animate-aura opacity-75"
                        viewBox="0 0 180 180"
                      >
                        <defs>
                          <linearGradient
                            id="vaultHoloRing"
                            x1="0%"
                            y1="0%"
                            x2="100%"
                            y2="100%"
                          >
                            <stop offset="0%" stopColor="#88E5D7" />
                            <stop offset="50%" stopColor="#C6A8FF" />
                            <stop offset="100%" stopColor="#F2CC8F" />
                          </linearGradient>
                        </defs>
                        <circle
                          cx="90"
                          cy="90"
                          r="80"
                          fill="none"
                          stroke="url(#vaultHoloRing)"
                          strokeWidth="1.1"
                          strokeDasharray="3 5"
                        />
                        <circle
                          cx="90"
                          cy="90"
                          r="67"
                          fill="none"
                          stroke="rgba(255,255,255,0.14)"
                          strokeWidth="0.8"
                        />
                      </svg>

                      <div className="w-36 h-36 rounded-full bg-[#111114] flex items-center justify-center relative z-10">
                        <InkCharacterCanvas
                          profile={profile}
                          pose={{ kind: "waving" }}
                          dark
                          surfaceFill="#111114"
                          fps={30}
                          className="w-32 h-32"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="relative z-10 pt-4 border-t border-white/12 flex items-end justify-between">
                    <div className="text-[22px] font-semibold tracking-wider tabular-nums text-white">
                      NO. {String(serial).padStart(4, "0")}
                    </div>
                    <div className="text-[12px] font-medium text-[#E5C98B]">
                      ¥6 · FOREVER
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Right Flanking Collector Specimen Card */}
            <div
              aria-hidden="true"
              className="hidden sm:flex flex-col justify-between w-[220px] h-[294px] rounded-[24px] obsidian-card-surface p-5 -ml-16 rotate-12 scale-90 opacity-55 pointer-events-none select-none"
            >
              <div className="flex items-center justify-between">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C76F2E]" />
                <span className="text-[10px] text-white/40">EX-LIBRIS</span>
              </div>
              <div className="my-auto flex justify-center">
                <InkCharacterCanvas
                  profile={specimens[1]}
                  pose={{ kind: "working" }}
                  dark
                  gaze="none"
                  surfaceFill="#121215"
                  fps={18}
                  className="w-28 h-28"
                />
              </div>
              <div className="text-[14px] font-semibold tabular-nums text-white/70 text-right">
                NO. 0088
              </div>
            </div>
          </div>

          {/* RIGHT 5 COLS: Pricing Headline & Download Dock */}
          <div id="download" className="lg:col-span-5 space-y-6 text-center lg:text-left">
            <div>
              <h2
                style={{ fontSize: "clamp(34px, 5vw, 66px)", letterSpacing: "-0.045em" }}
                className="font-semibold leading-[1.08] text-white"
              >
                {lang === "zh" ? (
                  <>
                    <span className="whitespace-nowrap">¥6 一次买断，</span>
                    <span className="whitespace-nowrap">告别订阅。</span>
                  </>
                ) : (
                  "¥6 once. No subscriptions."
                )}
              </h2>
              <p className="mt-3 text-[15.5px] sm:text-[18px] text-white/62 tracking-tight">
                {lang === "zh"
                  ? "7 天全功能免费试用，Mac 与 iPhone 通用，附赠你的专属编号黑卡。"
                  : "7-day free trial. One purchase unlocks Mac, iPhone, and your numbered Black Card."}
              </p>
            </div>

            {/* Primary Download Actions */}
            <div className="pt-1 flex flex-col sm:flex-row flex-wrap items-center lg:items-start justify-center lg:justify-start gap-3">
              <Magnetic>
                <a
                  href={SITE_CONFIG.testflightMacUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-6 py-3.5 rounded-full bg-white text-[#09090B] text-[14.5px] font-semibold hover:opacity-92 transition-opacity inline-flex items-center justify-center gap-2"
                >
                  <Laptop size={16} />
                  <span>
                    {lang === "zh" ? "macOS · TestFlight" : "macOS · TestFlight"}
                  </span>
                  <span className="px-1.5 py-0.5 rounded-full bg-[#09090B]/10 text-[#09090B]/75 text-[10.5px] font-semibold leading-none">
                    {lang === "zh" ? "内测" : "Beta"}
                  </span>
                </a>
              </Magnetic>

              <Magnetic>
                <a
                  href={SITE_CONFIG.testflightIosUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-6 py-3.5 rounded-full bg-white/10 border border-white/18 text-white text-[14.5px] font-medium hover:bg-white/16 transition-colors inline-flex items-center justify-center gap-2"
                >
                  <Smartphone size={16} />
                  <span>
                    {lang === "zh" ? "iPhone · TestFlight" : "iPhone · TestFlight"}
                  </span>
                  <span className="px-1.5 py-0.5 rounded-full bg-white/15 text-white/85 text-[10.5px] font-medium leading-none">
                    {lang === "zh" ? "内测" : "Beta"}
                  </span>
                </a>
              </Magnetic>
            </div>

            {/* 4-Device Ecosystem Strip */}
            <div className="pt-2 grid grid-cols-4 gap-2.5">
              {[
                { icon: Laptop, label: "Mac" },
                { icon: Smartphone, label: "iPhone" },
                { icon: Tablet, label: "iPad" },
                { icon: Watch, label: "Watch" },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="rounded-2xl bg-white/5 border border-white/8 py-2.5 px-2 flex flex-col items-center gap-1 text-white/70"
                >
                  <Icon size={16} strokeWidth={1.7} />
                  <span className="text-[11.5px] font-medium">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Companion Send-Off Strip + Dark Footer */}
        <div className="mt-20 pt-8 border-t border-white/10">
          <div className="flex items-center justify-between gap-3 overflow-x-auto no-scrollbar pb-6">
            {paradeProfiles.map((p, idx) => (
              <div
                key={PARADE_SEEDS[idx]}
                className="w-16 h-16 rounded-2xl bg-[#141417] border border-white/10 flex items-center justify-center shrink-0"
              >
                <InkCharacterCanvas
                  profile={p}
                  pose={idx % 2 === 0 ? { kind: "waving" } : { kind: "cheering" }}
                  compactBust
                  dark
                  reactive
                  surfaceFill="#141417"
                  fps={20}
                  className="w-13 h-13"
                />
              </div>
            ))}
          </div>

          <div className="pt-5 border-t border-white/8 flex flex-wrap items-center justify-between gap-4 text-[12.5px] text-white/45">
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
                  className="hover:text-white transition-colors"
                >
                  {SITE_CONFIG.icpNumber}
                </a>
              )}
            </div>

            <div className="flex items-center gap-6">
              <Link href="/support/" className="hover:text-white transition-colors">
                {lang === "zh" ? "技术支持" : "Support"}
              </Link>
              <Link href="/privacy/" className="hover:text-white transition-colors">
                {lang === "zh" ? "隐私政策" : "Privacy"}
              </Link>
              <a
                href="https://github.com/CoderZHH/GotPlans"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors"
              >
                GitHub
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
