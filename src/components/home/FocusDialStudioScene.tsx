"use client";

import React, { useMemo, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { Moon, Sun } from "lucide-react";
import { InkCharacterCanvas } from "@/components/InkCharacterCanvas";
import { useSite } from "@/components/SiteContext";
import { AppleWatch } from "@/components/devices/AppleWatch";
import { AuthenticWatchFocus } from "@/components/app-ui/AuthenticScreens";

const PRESETS = [15, 25, 45, 60];

function describeArc(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const clampedEnd = Math.max(startDeg + 0.5, Math.min(startDeg + 359.5, endDeg));
  const startRad = ((startDeg - 90) * Math.PI) / 180;
  const endRad = ((clampedEnd - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy + r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);
  const largeArc = clampedEnd - startDeg > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

export function FocusDialStudioScene() {
  const { lang, profile } = useSite();
  const sectionRef = useRef<HTMLElement | null>(null);
  const dialRef = useRef<HTMLDivElement | null>(null);

  const [minutes, setMinutes] = useState(25);
  const [dragging, setDragging] = useState(false);
  const [userTouched, setUserTouched] = useState(false);
  const [velocity, setVelocity] = useState(0);
  const [nightMode, setNightMode] = useState(false);

  const lastAngleRef = useRef(150);

  // Gently scrub the dial along with page scroll until the user spins it manually!
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (userTouched || dragging) return;
    // Sweep smoothly between 15m and 50m as user scrolls through this section
    const swept = Math.round(15 + Math.max(0, Math.min(1, (v - 0.18) / 0.6)) * 35);
    if (swept !== minutes) {
      setVelocity(swept > minutes ? 2.6 : -2.6);
      setMinutes(swept);
    }
  });

  const angleDegrees = (minutes / 60) * 360;
  const rad = ((angleDegrees - 90) * Math.PI) / 180;

  // Exact SVG coordinates inside 380x380 viewBox (zero CSS calc() hydration risks!)
  const cx = 190;
  const cy = 190;
  const ringR = 152;
  const knobX = cx + Math.cos(rad) * ringR;
  const knobY = cy + Math.sin(rad) * ringR;

  // Authentic physical lean offset from LiquidSwipeAndFocus.swift (lines 1118-1120)
  const leanX = Math.cos(rad) * 7;
  const leanY = Math.sin(rad) * 6;

  // 60 Astronomical Clock Ticks
  const ticks = useMemo(() => {
    return Array.from({ length: 60 }, (_, i) => {
      const a = ((i * 6 - 90) * Math.PI) / 180;
      const isQuarter = i % 15 === 0;
      const isFive = i % 5 === 0;
      const rOuter = 174;
      const rInner = isQuarter ? 160 : isFive ? 164 : 168;
      return {
        i,
        isQuarter,
        isFive,
        x1: +(cx + Math.cos(a) * rInner).toFixed(2),
        y1: +(cy + Math.sin(a) * rInner).toFixed(2),
        x2: +(cx + Math.cos(a) * rOuter).toFixed(2),
        y2: +(cy + Math.sin(a) * rOuter).toFixed(2),
      };
    });
  }, []);

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = dialRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    if (deg < 0) deg += 360;

    let delta = deg - lastAngleRef.current;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    lastAngleRef.current = deg;
    setVelocity(Math.max(-8, Math.min(8, delta * 0.45)));

    const nextMin = Math.max(5, Math.min(60, Math.round((deg / 360) * 60) || 60));
    setMinutes(nextMin);
  };

  const formattedClock = `${String(minutes).padStart(2, "0")}:00`;
  const accentColor = nightMode ? "#E5C98B" : "#BF3B36";

  return (
    <section
      ref={sectionRef}
      className={`relative py-20 sm:py-28 transition-colors duration-500 overflow-hidden ${
        nightMode ? "bg-[#09090B] text-white" : "bg-[#F6F4EF] text-[#1C1B19]"
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* =============================================================== */}
          {/* LEFT 6 COLS: INTERACTIVE ASTRONOMICAL FOCUS CLOCK DIAL          */}
          {/* =============================================================== */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center">
            <div
              ref={dialRef}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDragging(true);
                setUserTouched(true);
                updateFromPointer(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (!dragging) return;
                updateFromPointer(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                setDragging(false);
                setVelocity(0);
              }}
              onPointerCancel={() => {
                setDragging(false);
                setVelocity(0);
              }}
              className="relative w-[288px] h-[288px] sm:w-[400px] sm:h-[400px] flex items-center justify-center cursor-grab active:cursor-grabbing select-none touch-none"
            >
              {/* Elevated Clock Disc (matches LiquidSwipeAndFocus.swift lines 1134-1140) */}
              <div
                className={`absolute inset-[2%] rounded-full border transition-colors duration-500 ${
                  nightMode
                    ? "bg-[#141417] border-white/10 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.8)]"
                    : "bg-white border-[#1C1B19]/10 shadow-[0_30px_70px_-24px_rgba(28,27,25,0.16)]"
                }`}
              />

              {/* SVG Astronomical Dial Ticks + Active Arc + Tactile Handle */}
              <svg
                viewBox="0 0 380 380"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                {/* Inner Subtle Guide Ring */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={114}
                  fill="none"
                  stroke={nightMode ? "rgba(255,255,255,0.06)" : "rgba(28,27,25,0.06)"}
                  strokeWidth="1"
                  strokeDasharray="3 5"
                />

                {/* Outer Track Ring */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={ringR}
                  fill="none"
                  stroke={nightMode ? "rgba(255,255,255,0.09)" : "rgba(28,27,25,0.08)"}
                  strokeWidth="6"
                />

                {/* 60 Astronomical Ticks */}
                {ticks.map((tk) => (
                  <line
                    key={tk.i}
                    x1={tk.x1}
                    y1={tk.y1}
                    x2={tk.x2}
                    y2={tk.y2}
                    stroke={
                      tk.isQuarter
                        ? nightMode
                          ? "rgba(255,255,255,0.45)"
                          : "rgba(28,27,25,0.42)"
                        : tk.isFive
                          ? nightMode
                            ? "rgba(255,255,255,0.22)"
                            : "rgba(28,27,25,0.22)"
                          : nightMode
                            ? "rgba(255,255,255,0.10)"
                            : "rgba(28,27,25,0.10)"
                    }
                    strokeWidth={tk.isQuarter ? 2 : 1.2}
                    strokeLinecap="round"
                  />
                ))}

                {/* Active Progress Arc */}
                <path
                  d={describeArc(cx, cy, ringR, 0, angleDegrees)}
                  fill="none"
                  stroke={accentColor}
                  strokeWidth="6"
                  strokeLinecap="round"
                />

                {/* Tactile Knob Ring */}
                <circle
                  cx={knobX}
                  cy={knobY}
                  r={dragging ? 15 : 12.5}
                  fill={nightMode ? "#F4F4F5" : "#1C1B19"}
                  stroke={nightMode ? "#09090B" : "#FFFFFF"}
                  strokeWidth="3.5"
                />
                <circle
                  cx={knobX}
                  cy={knobY}
                  r="3.5"
                  fill={accentColor}
                />
              </svg>

              {/* Center Living InkCharacter Scrubbing the Dial in Real Time! */}
              <motion.div
                animate={{
                  x: leanX,
                  y: leanY,
                  scale: dragging ? 1.07 : 1,
                }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
                className="relative z-10 w-[180px] h-[180px] sm:w-[210px] sm:h-[210px] pointer-events-none flex items-center justify-center"
              >
                <InkCharacterCanvas
                  profile={profile}
                  pose={{
                    kind: "dialScrubbing",
                    angleDegrees,
                    velocity,
                    isOuterRing: true,
                  }}
                  dark={nightMode}
                  gaze="none"
                  surfaceFill={nightMode ? "#141417" : "#FFFFFF"}
                  fps={60}
                  className="w-full h-full"
                />
              </motion.div>
            </div>
          </div>

          {/* =============================================================== */}
          {/* RIGHT 6 COLS: GIANT TIMER + DAY/NIGHT SWITCH + LIVE SYNC DEVICES*/}
          {/* =============================================================== */}
          <div className="lg:col-span-6 space-y-6 sm:space-y-7 text-center lg:text-left">
            <div>
              <h2
                style={{ fontSize: "clamp(32px, 4.4vw, 60px)", letterSpacing: "-0.04em" }}
                className="font-semibold leading-[1.06]"
              >
                {lang === "zh" ? "转一下表盘，进入专注。" : "Spin the dial. Lock in."}
              </h2>
              <p
                className={`mt-2.5 text-[15.5px] sm:text-[18px] tracking-tight ${
                  nightMode ? "text-white/60" : "text-[#1C1B19]/58"
                }`}
              >
                {lang === "zh" ? (
                  <>
                    <span className="whitespace-nowrap">拖动时钟圆环，小人跟着转动，</span>
                    <span className="whitespace-nowrap">灵动岛与手表实时同步倒计时。</span>
                  </>
                ) : (
                  "Drag the clock ring—your buddy follows every turn as Dynamic Island and Watch sync live."
                )}
              </p>
            </div>

            {/* Big Digital Readout + Presets + Day/Night Switch */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <div className="text-[52px] sm:text-[64px] font-semibold tabular-nums tracking-tight leading-none">
                {formattedClock}
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                {PRESETS.map((m) => {
                  const active = minutes === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setUserTouched(true);
                        setVelocity(m > minutes ? 4 : -4);
                        setMinutes(m);
                        setTimeout(() => setVelocity(0), 320);
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold tabular-nums transition-all cursor-pointer ${
                        active
                          ? nightMode
                            ? "bg-white text-[#09090B]"
                            : "bg-[#1C1B19] text-[#F6F4EF]"
                          : nightMode
                            ? "bg-white/8 text-white/70 hover:bg-white/14"
                            : "bg-white border border-[#1C1B19]/10 text-[#1C1B19]/70 hover:border-[#1C1B19]/30"
                      }`}
                    >
                      {m}m
                    </button>
                  );
                })}

                {/* Clean Day / Night Appearance Toggle */}
                <button
                  type="button"
                  onClick={() => setNightMode((v) => !v)}
                  className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                    nightMode
                      ? "bg-[#E5C98B]/18 text-[#E5C98B] border border-[#E5C98B]/30"
                      : "bg-[#1C1B19]/6 text-[#1C1B19] hover:bg-[#1C1B19]/12"
                  }`}
                >
                  {nightMode ? <Sun size={14} /> : <Moon size={14} />}
                  <span>
                    {nightMode
                      ? lang === "zh"
                        ? "切回日间"
                        : "Day"
                      : lang === "zh"
                        ? "夜间模式"
                        : "Night"}
                  </span>
                </button>
              </div>
            </div>

            {/* Live Hardware Sync Strip: Dynamic Island + Lock Screen + Apple Watch */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-5">
              {/* Live Dynamic Island & Lock Screen Activity */}
              <div className="flex-1 w-full space-y-3">
                {/* Dynamic Island */}
                <div className="h-[42px] max-w-[240px] mx-auto lg:mx-0 rounded-full bg-[#09090B] border border-white/14 px-3.5 flex items-center justify-between text-white shadow-lg">
                  <div className="flex items-center gap-2">
                    <InkCharacterCanvas
                      profile={profile}
                      pose={{ kind: "working" }}
                      compactBust
                      dark
                      gaze="none"
                      surfaceFill="#09090B"
                      fps={24}
                      className="w-7 h-7"
                    />
                    <span className="text-[12px] text-white/80 font-medium">
                      {lang === "zh" ? "专注中" : "Focusing"}
                    </span>
                  </div>
                  <span className="text-[13.5px] font-semibold tabular-nums text-[#E5C98B]">
                    {formattedClock}
                  </span>
                </div>

                {/* Lock Screen Live Activity Banner */}
                <div className="rounded-[24px] bg-[#141417] border border-white/12 p-4 text-white flex items-center justify-between gap-3 shadow-xl">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-[14px] bg-white/10 flex items-center justify-center shrink-0">
                      <InkCharacterCanvas
                        profile={profile}
                        pose={{ kind: "writing", cadence: 1 }}
                        compactBust
                        dark
                        gaze="none"
                        surfaceFill="#141417"
                        fps={24}
                        className="w-9.5 h-9.5"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold truncate">
                        {lang === "zh" ? "写完第三章初稿" : "Draft Chapter 3"}
                      </div>
                      <div className="mt-0.5 text-[11.5px] text-white/50">
                        {lang === "zh" ? "有事么 · 灵动岛与手表已同步" : "Synced with Watch"}
                      </div>
                    </div>
                  </div>
                  <span className="text-[22px] font-semibold tabular-nums text-[#E5C98B] shrink-0">
                    {formattedClock}
                  </span>
                </div>
              </div>

              {/* Live Synced Photorealistic Apple Watch 45mm */}
              <div className="shrink-0">
                <AppleWatch scale={0.72}>
                  <AuthenticWatchFocus
                    lang={lang}
                    profile={profile}
                    clock={formattedClock}
                    progress={minutes / 60}
                  />
                </AppleWatch>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
