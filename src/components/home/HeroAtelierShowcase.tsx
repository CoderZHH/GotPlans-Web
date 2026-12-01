"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { Check, Laptop, Mic, Smartphone, Tablet, Watch } from "lucide-react";
import { InkCharacterCanvas } from "@/components/InkCharacterCanvas";
import { Magnetic } from "@/components/fx/Magnetic";
import { useSite } from "@/components/SiteContext";
import { MacBook } from "@/components/devices/MacBook";
import { IPhone } from "@/components/devices/IPhone";
import { IPad } from "@/components/devices/IPad";
import { AppleWatch } from "@/components/devices/AppleWatch";
import {
  AuthenticIPadTimetable,
  AuthenticIPhoneToday,
  AuthenticMacWorkspace,
  AuthenticWatchFocus,
} from "@/components/app-ui/AuthenticScreens";
import { characterFromSeed, InkCharacterProfile } from "@/lib/ink-character/types";
import { SITE_CONFIG } from "@/lib/site-config";

export function HeroAtelierShowcase() {
  const { lang, profile } = useSite();
  const heroRef = useRef<HTMLElement | null>(null);
  const [sec, setSec] = useState(24 * 60 + 18);

  const sideBuddies = useMemo<InkCharacterProfile[]>(
    () => [
      {
        ...characterFromSeed("hero-listener"),
        speciesID: "inkCat",
        headwearID: "headphones",
        outfitID: "hoodie",
      },
      {
        ...characterFromSeed("hero-artist"),
        speciesID: "beretArtist",
        headwearID: "roundGlasses",
        outfitID: "stripedTee",
      },
      {
        ...characterFromSeed("hero-bunny"),
        speciesID: "floppyBunny",
        headwearID: "sproutClip",
        outfitID: "cardigan",
      },
    ],
    []
  );

  useEffect(() => {
    const id = setInterval(() => {
      setSec((s) => (s > 0 ? s - 1 : 25 * 60));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const clock = `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(
    sec % 60
  ).padStart(2, "0")}`;

  // Pure 2D scroll-driven elevation (zero 3D rotateX blur on screen text!)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  const stageY = useTransform(smoothScroll, [0, 0.5, 1], [0, -24, -48]);
  const wingScrollY = useTransform(smoothScroll, [0, 0.6, 1], [8, -18, -36]);

  // Crisp 2D focal-depth mouse parallax (zero subpixel text distortion!)
  const rawMX = useMotionValue(0);
  const rawMY = useMotionValue(0);
  const mx = useSpring(rawMX, { stiffness: 110, damping: 26 });
  const my = useSpring(rawMY, { stiffness: 110, damping: 26 });

  const macX = useTransform(mx, [-0.5, 0.5], [-8, 8]);
  const leftWingX = useTransform(mx, [-0.5, 0.5], [-18, 18]);
  const rightWingX = useTransform(mx, [-0.5, 0.5], [-20, 20]);
  const cardX = useTransform(mx, [-0.5, 0.5], [-26, 26]);
  const cardY = useTransform(my, [-0.5, 0.5], [-14, 14]);

  return (
    <section
      ref={heroRef}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        rawMX.set((e.clientX - r.left) / r.width - 0.5);
        rawMY.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        rawMX.set(0);
        rawMY.set(0);
      }}
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#F6F4EF] pt-20 sm:pt-28 pb-8 sm:pb-14 flex flex-col justify-center lg:justify-between gap-4 lg:gap-0"
    >
      {/* Subtle Architectural Sunlight + Fine Drafting Hairlines */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 68% 54% at 50% 58%, rgba(199,111,46,0.065) 0%, rgba(62,122,86,0.04) 42%, transparent 76%), linear-gradient(to right, rgba(28,27,25,0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(28,27,25,0.032) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 48px 48px, 48px 48px",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 78% 72% at 50% 50%, transparent 45%, #F6F4EF 95%)",
        }}
      />

      {/* =================================================================== */}
      {/* FLOATING PERIPHERAL 3D SPATIAL CARDS (Anchored to 1580px Stage)     */}
      {/* =================================================================== */}
      <div className="pointer-events-none absolute inset-x-0 top-24 bottom-12 max-w-[1580px] mx-auto z-20">
        {/* Top-Left: WeChat Voice Capture Card */}
        <motion.div
          style={{ x: cardX, y: cardY }}
          className="hidden xl:flex flex-col gap-2.5 absolute left-6 2xl:left-8 top-[4%] w-[236px] paper-sheet rounded-[24px] p-3.5 -rotate-3 select-none"
        >
          <div className="px-3 py-2 rounded-[13px] bg-[#95EC69] text-[#191919] text-[12px] font-semibold flex items-center gap-1.5">
            <Mic size={13} />
            <span>{lang === "zh" ? "6\" 周五交开题报告" : "6\" Proposal Friday"}</span>
          </div>
          <div className="flex items-center justify-between px-1 pt-0.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#F6F4EF] border border-[#1C1B19]/8 flex items-center justify-center overflow-hidden">
                <InkCharacterCanvas
                  profile={sideBuddies[0]}
                  pose={{ kind: "waving" }}
                  compactBust
                  surfaceFill="#F6F4EF"
                  fps={24}
                  className="w-6 h-6"
                />
              </div>
              <span className="text-[11.5px] font-medium text-[#1C1B19]/78">
                {lang === "zh" ? "已同步今日待办" : "Synced to Today"}
              </span>
            </div>
            <span className="w-4.5 h-4.5 rounded-full bg-[#3E7A56] text-white flex items-center justify-center">
              <Check size={10} strokeWidth={3} />
            </span>
          </div>
        </motion.div>

        {/* Mid-Left: Living Companion Trio */}
        <motion.div
          style={{ x: leftWingX, y: cardY }}
          className="hidden 2xl:flex items-center gap-2 absolute left-16 top-[29%] paper-sheet rounded-full px-3 py-2 rotate-2 select-none"
        >
          {[profile, sideBuddies[1], sideBuddies[2]].map((p, idx) => (
            <div
              key={idx}
              className="w-11 h-11 rounded-full bg-[#F6F4EF] border border-[#1C1B19]/8 flex items-center justify-center overflow-hidden"
            >
              <InkCharacterCanvas
                profile={p}
                pose={idx === 1 ? { kind: "sipping" } : { kind: "idle" }}
                compactBust
                gaze="local"
                surfaceFill="#F6F4EF"
                fps={24}
                className="w-10 h-10"
              />
            </div>
          ))}
        </motion.div>

        {/* Top-Right: Miniature 3:4 Holographic Black Card */}
        <motion.div
          style={{ x: rightWingX, y: cardY }}
          className="hidden xl:flex flex-col justify-between absolute right-6 2xl:right-8 top-[3%] w-[156px] h-[208px] rounded-[22px] obsidian-card-surface p-3.5 text-white rotate-4 select-none overflow-hidden"
        >
          <div
            aria-hidden="true"
            style={{
              background:
                "linear-gradient(125deg, transparent 18%, rgba(126,232,214,0.45) 38%, rgba(182,152,255,0.52) 50%, rgba(245,208,138,0.48) 62%, transparent 82%)",
            }}
            className="absolute -inset-1/4 pointer-events-none mix-blend-color-dodge opacity-55"
          />
          <div className="relative z-10 flex items-center justify-between">
            <span className="w-1.5 h-1.5 rounded-full bg-[#BF3B36]" />
            <span className="text-[9.5px] font-medium text-[#E5C98B]">¥6 · 买断</span>
          </div>
          <div className="relative z-10 my-auto flex justify-center">
            <div className="w-20 h-20 rounded-full bg-[#111114] border border-white/10 flex items-center justify-center">
              <InkCharacterCanvas
                profile={profile}
                pose={{ kind: "cheering" }}
                compactBust
                dark
                surfaceFill="#111114"
                fps={24}
                className="w-16 h-16"
              />
            </div>
          </div>
          <div className="relative z-10 pt-2 border-t border-white/12 flex items-center justify-between text-[11px] font-semibold tabular-nums">
            <span>NO. 0001</span>
            <span className="text-[9px] text-white/50">FOREVER</span>
          </div>
        </motion.div>

        {/* Mid-Right: Dynamic Island Live Focus Pill */}
        <motion.div
          style={{ x: cardX, y: cardY }}
          className="hidden 2xl:flex items-center gap-3 absolute right-14 top-[31%] rounded-full bg-[#09090B] text-white px-4 py-2 shadow-xl border border-white/12 -rotate-2 select-none"
        >
          <InkCharacterCanvas
            profile={profile}
            pose={{ kind: "writing", cadence: 1 }}
            compactBust
            dark
            surfaceFill="#09090B"
            fps={24}
            className="w-6.5 h-6.5"
          />
          <span className="text-[12px] text-white/80 font-medium">
            {lang === "zh" ? "专注倒计时" : "Focus Timer"}
          </span>
          <span className="text-[13px] font-semibold tabular-nums text-[#E5C98B]">
            {clock}
          </span>
        </motion.div>
      </div>

      {/* =================================================================== */}
      {/* UPPER EDITORIAL LOCKUP: MODERN COPY + DIRECT DOWNLOADS + 4 DEVICES  */}
      {/* =================================================================== */}
      <div className="relative z-20 max-w-4xl mx-auto px-5 text-center">
        <h1
          style={{
            fontSize: "clamp(36px, 5vw, 78px)",
            letterSpacing: "-0.042em",
          }}
          className="font-semibold leading-[1.08] text-[#1C1B19] text-balance"
        >
          {lang === "zh" ? (
            <>
              <span className="whitespace-nowrap">发个微信，</span>
              <span className="whitespace-nowrap">
                事情全记好<span className="text-[#BF3B36]">。</span>
              </span>
            </>
          ) : (
            <>
              Text WeChat.
              <br />
              Everything sorted<span className="text-[#BF3B36]">.</span>
            </>
          )}
        </h1>

        <p
          style={{ fontSize: "clamp(15px, 1.35vw, 21px)" }}
          className="mt-3 text-[#1C1B19]/62 font-normal tracking-tight max-w-[350px] sm:max-w-none mx-auto"
        >
          {lang === "zh" ? (
            <>
              <span className="whitespace-nowrap">语音、课表截图、文件直接发，</span>
              <span className="whitespace-nowrap">帮你管好全端工作台。</span>
            </>
          ) : (
            "Send voice notes, schedules, or files—your companion keeps every Apple device organized."
          )}
        </p>

        {/* Direct TestFlight Beta Actions Right in Hero */}
        <div className="mt-5 sm:mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <Magnetic>
            <a
              href={SITE_CONFIG.testflightMacUrl}
              target="_blank"
              rel="noreferrer"
              className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-full bg-[#1C1B19] text-[#F6F4EF] text-[13.5px] sm:text-[14.5px] font-medium hover:opacity-90 transition-opacity inline-flex items-center gap-2 shadow-[0_12px_28px_-10px_rgba(28,27,25,0.42)]"
            >
              <Laptop size={15} />
              <span>{lang === "zh" ? "下载 macOS 版" : "Mac Beta"}</span>
              <span className="px-1.5 py-0.5 rounded-full bg-white/16 text-[#F6F4EF]/90 text-[10.5px] font-medium leading-none">
                {lang === "zh" ? "内测" : "Beta"}
              </span>
            </a>
          </Magnetic>
          <Magnetic>
            <a
              href={SITE_CONFIG.testflightIosUrl}
              target="_blank"
              rel="noreferrer"
              className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-full bg-white border border-[#1C1B19]/14 text-[#1C1B19] text-[13.5px] sm:text-[14.5px] font-medium hover:border-[#1C1B19]/35 transition-colors inline-flex items-center gap-2 shadow-2xs"
            >
              <Smartphone size={15} />
              <span>{lang === "zh" ? "获取 iPhone 版" : "iPhone Beta"}</span>
              <span className="px-1.5 py-0.5 rounded-full bg-[#1C1B19]/8 text-[#1C1B19]/75 text-[10.5px] font-medium leading-none">
                {lang === "zh" ? "内测" : "Beta"}
              </span>
            </a>
          </Magnetic>
        </div>

        {/* Clean 4-Platform Ecosystem Dock (Mac · iPhone · iPad · Watch) */}
        <div className="mt-4 sm:mt-5 inline-flex items-center gap-4 sm:gap-6 px-4 sm:px-5 py-1.5 sm:py-2 rounded-full bg-white/70 border border-[#1C1B19]/8 text-[12px] sm:text-[12.5px] font-medium text-[#1C1B19]/68">
          <span className="inline-flex items-center gap-1.5 text-[#1C1B19]">
            <Laptop size={14} strokeWidth={1.8} />
            <span>Mac</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#1C1B19]">
            <Smartphone size={14} strokeWidth={1.8} />
            <span>iPhone</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Tablet size={14} strokeWidth={1.8} />
            <span>iPad</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Watch size={14} strokeWidth={1.8} />
            <span>Watch</span>
          </span>
        </div>
      </div>

      {/* =================================================================== */}
      {/* RAZOR-SHARP 4-DEVICE APPLE FAMILY STAGE (Larger iPad, Zero Blur!)   */}
      {/* =================================================================== */}
      <div className="relative z-20 max-w-[1720px] w-full mx-auto px-4 sm:px-8 lg:px-10 mt-8 sm:mt-10 2xl:mt-12">
        <motion.div
          style={{ y: stageY }}
          className="hidden lg:flex items-end justify-center relative pt-12"
        >
          {/* 1. LEFT WING: Enlarged Razor-Sharp iPad Pro 11" M4 + Apple Watch 45mm */}
          <motion.div
            style={{ x: leftWingX, y: wingScrollY }}
            className="relative z-20 -mr-20 2xl:-mr-24 mb-0 flex items-end"
          >
            <div className="block 2xl:hidden">
              <IPad scale={0.74} priority>
                <AuthenticIPadTimetable lang={lang} profile={profile} />
              </IPad>
            </div>
            <div className="hidden 2xl:block">
              <IPad scale={0.86} priority>
                <AuthenticIPadTimetable lang={lang} profile={profile} />
              </IPad>
            </div>

            <div className="-ml-16 -mb-3 relative z-30 block 2xl:hidden">
              <AppleWatch scale={0.6} priority>
                <AuthenticWatchFocus
                  lang={lang}
                  profile={profile}
                  clock={clock}
                  progress={sec / (25 * 60)}
                />
              </AppleWatch>
            </div>
            <div className="-ml-18 -mb-3 relative z-30 hidden 2xl:block">
              <AppleWatch scale={0.7} priority>
                <AuthenticWatchFocus
                  lang={lang}
                  profile={profile}
                  clock={clock}
                  progress={sec / (25 * 60)}
                />
              </AppleWatch>
            </div>
          </motion.div>

          {/* 2. CENTER HERO: MacBook Pro 14" Space Black + Peeking Companion */}
          <motion.div style={{ x: macX }} className="relative z-10">
            <div className="absolute -top-[70px] 2xl:-top-[82px] left-1/2 -translate-x-1/2 z-30 flex flex-col items-center pointer-events-none">
              <InkCharacterCanvas
                profile={profile}
                pose={{ kind: "peeking", progress: 1 }}
                gaze="local"
                leanToPointer
                reactive
                surfaceFill="#FFFFFF"
                fps={60}
                className="w-[84px] h-[84px] 2xl:w-[98px] 2xl:h-[98px] pointer-events-auto cursor-pointer"
              />
            </div>

            <div className="block 2xl:hidden">
              <MacBook scale={0.9} priority>
                <AuthenticMacWorkspace lang={lang} profile={profile} clock={clock} />
              </MacBook>
            </div>
            <div className="hidden 2xl:block">
              <MacBook scale={1.06} priority>
                <AuthenticMacWorkspace lang={lang} profile={profile} clock={clock} />
              </MacBook>
            </div>
          </motion.div>

          {/* 3. RIGHT WING: Razor-Sharp iPhone 16 Pro Titanium */}
          <motion.div
            style={{ x: rightWingX, y: wingScrollY }}
            className="relative z-30 -ml-14 2xl:-ml-18 -mb-1"
          >
            <div className="block 2xl:hidden">
              <IPhone scale={0.78} priority>
                <AuthenticIPhoneToday lang={lang} profile={profile} clock={clock} />
              </IPhone>
            </div>
            <div className="hidden 2xl:block">
              <IPhone scale={0.9} priority>
                <AuthenticIPhoneToday lang={lang} profile={profile} clock={clock} />
              </IPhone>
            </div>
          </motion.div>
        </motion.div>

        {/* MOBILE & TABLET UNIFIED FAMILY STAGE (< lg — Fits cleanly above the fold!) */}
        <div className="flex lg:hidden items-end justify-center pt-10 pb-2">
          <div className="relative w-[358px] sm:w-[500px] flex items-end justify-center">
            {/* Center-Back: MacBook Pro 14" + Peeking Buddy */}
            <div className="relative z-10">
              <div className="absolute -top-[46px] sm:-top-[58px] left-1/2 -translate-x-1/2 z-30 pointer-events-none">
                <InkCharacterCanvas
                  profile={profile}
                  pose={{ kind: "peeking", progress: 1 }}
                  surfaceFill="#FFFFFF"
                  fps={30}
                  className="w-[56px] h-[56px] sm:w-[70px] sm:h-[70px]"
                />
              </div>
              <div className="block sm:hidden">
                <MacBook scale={0.4} priority>
                  <AuthenticMacWorkspace lang={lang} profile={profile} clock={clock} />
                </MacBook>
              </div>
              <div className="hidden sm:block">
                <MacBook scale={0.56} priority>
                  <AuthenticMacWorkspace lang={lang} profile={profile} clock={clock} />
                </MacBook>
              </div>
            </div>

            {/* Bottom-Left Overlap: Apple Watch 45mm */}
            <div className="absolute left-0 sm:left-2 -bottom-2 z-30">
              <div className="block sm:hidden">
                <AppleWatch scale={0.35} priority>
                  <AuthenticWatchFocus
                    lang={lang}
                    profile={profile}
                    clock={clock}
                    progress={sec / (25 * 60)}
                  />
                </AppleWatch>
              </div>
              <div className="hidden sm:block">
                <AppleWatch scale={0.46} priority>
                  <AuthenticWatchFocus
                    lang={lang}
                    profile={profile}
                    clock={clock}
                    progress={sec / (25 * 60)}
                  />
                </AppleWatch>
              </div>
            </div>

            {/* Bottom-Right Overlap: iPhone 16 Pro */}
            <div className="absolute right-0 sm:right-2 -bottom-2 z-30">
              <div className="block sm:hidden">
                <IPhone scale={0.39} priority>
                  <AuthenticIPhoneToday lang={lang} profile={profile} clock={clock} />
                </IPhone>
              </div>
              <div className="hidden sm:block">
                <IPhone scale={0.52} priority>
                  <AuthenticIPhoneToday lang={lang} profile={profile} clock={clock} />
                </IPhone>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
