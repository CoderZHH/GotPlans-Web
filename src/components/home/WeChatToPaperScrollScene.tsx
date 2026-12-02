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
import { Calendar, Check, Image as ImageIcon, Send } from "lucide-react";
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
  BlackboardPhotoCard,
} from "@/components/app-ui/AuthenticScreens";

interface ChapterMeta {
  id: string;
  labelZh: string;
  labelEn: string;
  titleZhParts: [string, string];
  subZh: string;
  titleEn: string;
  subEn: string;
  targetProgress: number;
}

const CHAPTERS: ChapterMeta[] = [
  {
    id: "wechat",
    labelZh: "发微信",
    labelEn: "WeChat",
    titleZhParts: ["不用打开 App，", "发条微信就行。"],
    subZh: "语音或打字发给有事么，当场拆成待办与随手记。",
    titleEn: "Skip the app. Just text WeChat.",
    subEn: "Send a message or voice note—sorted into tasks and notes instantly.",
    targetProgress: 0.11,
  },
  {
    id: "blackboard",
    labelZh: "拍黑板",
    labelEn: "Board",
    titleZhParts: ["拍张黑板照发微信，", "不再相册吃灰。"],
    subZh: "自动识图整理板书重点，拆出作业待办，原图随附。",
    titleEn: "Snap the board. Never lose it in Photos.",
    subEn: "OCR extracts homework into tasks and saves key notes with the original photo.",
    targetProgress: 0.39,
  },
  {
    id: "mac",
    labelZh: "进电脑",
    labelEn: "Mac",
    titleZhParts: ["待办与随手记，", "自动归位。"],
    subZh: "消息、作业与板书原图，立刻落在 Mac 工作台。",
    titleEn: "Tasks & notes land right in place.",
    subEn: "Messages, homework, and board photos arrive on your Mac automatically.",
    targetProgress: 0.62,
  },
  {
    id: "ipad",
    labelZh: "改课表",
    labelEn: "iPad",
    titleZhParts: ["临时调课，", "说一句就改好。"],
    subZh: "只改本周教室，不影响整学期课表。",
    titleEn: "One text updates your class room.",
    subEn: "Adjusts this week only without breaking the rest of the term.",
    targetProgress: 0.81,
  },
  {
    id: "sync",
    labelZh: "全端同步",
    labelEn: "All Sync",
    titleZhParts: ["全端自动同步，", "打开就能接着干。"],
    subZh: "iPhone、Mac、iPad 与 Watch 随时接力。",
    titleEn: "Synced everywhere, ready to go.",
    subEn: "Seamless handoff across iPhone, Mac, iPad, and Watch.",
    targetProgress: 0.97,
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
    if (v < 0.24) setShot(0);
    else if (v < 0.50) setShot(1);
    else if (v < 0.72) setShot(2);
    else if (v < 0.87) setShot(3);
    else setShot(4);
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
  // (Shared across BOTH Desktop 460vh & Mobile 410vh sticky stages!)
  // =========================================================================
  const fullSample = lang === "zh" ? SAMPLE_MSG_ZH : SAMPLE_MSG_EN;

  // Shot 0 (0.00 -> 0.24): Text to WeChat
  const isTypingLoupe = prog >= 0.03 && prog < 0.135;
  const typedRatio = Math.max(0, Math.min(1, (prog - 0.035) / 0.088));
  const typedText = fullSample.slice(0, Math.round(typedRatio * fullSample.length));
  const sentFirst = prog >= 0.135;
  const replyState: "none" | "typing" | "replied" =
    prog < 0.145 ? "none" : prog < 0.185 ? "typing" : "replied";

  // Shot 1 (0.24 -> 0.50): Classroom Blackboard Photo -> OCR Task & Note (with original photo)
  const sentBoardPhoto = prog >= 0.245;
  const isBoardScanning = prog >= 0.25 && prog < 0.365;
  const boardExtracted = prog >= 0.365;
  const boardReplyState: "none" | "typing" | "replied" =
    prog < 0.265 ? "none" : prog < 0.365 ? "typing" : "replied";

  // Shot 2 (0.50 -> 0.72): MacBook live arrival (text + blackboard homework + board photo note)
  const macItemsLanded = prog >= 0.55;

  // Shot 3 (0.72 -> 0.87): iPad live room flip (108 -> 302)
  const scheduleOverridden = prog >= 0.77;

  // =========================================================================
  // DESKTOP CAMERA DOLLY & RACK-FOCUS TRANSFORMS (explicit [0, ..., 1] stops!)
  // =========================================================================
  const phoneX = useTransform(
    p,
    [0, 0.21, 0.28, 0.47, 0.55, 0.70, 0.85, 0.92, 1],
    [0, 0, -195, -195, -520, -560, -560, -490, -490]
  );
  const phoneScale = useTransform(
    p,
    [0, 0.21, 0.28, 0.47, 0.55, 0.85, 0.92, 1],
    [1.02, 1.02, 0.94, 0.94, 0.74, 0.72, 0.80, 0.80]
  );
  const phoneOpacity = useTransform(
    p,
    [0, 0.47, 0.55, 0.68, 0.74, 0.86, 0.92, 1],
    [1, 1, 0.20, 0.16, 0, 0, 1, 1]
  );

  const macX = useTransform(
    p,
    [0, 0.21, 0.28, 0.47, 0.55, 0.69, 0.76, 0.85, 0.92, 1],
    [540, 520, 620, 620, 0, 0, -520, -540, -60, -60]
  );
  const macScale = useTransform(
    p,
    [0, 0.47, 0.55, 0.69, 0.76, 0.85, 0.92, 1],
    [0.72, 0.74, 1.0, 1.0, 0.72, 0.72, 0.82, 0.82]
  );
  const macOpacity = useTransform(
    p,
    [0, 0.21, 0.27, 0.47, 0.55, 0.69, 0.76, 0.85, 0.92, 1],
    [0.14, 0.14, 0, 0, 1, 1, 0.18, 0.18, 1, 1]
  );

  const ipadX = useTransform(
    p,
    [0, 0.69, 0.76, 0.85, 0.92, 1],
    [580, 520, 0, 0, 390, 390]
  );
  const ipadY = useTransform(
    p,
    [0, 0.69, 0.76, 0.85, 0.92, 1],
    [30, 20, 0, 0, 44, 44]
  );
  const ipadScale = useTransform(
    p,
    [0, 0.69, 0.76, 0.85, 0.92, 1],
    [0.7, 0.74, 1.0, 1.0, 0.74, 0.74]
  );
  const ipadOpacity = useTransform(
    p,
    [0, 0.54, 0.69, 0.76, 0.85, 0.92, 1],
    [0, 0, 0.16, 1, 1, 1, 1]
  );

  const watchX = useTransform(p, [0, 0.85, 0.92, 1], [280, 260, 195, 195]);
  const watchY = useTransform(p, [0, 0.85, 0.92, 1], [140, 120, 108, 108]);
  const watchScale = useTransform(p, [0, 0.85, 0.92, 1], [0.65, 0.7, 0.86, 0.86]);
  const watchOpacity = useTransform(p, [0, 0.85, 0.92, 1], [0, 0, 1, 1]);

  // =========================================================================
  // MOBILE PORTRAIT CAMERA TRANSFORMS (< lg: 375–430px single-focal stage)
  // =========================================================================
  const mPhoneX = useTransform(
    p,
    [0, 0.47, 0.55, 0.84, 0.91, 1],
    [0, 0, -280, -280, 102, 102]
  );
  const mPhoneY = useTransform(p, [0, 0.84, 0.91, 1], [0, 0, 88, 88]);
  const mPhoneScale = useTransform(
    p,
    [0, 0.47, 0.55, 0.84, 0.91, 1],
    [1, 1, 0.76, 0.76, 0.52, 0.52]
  );
  const mPhoneOpacity = useTransform(
    p,
    [0, 0.47, 0.54, 0.85, 0.91, 1],
    [1, 1, 0, 0, 1, 1]
  );

  const mMacX = useTransform(
    p,
    [0, 0.47, 0.54, 0.69, 0.76, 0.84, 0.91, 1],
    [280, 260, 0, 0, -280, -280, 0, 0]
  );
  const mMacY = useTransform(p, [0, 0.69, 0.84, 0.91, 1], [-18, -18, -18, -78, -78]);
  const mMacScale = useTransform(
    p,
    [0, 0.47, 0.54, 0.69, 0.76, 0.84, 0.91, 1],
    [0.82, 0.84, 1, 1, 0.82, 0.82, 0.86, 0.86]
  );
  const mMacOpacity = useTransform(
    p,
    [0, 0.47, 0.54, 0.69, 0.75, 0.85, 0.91, 1],
    [0, 0, 1, 1, 0, 0, 1, 1]
  );

  const mIpadX = useTransform(
    p,
    [0, 0.69, 0.76, 0.85, 0.91, 1],
    [280, 260, 0, 0, -66, -66]
  );
  const mIpadY = useTransform(p, [0, 0.85, 0.91, 1], [6, 6, 86, 86]);
  const mIpadScale = useTransform(
    p,
    [0, 0.69, 0.76, 0.85, 0.91, 1],
    [0.82, 0.84, 1, 1, 0.6, 0.6]
  );
  const mIpadOpacity = useTransform(
    p,
    [0, 0.69, 0.76, 0.85, 0.91, 1],
    [0, 0, 1, 1, 1, 1]
  );

  const mWatchX = useTransform(p, [0, 0.85, 0.91, 1], [80, 60, 12, 12]);
  const mWatchY = useTransform(p, [0, 0.85, 0.91, 1], [190, 170, 118, 118]);
  const mWatchScale = useTransform(p, [0, 0.85, 0.91, 1], [0.7, 0.75, 1, 1]);
  const mWatchOpacity = useTransform(p, [0, 0.85, 0.91, 1], [0, 0, 1, 1]);

  // Continuous fill ratios for the 5 sleek bottom hairline bars
  const seg0 = Math.max(0, Math.min(1, prog / 0.24));
  const seg1 = Math.max(0, Math.min(1, (prog - 0.24) / 0.26));
  const seg2 = Math.max(0, Math.min(1, (prog - 0.50) / 0.22));
  const seg3 = Math.max(0, Math.min(1, (prog - 0.72) / 0.15));
  const seg4 = Math.max(0, Math.min(1, (prog - 0.87) / 0.13));
  const segFills = [seg0, seg1, seg2, seg3, seg4];

  const activeChapter = CHAPTERS[shot];

  const renderScrubber = (compact = false) => (
    <div
      className={`${
        compact ? "max-w-[380px]" : "max-w-[640px]"
      } w-full mx-auto relative z-30 pb-1`}
    >
      <div className={`grid grid-cols-5 ${compact ? "gap-1.5" : "gap-3"}`}>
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
                className={`text-center ${
                  compact ? "text-[10.5px]" : "text-[11.5px]"
                } transition-colors whitespace-nowrap ${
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
      className="relative bg-[#F6F4EF] border-b border-[#1C1B19]/10 h-[410vh] lg:h-[460vh]"
    >
      {/* ================================================================= */}
      {/* DESKTOP 460VH DIRECTOR'S CAMERA STICKY STAGE                      */}
      {/* ================================================================= */}
      <div className="hidden lg:flex sticky top-0 h-screen overflow-hidden flex-col justify-between py-10 px-8 lg:px-12">
        {/* TOP: Minimal Cinema Headline + 1-Line Subtitle */}
        <div className="max-w-[1200px] w-full mx-auto text-center relative z-30 pt-2">
          <div className="min-h-[86px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeChapter.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-1.5"
              >
                <h2
                  style={{ fontSize: "clamp(32px, 3.4vw, 50px)", letterSpacing: "-0.04em" }}
                  className="font-semibold leading-[1.1] text-[#1C1B19]"
                >
                  {lang === "zh" ? (
                    <>
                      <span className="whitespace-nowrap">{activeChapter.titleZhParts[0]}</span>
                      <span className="whitespace-nowrap">{activeChapter.titleZhParts[1]}</span>
                    </>
                  ) : (
                    activeChapter.titleEn
                  )}
                </h2>
                <p className="text-[15px] text-[#1C1B19]/56 leading-snug">
                  {lang === "zh" ? activeChapter.subZh : activeChapter.subEn}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* CENTER: SINGLE-FOCAL-POINT CINEMA STAGE */}
        <div className="flex-1 relative flex items-center justify-center max-w-[1480px] w-full mx-auto">
          <div
            aria-hidden="true"
            className="absolute w-[680px] h-[440px] rounded-full bg-[#EFE9DD] blur-3xl opacity-80 pointer-events-none"
          />

          {/* ACTOR 1: Photorealistic iPhone 16 Pro (Shot 0 Text + Shot 1 Blackboard Photo) */}
          <motion.div
            style={{ x: phoneX, scale: phoneScale, opacity: phoneOpacity }}
            className={`absolute flex items-center justify-center ${
              shot <= 1 ? "z-40" : "z-20"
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
                  sentBoardPhoto={sentBoardPhoto}
                  boardReplyState={boardReplyState}
                  step={shot >= 3 ? 2 : 0}
                />
              </IPhone>

              {/* Shot 0 Magnified Floating Typing Loupe */}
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

          {/* SHOT 1 CO-STAR (Desktop): Blackboard Photo OCR -> Task + Note (with Original Photo) */}
          <AnimatePresence>
            {shot === 1 && (
              <motion.div
                initial={{ opacity: 0, x: 260, scale: 0.94 }}
                animate={{ opacity: 1, x: 195, scale: 1 }}
                exit={{ opacity: 0, x: 120, scale: 0.94 }}
                transition={{ type: "spring", stiffness: 260, damping: 26 }}
                className="absolute z-40 w-[396px] space-y-3"
              >
                <BlackboardPhotoCard
                  lang={lang}
                  variant="preview"
                  scanning={isBoardScanning}
                  highlighted={boardExtracted}
                  className="-rotate-[0.7deg]"
                />

                {/* Extracted Paper Result Card */}
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  className="paper-sheet rounded-[24px] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-11 h-11 rounded-2xl bg-[#F6F4EF] flex items-center justify-center overflow-hidden shrink-0">
                        <InkCharacterCanvas
                          profile={profile}
                          pose={boardExtracted ? { kind: "cheering" } : { kind: "thinking" }}
                          compactBust
                          surfaceFill="#F6F4EF"
                          fps={24}
                          className="w-10 h-10"
                        />
                      </div>
                      <div className="text-[13.5px] font-semibold text-[#1C1B19] leading-tight">
                        {boardExtracted
                          ? lang === "zh"
                            ? "识图整理好，原图随附不吃灰"
                            : "Extracted with original photo"
                          : lang === "zh"
                            ? "正在识别黑板重点与作业…"
                            : "Reading board notes & homework…"}
                      </div>
                    </div>
                  </div>

                  {boardExtracted && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22 }}
                      className="space-y-2 text-[12px]"
                    >
                      <div className="px-3 py-2 rounded-xl bg-[#BF3B36]/10 text-[#BF3B36] font-medium flex items-center justify-between gap-2">
                        <span className="truncate">
                          {lang === "zh"
                            ? "待办 · 高数作业 P112 #3, #5"
                            : "Task · Math HW P112 #3, #5"}
                        </span>
                        <span className="text-[11px] font-semibold shrink-0">
                          {lang === "zh" ? "周五前" : "Due Fri"}
                        </span>
                      </div>

                      <div className="px-3 py-2 rounded-xl bg-[#3E7A56]/10 text-[#3E7A56] font-medium flex items-center justify-between gap-2.5">
                        <div className="min-w-0">
                          <div className="truncate">
                            {lang === "zh"
                              ? "随手记 · Ch.4 特征值证明重点"
                              : "Note · Ch.4 Eigenvalue Proof"}
                          </div>
                          <div className="text-[10.5px] text-[#3E7A56]/75 mt-0.5 flex items-center gap-1">
                            <ImageIcon size={10} />
                            <span>{lang === "zh" ? "附黑板原图，随时翻看" : "Original photo attached"}</span>
                          </div>
                        </div>
                        <BlackboardPhotoCard
                          lang={lang}
                          variant="mini"
                          className="w-[44px] h-[28px]"
                        />
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ACTOR 2: Photorealistic MacBook Pro 14" (Shot 2) */}
          <motion.div
            style={{ x: macX, scale: macScale, opacity: macOpacity }}
            className={`absolute flex items-center ${shot === 2 ? "z-40" : "z-20"}`}
          >
            <div className="relative">
              <MacBook scale={1.0}>
                <AuthenticMacWorkspace
                  lang={lang}
                  profile={profile}
                  activeStage={scheduleOverridden ? 2 : 0}
                  showNewTask={macItemsLanded}
                  showNewNote={macItemsLanded}
                  showBoardItems={macItemsLanded}
                  highlightNewTask={shot === 2 && macItemsLanded}
                />
              </MacBook>

              <AnimatePresence>
                {shot === 2 && macItemsLanded && (
                  <motion.div
                    initial={{ opacity: 0, y: 16, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.92 }}
                    transition={{ type: "spring", stiffness: 300, damping: 24 }}
                    className="absolute -right-24 top-1/2 -translate-y-1/2 z-50 paper-sheet rounded-[24px] p-4 w-[216px] space-y-2.5"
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
                        {lang === "zh" ? "消息与板书都已归位" : "Messages & board sorted"}
                      </div>
                    </div>
                    <div className="space-y-1.5 text-[11.5px]">
                      <div className="px-2.5 py-1.5 rounded-lg bg-[#BF3B36]/10 text-[#BF3B36] font-medium">
                        {lang === "zh" ? "待办 · 开题报告 + 高数作业" : "Tasks · Proposal & HW"}
                      </div>
                      <div className="px-2.5 py-1.5 rounded-lg bg-[#3E7A56]/10 text-[#3E7A56] font-medium flex items-center justify-between gap-1.5">
                        <span className="truncate">
                          {lang === "zh" ? "随手记 · 板书重点" : "Note · Board summary"}
                        </span>
                        <span className="text-[10px] shrink-0 opacity-80">
                          {lang === "zh" ? "附原图" : "+Photo"}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* ACTOR 3: Photorealistic iPad Pro 11" M4 (Shot 3) */}
          <motion.div
            style={{ x: ipadX, y: ipadY, scale: ipadScale, opacity: ipadOpacity }}
            className={`absolute flex items-center ${
              shot === 3 ? "z-40" : shot === 4 ? "z-30" : "z-10"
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
                {shot === 3 && scheduleOverridden && (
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

          {/* ACTOR 4: Apple Watch 45mm (Shot 4 Finale) */}
          <motion.div
            style={{ x: watchX, y: watchY, scale: watchScale, opacity: watchOpacity }}
            className="absolute z-40"
          >
            <AppleWatch scale={0.78}>
              <AuthenticWatchFocus lang={lang} profile={profile} />
            </AppleWatch>
          </motion.div>
        </div>

        {/* BOTTOM: Minimalist 5-Segment Cinema Hairline Scrubber */}
        {renderScrubber(false)}
      </div>

      {/* ================================================================= */}
      {/* MOBILE 410VH SCROLL-BOUND DIRECTOR'S CAMERA STICKY STAGE (< lg)   */}
      {/* ================================================================= */}
      <div className="flex lg:hidden sticky top-0 h-[100dvh] overflow-hidden flex-col justify-between pt-[68px] pb-5 px-4">
        {/* TOP: Animated Cinema Headline + 1-Line Subtitle */}
        <div className="w-full max-w-[368px] mx-auto text-center relative z-30">
          <div className="min-h-[76px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeChapter.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-1"
              >
                <h2 className="text-[21px] sm:text-[30px] font-semibold tracking-[-0.035em] leading-[1.16] text-[#1C1B19] text-balance">
                  {lang === "zh" ? (
                    <>
                      <span className="whitespace-nowrap">{activeChapter.titleZhParts[0]}</span>
                      <span className="whitespace-nowrap">{activeChapter.titleZhParts[1]}</span>
                    </>
                  ) : (
                    activeChapter.titleEn
                  )}
                </h2>
                <p className="text-[12.5px] sm:text-[14px] text-[#1C1B19]/56 leading-snug text-balance">
                  {lang === "zh" ? activeChapter.subZh : activeChapter.subEn}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* CENTER: Mobile Portrait 5-Shot Scroll Stage */}
        <div className="flex-1 relative flex items-center justify-center w-full">
          <div
            aria-hidden="true"
            className="absolute w-[300px] h-[300px] rounded-full bg-[#EFE9DD] blur-3xl opacity-85 pointer-events-none"
          />

          {/* MOBILE ACTOR 1: iPhone 16 Pro + Shot 0 Typing Loupe + Shot 1 Blackboard Photo OCR */}
          <motion.div
            style={{
              x: mPhoneX,
              y: mPhoneY,
              scale: mPhoneScale,
              opacity: mPhoneOpacity,
            }}
            className={`absolute flex items-center justify-center ${
              shot <= 1 ? "z-40" : "z-30"
            }`}
          >
            <div className="relative">
              <IPhone scale={0.74}>
                <AuthenticWeChatScreen
                  lang={lang}
                  profile={profile}
                  directorMode
                  draftText={isTypingLoupe ? typedText : ""}
                  sentFirst={sentFirst}
                  replyState={replyState}
                  sentBoardPhoto={sentBoardPhoto}
                  boardReplyState={boardReplyState}
                  step={shot >= 3 ? 2 : 0}
                />
              </IPhone>

              {/* Shot 0 Mobile Magnified Floating Typing Loupe */}
              <AnimatePresence>
                {isTypingLoupe && (
                  <motion.div
                    initial={{ opacity: 0, y: 34, scale: 0.65 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -70, scale: 0.55 }}
                    transition={{ type: "spring", stiffness: 320, damping: 26 }}
                    className="absolute bottom-[42px] left-1/2 -translate-x-1/2 z-50 w-[min(90vw,336px)] rounded-[22px] bg-white border border-[#1C1B19]/12 shadow-[0_24px_60px_-14px_rgba(28,27,25,0.34)] px-3.5 py-3 flex items-center gap-2.5"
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

              {/* Shot 1A Mobile Magnified Blackboard Photo OCR Loupe */}
              <AnimatePresence>
                {shot === 1 && isBoardScanning && (
                  <motion.div
                    initial={{ opacity: 0, y: 28, scale: 0.72 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -24, scale: 0.82 }}
                    transition={{ type: "spring", stiffness: 300, damping: 26 }}
                    className="absolute bottom-[36px] left-1/2 -translate-x-1/2 z-50 w-[min(88vw,328px)]"
                  >
                    <BlackboardPhotoCard
                      lang={lang}
                      variant="preview"
                      scanning
                      highlighted={false}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Shot 1B Mobile Extracted Task & Note Paper Card (with Original Photo) */}
              <AnimatePresence>
                {shot === 1 && boardExtracted && (
                  <motion.div
                    initial={{ opacity: 0, y: 22, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 12, scale: 0.92 }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    className="absolute bottom-[18px] left-1/2 -translate-x-1/2 z-50 w-[min(90vw,338px)] paper-sheet rounded-[20px] p-3 shadow-[0_22px_54px_-14px_rgba(28,27,25,0.34)] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-[#F6F4EF] flex items-center justify-center overflow-hidden shrink-0">
                          <InkCharacterCanvas
                            profile={profile}
                            pose={{ kind: "cheering" }}
                            compactBust
                            surfaceFill="#F6F4EF"
                            fps={24}
                            className="w-7.5 h-7.5"
                          />
                        </div>
                        <span className="text-[12px] font-semibold text-[#1C1B19] truncate">
                          {lang === "zh" ? "黑板照已拆好 · 原图随附" : "Sorted · Original attached"}
                        </span>
                      </div>
                      <BlackboardPhotoCard
                        lang={lang}
                        variant="mini"
                        className="w-[38px] h-[24px]"
                      />
                    </div>
                    <div className="space-y-1.5 text-[11px]">
                      <div className="px-2.5 py-1.5 rounded-lg bg-[#BF3B36]/10 text-[#BF3B36] font-medium flex items-center justify-between gap-2">
                        <span className="truncate">
                          {lang === "zh" ? "待办 · 高数作业 P112 #3, #5" : "Task · Math HW P112"}
                        </span>
                        <span className="shrink-0 font-semibold">
                          {lang === "zh" ? "周五前" : "Fri"}
                        </span>
                      </div>
                      <div className="px-2.5 py-1.5 rounded-lg bg-[#3E7A56]/10 text-[#3E7A56] font-medium truncate">
                        {lang === "zh"
                          ? "随手记 · Ch.4 特征值证明重点（附原图）"
                          : "Note · Ch.4 Eigenvalue Proof (+Photo)"}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* MOBILE ACTOR 2: MacBook Pro 14" + Auto-Sorted Callout (Shot 2) */}
          <motion.div
            style={{
              x: mMacX,
              y: mMacY,
              scale: mMacScale,
              opacity: mMacOpacity,
            }}
            className={`absolute flex flex-col items-center ${
              shot === 2 ? "z-40" : "z-20"
            }`}
          >
            <MacBook scale={0.44}>
              <AuthenticMacWorkspace
                lang={lang}
                profile={profile}
                activeStage={scheduleOverridden ? 2 : 0}
                showNewTask={macItemsLanded}
                showNewNote={macItemsLanded}
                showBoardItems={macItemsLanded}
                highlightNewTask={shot === 2 && macItemsLanded}
              />
            </MacBook>

            <AnimatePresence>
              {shot === 2 && macItemsLanded && (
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
                      {lang === "zh" ? "消息与板书都已归位" : "Messages & board sorted"}
                    </div>
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      <span className="px-2 py-0.5 rounded-md bg-[#BF3B36]/10 text-[#BF3B36] font-medium">
                        {lang === "zh" ? "待办 · 报告与作业" : "Tasks · Report & HW"}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#3E7A56]/10 text-[#3E7A56] font-medium">
                        {lang === "zh" ? "随手记 · 板书附原图" : "Note · Board +Photo"}
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* MOBILE ACTOR 3: iPad Pro 11" M4 + Schedule Flip Pill (Shot 3) */}
          <motion.div
            style={{
              x: mIpadX,
              y: mIpadY,
              scale: mIpadScale,
              opacity: mIpadOpacity,
            }}
            className={`absolute flex flex-col items-center ${
              shot === 3 ? "z-40" : "z-25"
            }`}
          >
            <AnimatePresence>
              {shot === 3 && scheduleOverridden && (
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

          {/* MOBILE ACTOR 4: Apple Watch 45mm (Joins Shot 4 Pull-Back Finale) */}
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

        {/* BOTTOM: Interactive 5-Segment Cinema Scrubber */}
        {renderScrubber(true)}
      </div>
    </section>
  );
}
