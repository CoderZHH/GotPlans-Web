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

const CHAPTERS = [
  {
    id: 0,
    labelZh: "发微信",
    labelEn: "Text WeChat",
    titleZh: "不用打开 App，发条微信就行。",
    titleEn: "Skip the app. Just text WeChat.",
  },
  {
    id: 1,
    labelZh: "进电脑",
    labelEn: "Syncs to Mac",
    titleZh: "待办和随手记，自动归类进电脑。",
    titleEn: "Tasks and quick notes sort themselves on Mac.",
  },
  {
    id: 2,
    labelZh: "改课表",
    labelEn: "Updates Schedule",
    titleZh: "临时调换教室，课表当场改好。",
    titleEn: "Room changed? Your iPad timetable updates live.",
  },
  {
    id: 3,
    labelZh: "全端同步",
    labelEn: "Every Device",
    titleZh: "所有苹果设备，全部同步就位。",
    titleEn: "Mac, iPhone, iPad, and Watch—always in sync.",
  },
];

const SAMPLE_MSG_ZH = "明天下午三点交开题报告，顺便记下买咖啡豆";
const SAMPLE_MSG_EN = "Proposal due 3pm tomorrow, also buy coffee beans";

export function WeChatToPaperScrollScene() {
  const { lang, profile } = useSite();
  const sectionRef = useRef<HTMLElement | null>(null);

  const [shot, setShot] = useState(0);
  const [prog, setProg] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const p = useSpring(scrollYProgress, { stiffness: 130, damping: 28 });

  useMotionValueEvent(p, "change", (v) => {
    setProg(v);
    if (v < 0.32) setShot(0);
    else if (v < 0.6) setShot(1);
    else if (v < 0.83) setShot(2);
    else setShot(3);
  });

  // =========================================================================
  // FRAME-BY-FRAME DIRECTOR MICRO-STATES DRIVEN BY SCROLL PROGRESS `prog`
  // =========================================================================
  const fullSample = lang === "zh" ? SAMPLE_MSG_ZH : SAMPLE_MSG_EN;

  // Shot 0 (0.00 -> 0.32):
  //   0.00-0.04: empty chat
  //   0.04-0.17: magnified typing loupe zooms out & types char by char
  //   0.17-0.23: sent into WeChat bubble + companion typing "..."
  //   0.23-0.32: companion replies "已记好 ✓"
  const isTypingLoupe = prog >= 0.04 && prog < 0.175;
  const typedRatio = Math.max(0, Math.min(1, (prog - 0.045) / 0.115));
  const typedText = fullSample.slice(0, Math.round(typedRatio * fullSample.length));
  const sentFirst = prog >= 0.175;
  const replyState: "none" | "typing" | "replied" =
    prog < 0.185 ? "none" : prog < 0.235 ? "typing" : "replied";

  // Shot 1 (0.32 -> 0.60):
  //   0.32-0.38: MacBook clean before arrival
  //   0.38-0.60: New task & quick note animate straight into MacBook columns!
  const macItemsLanded = prog >= 0.38;

  // Shot 2 (0.60 -> 0.83):
  //   0.60-0.67: Original Thursday room 108
  //   0.67-0.83: WeChat schedule message arrives -> Thursday flips to 302!
  const scheduleOverridden = prog >= 0.67;

  // =========================================================================
  // CAMERA DOLLY & RACK-FOCUS TRANSFORMS (explicit [0, ..., 1] stops!)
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

  // Continuous fill ratios for the 4 sleek bottom hairline bars
  const seg0 = Math.max(0, Math.min(1, prog / 0.32));
  const seg1 = Math.max(0, Math.min(1, (prog - 0.32) / 0.28));
  const seg2 = Math.max(0, Math.min(1, (prog - 0.6) / 0.23));
  const seg3 = Math.max(0, Math.min(1, (prog - 0.83) / 0.17));
  const segFills = [seg0, seg1, seg2, seg3];

  const activeChapter = CHAPTERS[shot];

  return (
    <section
      ref={sectionRef}
      id="wechat-sync"
      className="relative bg-[#F6F4EF] border-b border-[#1C1B19]/10"
    >
      {/* ================================================================= */}
      {/* DESKTOP 380VH DIRECTOR'S CAMERA STICKY STAGE                      */}
      {/* ================================================================= */}
      <div className="hidden lg:block h-[380vh] relative">
        <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-between py-12 px-8 lg:px-12">
          {/* TOP: Pure Minimal Cinema Headline (Zero numbered pills!) */}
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

            {/* ACTOR 1: Photorealistic iPhone 16 Pro (WeChat Typing Loupe -> Send -> Reply) */}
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

                {/* MAGNIFIED FLOATING TYPING LOUPE (Zooms out from WeChat input bar while typing, then zips in!) */}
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

            {/* ACTOR 2: Photorealistic MacBook Pro 14" (Hero Close-Up in Shot 1) */}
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

                {/* Subtle Companion Celebration Callout Only After New Items Land */}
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

            {/* ACTOR 3: Photorealistic iPad Pro 11" M4 (Live Room Flip in Shot 2) */}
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

            {/* ACTOR 4: Apple Watch 45mm (Joins on Pull-Back Finale Shot 3) */}
            <motion.div
              style={{ x: watchX, y: watchY, scale: watchScale, opacity: watchOpacity }}
              className="absolute z-40"
            >
              <AppleWatch scale={0.78}>
                <AuthenticWatchFocus lang={lang} profile={profile} />
              </AppleWatch>
            </motion.div>
          </div>

          {/* BOTTOM: Minimalist 4-Segment Cinema Hairline Scrubber (No 01/02 AI pills!) */}
          <div className="max-w-[540px] w-full mx-auto relative z-30 pb-1">
            <div className="grid grid-cols-4 gap-3.5">
              {CHAPTERS.map((c, idx) => {
                const active = shot === idx;
                return (
                  <div key={c.id} className="space-y-1.5">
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
                      className={`text-center text-[11.5px] transition-colors ${
                        active
                          ? "text-[#1C1B19] font-semibold"
                          : "text-[#1C1B19]/42 font-normal"
                      }`}
                    >
                      {lang === "zh" ? c.labelZh : c.labelEn}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* MOBILE COMPACT STORYBOARD (< lg)                                  */}
      {/* ================================================================= */}
      <div className="block lg:hidden py-16 px-4 sm:px-8 space-y-10">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-[32px] sm:text-[42px] font-semibold tracking-[-0.04em] leading-[1.08] text-[#1C1B19]">
            {lang === "zh"
              ? "不用打开 App，发条微信就行。"
              : "Skip the app. Just text WeChat."}
          </h2>
          <p className="mt-2.5 text-[15.5px] text-[#1C1B19]/60">
            {lang === "zh"
              ? "打字、语音或发课表，全端自动归类改好。"
              : "Text, voice, or schedule photos—sorted across every device."}
          </p>
        </div>

        <div className="flex flex-col items-center gap-7">
          <IPhone scale={0.84}>
            <AuthenticWeChatScreen lang={lang} profile={profile} step={2} />
          </IPhone>
          <IPad scale={0.66}>
            <AuthenticIPadTimetable lang={lang} profile={profile} highlightOverride />
          </IPad>
        </div>
      </div>
    </section>
  );
}
