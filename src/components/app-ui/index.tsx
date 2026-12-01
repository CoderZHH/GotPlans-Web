"use client";

import React from "react";
import { motion, MotionValue } from "motion/react";
import { Search } from "lucide-react";
import { InkCharacterCanvas } from "@/components/InkCharacterCanvas";
import { InkCharacterProfile } from "@/lib/ink-character/types";

export function PaperTaskRow({
  title,
  done = false,
  dotColor = "#1C1B19",
  trailingDotColor,
  className = "",
}: {
  title: string;
  done?: boolean;
  dotColor?: string;
  trailingDotColor?: string;
  className?: string;
}) {
  return (
    <div
      className={`bg-white rounded-xl border border-[#1C1B19]/8 px-3 py-2.5 flex items-center justify-between gap-2 ${className}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span
          style={{
            borderColor: done ? "#1C1B19" : dotColor,
            backgroundColor: done ? "#1C1B19" : "transparent",
          }}
          className="w-3.5 h-3.5 rounded-full border-[1.6px] shrink-0 flex items-center justify-center text-[8px] text-white"
        >
          {done ? "✓" : ""}
        </span>
        <span
          className={`text-[12.5px] truncate ${
            done ? "line-through text-[#1C1B19]/35" : "text-[#1C1B19] font-medium"
          }`}
        >
          {title}
        </span>
      </div>
      {trailingDotColor && (
        <span
          style={{ backgroundColor: trailingDotColor }}
          className="w-1.5 h-1.5 rounded-full shrink-0"
        />
      )}
    </div>
  );
}

export function InkBranch({
  progress,
  className = "",
}: {
  progress?: MotionValue<number> | number;
  className?: string;
}) {
  const isMotion = typeof progress === "object" && progress !== null;

  return (
    <svg
      className={`w-4 h-5 text-[#1C1B19]/30 pointer-events-none ${className}`}
      viewBox="0 0 16 20"
      fill="none"
    >
      {isMotion ? (
        <motion.path
          d="M3 0V11Q3 15 7 15H16"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          style={{ pathLength: progress, opacity: progress }}
        />
      ) : (
        <motion.path
          d="M3 0V11Q3 15 7 15H16"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          initial={false}
          animate={{ pathLength: progress ?? 1, opacity: progress ?? 1 }}
        />
      )}
    </svg>
  );
}

export function MiniRing({
  progress = 0.66,
  motionOffset,
  size = 16,
}: {
  progress?: number;
  motionOffset?: MotionValue<number>;
  size?: number;
}) {
  const circ = 56.55;
  const staticOffset = circ * (1 - Math.max(0, Math.min(1, progress)));

  return (
    <svg
      style={{ width: size, height: size }}
      className="-rotate-90 shrink-0"
      viewBox="0 0 24 24"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        fill="none"
        stroke="rgba(28,27,25,0.12)"
        strokeWidth="2.5"
      />
      <motion.circle
        cx="12"
        cy="12"
        r="9"
        fill="none"
        stroke="#1C1B19"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray={circ}
        style={motionOffset ? { strokeDashoffset: motionOffset } : undefined}
        strokeDashoffset={motionOffset ? undefined : staticOffset}
      />
    </svg>
  );
}

export function TodayHeader({
  title,
  profile,
}: {
  title: string;
  profile: InkCharacterProfile;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[19px] font-semibold tracking-tight text-[#1C1B19]">
        {title}
      </span>
      <div className="flex items-center gap-1.5">
        <div className="w-7 h-7 rounded-full liquid-glass flex items-center justify-center">
          <Search className="w-3.5 h-3.5 text-[#1C1B19]/75" strokeWidth={2} />
        </div>
        <div className="w-7 h-7 rounded-full bg-white border border-[#1C1B19]/10 overflow-hidden flex items-center justify-center">
          <InkCharacterCanvas
            profile={profile}
            pose={{ kind: "idle" }}
            compactBust
            surfaceFill="#FFFFFF"
            fps={24}
            className="w-7 h-7"
          />
        </div>
      </div>
    </div>
  );
}

export function Fab() {
  return (
    <div className="w-10 h-10 rounded-full liquid-glass flex items-center justify-center text-[#1C1B19] text-xl font-light select-none">
      +
    </div>
  );
}
