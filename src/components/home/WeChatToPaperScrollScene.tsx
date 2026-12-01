"use client";

import React, { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { Calendar, Check, Send } from "lucide-react";
import { InkCharacterCanvas } from "@/components/InkCharacterCanvas";
import { useSite } from "@/components/SiteContext";
import { MacBook } from "@/components/devices/MacBook";
import { IPhone } from "@/components/devices/IPhone";
import { IPad } from "@/components/devices/IPad";
import { AppleWatch } from "@/components/devices/AppleWatch";
import {
  AuthenticIPadTimetable,
  AuthenticMacWorkspace,
  AuthenticWatchFocus,
  AuthenticWeChatScreen,
} from "@/components/app-ui/AuthenticScreens";

interface ChapterMeta {
  id: string;
  labelZh: string;
  labelEn: string;
  titleZh: string;
  titleEn: string;
  targetProgress: number;
}

const CHAPTERS: ChapterMeta[] = [
  {
    id: "wechat",
    labelZh: "发微信",
    labelEn: "WeChat",
    titleZh: "不用打开 App，发条微信就行。",
    titleEn: "Skip the app. Just text WeChat.",
    targetProgress: 0.14,
  },
  {
    id: "mac",
    labelZh: "进电脑",
    labelEn: "Mac",
    titleZh: "待办与随手记，自动归位。",
    titleEn: "Tasks & notes land right in place.",
    targetProgress: 0.48,
  },
  {
    id: "ipad",
    labelZh: "改课表",
    labelEn: "iPad",
    titleZh: "临时调课，说一句就改好。",
    titleEn: "One text updates your class room.",
    targetProgress: 0.74,
  },
  {
    id: "sync",
    labelZh: "全端同步",
    labelEn: "All Sync",
    titleZh: "全端自动同步，打开就能接着干。",
    titleEn: "Synced everywhere, ready to go.",
    targetProgress: 0.96,
  },
];

const SAMPLE_MSG_ZH = "明天下午三点交开题报告，顺便记下买咖啡豆";
const SAMPLE_MSG_EN = "Submit proposal tomorrow 3pm, also buy coffee beans";

export function WeChatToPaperScrollScene() {
  const { lang, profile } = useSite();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [shot, setShot] = useState(0);
  const [prog, setProg] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const p = useSpring(scrollYProgress, { stiffness: 150, damping: 28, mass: 0.25 });

  useMotionValueEvent(p, "change", (v) => {
    setProg(v);
    if (v < 0.32) setShot(0);
    else if (v < 0.6) setShot(1);
    else if (v < 0.83) setShot(2);
    else setShot(3);
  });

  const scrollToShot = (targetProgress: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const sectionTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: sectionTop + scrollable * targetProgress,
      behavior: "smooth",
    });
  };

  // =========================================================================
  // FRAME-BY-FRAME DIRECTOR MICRO-STATES DRIVEN BY SCROLL PROGRESS `prog`
  // (Shared across BOTH Desktop 380vh & Mobile 340vh sticky stages!)
  // =========================================================================
  const fullSample = lang === "zh" ? SAMPLE_MSG_ZH : SAMPLE_MSG_EN;

  // Shot 0 (0.00 -> 0.32):
  //   0.00-0.04: empty chat
  //   0.04-0.175: magnified typing loupe zooms out & types char by char
  //   0.175-0.235: sent into WeChat bubble + companion typing "..."
  //   0.235-0.32: companion replies "已记好 ✓"
  const isTypingLoupe = prog >= 0.04 && prog < 0.175;
  const typedRatio = Math.max(0, Math.min(1, (prog - 0.045) / 0.115));
  const typedText = fullSample.slice(0, Math.round(typedRatio * fullSample.length));
  const sentFirst = prog >= 0.175;
  const replyState: "none" | "typing" | "replied" =
    prog < 0.185 ? "none" : prog < 0.235 ? "typing" : "replied";

  // Shot 1 (0.32 -> 0.60): MacBook live item arrival
  const macItemsLanded = prog >= 0.38;

  // Shot 2 (0.60 -> 0.83): iPad live room flip (108 -> 302)
  const scheduleOverridden = prog >= 0.67;

  // =========================================================================
  // DESKTOP CAMERA DOLLY & RACK-FOCUS TRANSFORMS (explicit [0, ..., 1] stops!)
  // =========================================================================
  const phoneX = useTransform(
    p,
    [0, 0.28, 0.38, 0.56, 0.8, 0.89, 1],
    [0, 0, -500, -560, -560, -490, -490]
  );
  const phoneScale = useTransform(
    p,
    [0, 0.28, 0.38, 0.8, 0.89, 1],
    [1.02, 1.02, 0.74, 0.72, 0.8, 0.8]
  );
  const phoneOpacity = useTransform(
    p,
    [0, 0.28, 0.38, 0.54, 0.63, 0.82, 0.89, 1],
    [1, 1, 0.22, 0.18, 0, 0, 1, 1]
  );

  const macX = useTransform(
    p,
    [0, 0.28, 0.38, 0.56, 0.66, 0.8, 0.89, 1],
    [540, 500, 0, 0, -520, -540, -60, -60]
  );
  const macScale = useTransform(
    p,
    [0, 0.28, 0.38, 0.56, 0.66, 0.8, 0.89, 1],
    [0.72, 0.74, 1.0, 1.0, 0.72, 0.72, 0.82, 0.82]
  );
  const macOpacity = useTransform(
    p,
    [0, 0.28, 0.38, 0.56, 0.66, 0.8, 0.89, 1],
    [0.14, 0.16, 1, 1, 0.18, 0.18, 1, 1]
  );

  const ipadX = useTransform(
    p,
    [0, 0.56, 0.66, 0.8, 0.89, 1],
    [580, 520, 0, 0, 390, 390]
  );
  const ipadY = useTransform(
    p,
    [0, 0.56, 0.66, 0.8, 0.89, 1],
    [30, 20, 0, 0, 44, 44]
  );
  const ipadScale = useTransform(
    p,
    [0, 0.56, 0.66, 0.8, 0.89, 1],
    [0.7, 0.74, 1.0, 1.0, 0.74, 0.74]
  );
  const ipadOpacity = useTransform(
    p,
    [0, 0.36, 0.56, 0.66, 0.8, 0.89, 1],
    [0, 0, 0.16, 1, 1, 1, 1]
  );

  const watchX = useTransform(p, [0, 0.8, 0.89, 1], [280, 260, 195, 195]);
  const watchY = useTransform(p, [0, 0.8, 0.89, 1], [140, 120, 108, 108]);
  const watchScale = useTransform(p, [0, 0.8, 0.89, 1], [0.65, 0.7, 0.86, 0.86]);
  const watchOpacity = useTransform(p, [0, 0.8, 0.89, 1], [0, 0, 1, 1]);

  // =========================================================================
  // MOBILE PORTRAIT CAMERA TRANSFORMS (< lg: 375–430px single-focal stage)
  // =========================================================================
  const mPhoneX = useTransform(
    p,
    [0, 0.28, 0.38, 0.78, 0.88, 1],
    [0, 0, -280, -280, 106, 106]
  );
  const mPhoneY = useTransform(p, [0, 0.78, 0.88, 1], [0, 0, 104, 104]);
  const mPhoneScale = useTransform(
    p,
    [0, 0.28, 0.38, 0.78, 0.88, 1],
    [1, 1, 0.76, 0.76, 0.54, 0.54]
  );
  const mPhoneOpacity = useTransform(
    p,
    [0, 0.28, 0.36, 0.8, 0.88, 1],
    [1, 1, 0, 0, 1, 1]
  );

  const mMacX = useTransform(
    p,
    [0, 0.28, 0.37, 0.56, 0.66, 0.78, 0.88, 1],
    [280, 260, 0, 0, -280, -280, 0, 0]
  );
  const mMacY = useTransform(p, [0, 0.56, 0.78, 0.88, 1], [-18, -18, -18, -104, -104]);
  const mMacScale = useTransform(
    p,
    [0, 0.28, 0.37, 0.56, 0.66, 0.78, 0.88, 1],
    [0.82, 0.84, 1, 1, 0.82, 0.82, 0.92, 0.92]
  );
  const mMacOpacity = useTransform(
    p,
    [0, 0.28, 0.37, 0.56, 0.65, 0.8, 0.88, 1],
    [0, 0, 1, 1, 0, 0, 1, 1]
  );

  const mIpadX = useTransform(
    p,
    [0, 0.56, 0.66, 0.8, 0.88, 1],
    [280, 260, 0, 0, -68, -68]
  );
  const mIpadY = useTransform(p, [0, 0.8, 0.88, 1], [6, 6, 98, 98]);
  const mIpadScale = useTransform(
    p,
    [0, 0.56, 0.66, 0.8, 0.88, 1],
    [0.82, 0.84, 1, 1, 0.62, 0.62]
  );
  const mIpadOpacity = useTransform(
    p,
    [0, 0.56, 0.66, 0.8, 0.88, 1],
    [0, 0, 1, 1, 1, 1]
  );

  const mWatchX = useTransform(p, [0, 0.8, 0.88, 1], [80, 60, 14, 14]);
  const mWatchY = useTransform(p, [0, 0.8, 0.88, 1], [190, 170, 134, 134]);
  const mWatchScale = useTransform(p, [0, 0.8, 0.88, 1], [0.7, 0.75, 1, 1]);
  const mWatchOpacity = useTransform(p, [0, 0.8, 0.88, 1], [0, 0, 1, 1]);

  // Continuous fill ratios for the 4 sleek bottom hairline bars
  const seg0 = Math.max(0, Math.min(1, prog / 0.32));
  const seg1 = Math.max(0, Math.min(1, (prog - 0.32) / 0.28));
  const seg2 = Math.max(0, Math.min(1, (prog - 0.6) / 0.23));
  const seg3 = Math.max(0, Math.min(1, (prog - 0.83) / 0.17));
  const segFills = [seg0, seg1, seg2, seg3];

  const activeChapter = CHAPTERS[shot];

  const renderScrubber = (compact = false) => (
    <div className={`${compact ? "max-w-[360px]" : "max-w-[540px]"} w-full mx-auto relative z-30 pb-1`}>
      <div className={`grid grid-cols-4 ${compact ? "gap-2" : "gap-3.5"}`}>
        {CHAPTERS.map((c, idx) => {
          const active = shot === idx;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => scrollToShot(c.targetProgress)}
              className="space-y-1.5 text-left cursor-pointer group"
            >
              <div className="h-[3px] w-full rounded-full bg-[#1C1B19]/12 overflow-hidden">
                <div
                  style={{
                    transform: `scaleX(${segFills[idx]})`,
                    transformOrigin: "0% 50%",
                  }}
                  className="h-full w-full rounded-full bg-[#1C1B19]"
                />
              </div>
              <div
                className={`text-center ${compact ? "text-[11px]" : "text-[11.5px]"} transition-colors ${
                  active
                    ? "text-[#1C1B19] font-semibold"
                    : "text-[#1C1B19]/42 group-hover:text-[#1C1B19]/70 font-normal"
                }`}
              >
                {lang === "zh" ? c.labelZh : c.labelEn}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      id="wechat-sync"
      className="relative bg-[#F6F4EF] border-b border-[#1C1B19]/10 h-[340vh] lg:h-[380vh]"
    >
      {/* ================================================================= */}
      {/* DESKTOP 380VH DIRECTOR'S CAMERA STICKY STAGE                      */}
      {/* ================================================================= */}
      <div className="hidden lg:flex sticky top-0 h-screen overflow-hidden flex-col justify-between py-12 px-8 lg:px-12">
        {/* TOP: Pure Minimal Cinema Headline */}
        <div className="max-w-[1200px] w-full mx-auto text-center relative z-30 pt-2">
          <div className="h-[64px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.h2
                key={activeChapter.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                style={{ fontSize: "clamp(32px, 3.6vw, 52px)", letterSpacing: "-0.04em" }}
                className="font-semibold leading-[1.1] text-[#1C1B19]"
              >
                {lang === "zh" ? activeChapter.titleZh : activeChapter.titleEn}
              </motion.h2>
            </AnimatePresence>
          </div>
        </div>

        {/* CENTER: SINGLE-FOCAL-POINT CINEMA STAGE */}
        <div className="flex-1 relative flex items-center justify-center max-w-[1480px] w-full mx-auto">
          <div
            aria-hidden="true"
            className="absolute w-[680px] h-[440px] rounded-full bg-[#EFE9DD] blur-3xl opacity-80 pointer-events-none"
          />

          {/* ACTOR 1: Photorealistic iPhone 16 Pro */}
          <motion.div
            style={{ x: phoneX, scale: phoneScale, opacity: phoneOpacity }}
            className={`absolute flex items-center justify-center ${
              shot === 0 ? "z-40" : "z-20"
            }`}
          >
            <div className="relative">
              <IPhone scale={0.94}>
                <AuthenticWeChatScreen
                  lang={lang}
                  profile={profile}
                  directorMode
                  draftText={isTypingLoupe ? typedText : ""}
                  sentFirst={sentFirst}
                  replyState={replyState}
                  step={shot >= 2 ? 2 : 0}
                />
              </IPhone>

              <AnimatePresence>
                {isTypingLoupe && (
                  <motion.div
                    initial={{ opacity: 0, y: 42, scale: 0.58 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -90, scale: 0.52 }}
                    transition={{ type: "spring", stiffness: 320, damping: 26 }}
                    className="absolute bottom-[62px] left-1/2 -translate-x-1/2 z-50 w-[440px] rounded-[26px] bg-white border border-[#1C1B19]/12 shadow-[0_32px_70px_-16px_rgba(28,27,25,0.34)] p-4 flex items-center gap-3"
                  >
                    <div className="flex-1 text-[17px] font-medium text-[#1C1B19] leading-snug min-h-[26px]">
                      <span>{typedText}</span>
                      <span className="inline-block w-[2px] h-5 bg-[#07C160] align-middle ml-1 animate-pulse" />
                    </div>
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        typedRatio > 0.82
                          ? "bg-[#07C160] text-white shadow-md"
                          : "bg-[#F0ECE4] text-[#1C1B19]/35"
                      }`}
                    >
                      <Send size={16} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* ACTOR 2: Photorealistic MacBook Pro 14" */}
          <motion.div
            style={{ x: macX, scale: macScale, opacity: macOpacity }}
            className={`absolute flex items-center ${shot === 1 ? "z-40" : "z-20"}`}
          >
            <div className="relative">
              <MacBook scale={1.0}>
                <AuthenticMacWorkspace
                  lang={lang}
                  profile={profile}
                  activeStage={scheduleOverridden ? 2 : 0}
                  showNewTask={macItemsLanded}
                  showNewNote={macItemsLanded}
                  highlightNewTask={shot === 1 && macItemsLanded}
                />
              </MacBook>

              <AnimatePresence>
                {shot === 1 && macItemsLanded && (
                  <motion.div
                    initial={{ opacity: 0, y: 16, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.92 }}
                    transition={{ type: "spring", stiffness: 300, damping: 24 }}
                    className="absolute -right-24 top-1/2 -translate-y-1/2 z-50 paper-sheet rounded-[24px] p-4 w-[206px] space-y-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-11 h-11 rounded-2xl bg-[#F6F4EF] flex items-center justify-center overflow-hidden shrink-0">
                        <InkCharacterCanvas
                          profile={profile}
                          pose={{ kind: "cheering" }}
                          compactBust
                          surfaceFill="#F6F4EF"
                          fps={24}
                          className="w-10 h-10"
                        />
                      </div>
                      <div className="text-[12.5px] font-semibold text-[#1C1B19] leading-tight">
                        {lang === "zh" ? "自动拆成两条" : "Sorted into two"}
                      </div>
                    </div>
                    <div className="space-y-1.5 text-[11.5px]">
                      <div className="px-2.5 py-1.5 rounded-lg bg-[#BF3B36]/10 text-[#BF3B36] font-medium">
                        {lang === "zh" ? "待办 · 15:00 交报告" : "Task · 15:00 Proposal"}
                      </div>
                      <div className="px-2.5 py-1.5 rounded-lg bg-[#3E7A56]/10 text-[#3E7A56] font-medium">
                        {lang === "zh" ? "随手记 · 买咖啡豆" : "Note · Coffee beans"}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* ACTOR 3: Photorealistic iPad Pro 11" M4 */}
          <motion.div
            style={{ x: ipadX, y: ipadY, scale: ipadScale, opacity: ipadOpacity }}
            className={`absolute flex items-center ${
              shot === 2 ? "z-40" : shot === 3 ? "z-30" : "z-10"
            }`}
          >
            <div className="relative">
              <IPad scale={1.12}>
                <AuthenticIPadTimetable
                  lang={lang}
                  profile={profile}
                  highlightOverride={scheduleOverridden}
                />
              </IPad>

              <AnimatePresence>
                {shot === 2 && scheduleOverridden && (
                  <motion.div
                    initial={{ opacity: 0, y: -18, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -14, scale: 0.92 }}
                    transition={{ type: "spring", stiffness: 300, damping: 24 }}
                    className="absolute -top-12 right-6 z-50 paper-sheet rounded-full px-4 py-2 flex items-center gap-2.5 shadow-lg"
                  >
                    <Calendar size={14} className="text-[#C76F2E]" />
                    <span className="text-[12.5px] font-semibold text-[#1C1B19]">
                      {lang === "zh"
                        ? "「周四高数换到 302」→ 仅改第 8 周"
                        : "\"Thu Math → Rm 302\" · Week 8 only"}
                    </span>
                    <span className="w-5 h-5 rounded-full bg-[#C76F2E] text-white flex items-center justify-center">
                      <Check size={11} strokeWidth={3} />
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* ACTOR 4: Apple Watch 45mm */}
          <motion.div
            style={{ x: watchX, y: watchY, scale: watchScale, opacity: watchOpacity }}
            className="absolute z-40"
          >
            <AppleWatch scale={0.78}>
              <AuthenticWatchFocus lang={lang} profile={profile} />
            </AppleWatch>
          </motion.div>
        </div>

        {/* BOTTOM: Minimalist 4-Segment Cinema Hairline Scrubber */}
        {renderScrubber(false)}
      </div>

      {/* ================================================================= */}
      {/* MOBILE 340VH SCROLL-BOUND DIRECTOR'S CAMERA STICKY STAGE (< lg)   */}
      {/* ================================================================= */}
      <div className="flex lg:hidden sticky top-0 h-[100dvh] overflow-hidden flex-col justify-between pt-[72px] pb-6 px-4">
        {/* TOP: Animated Cinema Headline */}
        <div className="w-full max-w-[360px] mx-auto text-center relative z-30">
          <div className="min-h-[62px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.h2
                key={activeChapter.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="text-[23px] sm:text-[32px] font-semibold tracking-[-0.035em] leading-[1.18] text-[#1C1B19] text-balance"
              >
                {lang === "zh" ? activeChapter.titleZh : activeChapter.titleEn}
              </motion.h2>
            </AnimatePresence>
          </div>
        </div>

        {/* CENTER: Mobile Portrait 4-Shot Scroll Stage */}
        <div className="flex-1 relative flex items-center justify-center w-full">
          <div
            aria-hidden="true"
            className="absolute w-[300px] h-[300px] rounded-full bg-[#EFE9DD] blur-3xl opacity-85 pointer-events-none"
          />

          {/* MOBILE ACTOR 1: iPhone 16 Pro + Magnified Typing Loupe */}
          <motion.div
            style={{
              x: mPhoneX,
              y: mPhoneY,
              scale: mPhoneScale,
              opacity: mPhoneOpacity,
            }}
            className={`absolute flex items-center justify-center ${
              shot === 0 ? "z-40" : "z-30"
            }`}
          >
            <div className="relative">
              <IPhone scale={0.78}>
                <AuthenticWeChatScreen
                  lang={lang}
                  profile={profile}
                  directorMode
                  draftText={isTypingLoupe ? typedText : ""}
                  sentFirst={sentFirst}
                  replyState={replyState}
                  step={shot >= 2 ? 2 : 0}
                />
              </IPhone>

              {/* Mobile Magnified Floating Typing Loupe */}
              <AnimatePresence>
                {isTypingLoupe && (
                  <motion.div
                    initial={{ opacity: 0, y: 34, scale: 0.65 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -70, scale: 0.55 }}
                    transition={{ type: "spring", stiffness: 320, damping: 26 }}
                    className="absolute bottom-[46px] left-1/2 -translate-x-1/2 z-50 w-[min(90vw,336px)] rounded-[22px] bg-white border border-[#1C1B19]/12 shadow-[0_24px_60px_-14px_rgba(28,27,25,0.34)] px-3.5 py-3 flex items-center gap-2.5"
                  >
                    <div className="flex-1 text-[14.5px] font-medium text-[#1C1B19] leading-snug min-h-[22px]">
                      <span>{typedText}</span>
                      <span className="inline-block w-[2px] h-4 bg-[#07C160] align-middle ml-1 animate-pulse" />
                    </div>
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        typedRatio > 0.82
                          ? "bg-[#07C160] text-white shadow-sm"
                          : "bg-[#F0ECE4] text-[#1C1B19]/35"
                      }`}
                    >
                      <Send size={13} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* MOBILE ACTOR 2: MacBook Pro 14" + Auto-Sorted Callout */}
          <motion.div
            style={{
              x: mMacX,
              y: mMacY,
              scale: mMacScale,
              opacity: mMacOpacity,
            }}
            className={`absolute flex flex-col items-center ${
              shot === 1 ? "z-40" : "z-20"
            }`}
          >
            <MacBook scale={0.44}>
              <AuthenticMacWorkspace
                lang={lang}
                profile={profile}
                activeStage={scheduleOverridden ? 2 : 0}
                showNewTask={macItemsLanded}
                showNewNote={macItemsLanded}
                highlightNewTask={shot === 1 && macItemsLanded}
              />
            </MacBook>

            <AnimatePresence>
              {shot === 1 && macItemsLanded && (
                <motion.div
                  initial={{ opacity: 0, y: 14, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.94 }}
                  transition={{ type: "spring", stiffness: 300, damping: 24 }}
                  className="mt-4 paper-sheet rounded-[20px] px-3.5 py-3 w-[min(90vw,336px)] flex items-center gap-3 shadow-lg"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#F6F4EF] flex items-center justify-center overflow-hidden shrink-0">
                    <InkCharacterCanvas
                      profile={profile}
                      pose={{ kind: "cheering" }}
                      compactBust
                      surfaceFill="#F6F4EF"
                      fps={24}
                      className="w-9 h-9"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="text-[12px] font-semibold text-[#1C1B19]">
                      {lang === "zh" ? "自动拆成两条" : "Sorted into two"}
                    </div>
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      <span className="px-2 py-0.5 rounded-md bg-[#BF3B36]/10 text-[#BF3B36] font-medium">
                        {lang === "zh" ? "待办 · 15:00 交报告" : "Task · 15:00"}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#3E7A56]/10 text-[#3E7A56] font-medium">
                        {lang === "zh" ? "随手记 · 买咖啡豆" : "Note · Coffee"}
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* MOBILE ACTOR 3: iPad Pro 11" M4 + Schedule Flip Pill */}
          <motion.div
            style={{
              x: mIpadX,
              y: mIpadY,
              scale: mIpadScale,
              opacity: mIpadOpacity,
            }}
            className={`absolute flex flex-col items-center ${
              shot === 2 ? "z-40" : "z-25"
            }`}
          >
            <AnimatePresence>
              {shot === 2 && scheduleOverridden && (
                <motion.div
                  initial={{ opacity: 0, y: -12, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.92 }}
                  transition={{ type: "spring", stiffness: 300, damping: 24 }}
                  className="mb-3.5 paper-sheet rounded-full px-3.5 py-1.5 flex items-center gap-2 shadow-lg"
                >
                  <Calendar size={13} className="text-[#C76F2E] shrink-0" />
                  <span className="text-[12px] font-semibold text-[#1C1B19] whitespace-nowrap">
                    {lang === "zh"
                      ? "「周四高数换到 302」→ 仅改第 8 周"
                      : "\"Thu Math → Rm 302\" · Week 8"}
                  </span>
                  <span className="w-4.5 h-4.5 rounded-full bg-[#C76F2E] text-white flex items-center justify-center shrink-0">
                    <Check size={10} strokeWidth={3} />
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <IPad scale={0.68}>
              <AuthenticIPadTimetable
                lang={lang}
                profile={profile}
                highlightOverride={scheduleOverridden}
              />
            </IPad>
          </motion.div>

          {/* MOBILE ACTOR 4: Apple Watch 45mm (Joins Shot 3 Pull-Back Finale) */}
          <motion.div
            style={{
              x: mWatchX,
              y: mWatchY,
              scale: mWatchScale,
              opacity: mWatchOpacity,
            }}
            className="absolute z-40"
          >
            <AppleWatch scale={0.44}>
              <AuthenticWatchFocus lang={lang} profile={profile} />
            </AppleWatch>
          </motion.div>
        </div>

        {/* BOTTOM: Interactive 4-Segment Cinema Scrubber */}
        {renderScrubber(true)}
      </div>
    </section>
  );
}
