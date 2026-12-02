"use client";

import React from "react";
import { motion } from "motion/react";
import {
  BookOpen,
  Calendar,
  Camera,
  Check,
  ChevronLeft,
  FileText,
  Image as ImageIcon,
  LayoutGrid,
  ListTodo,
  Mic,
  MoreHorizontal,
  Plus,
  Search,
  Sparkles,
  Sun,
  Wifi,
} from "lucide-react";
import { InkCharacterCanvas } from "@/components/InkCharacterCanvas";
import { InkBranch, MiniRing } from "@/components/app-ui";
import { InkCharacterProfile } from "@/lib/ink-character/types";
import { Lang } from "@/components/SiteContext";

/* ========================================================================= */
/* 0. CLASSROOM BLACKBOARD PHOTO CARD (Shared across WeChat, Loupe & Mac UI) */
/* ========================================================================= */
export function BlackboardPhotoCard({
  lang,
  variant = "preview",
  scanning = false,
  highlighted = false,
  className = "",
}: {
  lang: Lang;
  variant?: "preview" | "chat" | "mini";
  scanning?: boolean;
  highlighted?: boolean;
  className?: string;
}) {
  if (variant === "mini") {
    return (
      <div
        className={`relative rounded-[6px] overflow-hidden border border-[#1C1B19]/15 shrink-0 ${className}`}
        style={{
          background:
            "radial-gradient(ellipse at 30% 25%, rgba(255,255,255,0.09), transparent 65%), linear-gradient(180deg, #233D32 0%, #192E25 100%)",
        }}
      >
        <div className="p-1.5 space-y-1">
          <div className="h-[2px] w-7 rounded-full bg-white/75" />
          <div className="h-[1.5px] w-9 rounded-full bg-white/45" />
          <div className="h-[2px] w-8 rounded-full bg-[#F5D67B]/90" />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-[#8E724F]" />
      </div>
    );
  }

  if (variant === "chat") {
    return (
      <div
        className={`relative rounded-[9px] overflow-hidden border border-black/15 shadow-xs ${className}`}
        style={{
          background:
            "radial-gradient(ellipse at 28% 22%, rgba(255,255,255,0.10), transparent 62%), linear-gradient(180deg, #243E33 0%, #192E25 100%)",
        }}
      >
        <div className="px-2.5 pt-2 pb-2.5 space-y-1 text-[#F4F2EA]">
          <div className="flex items-center justify-between text-[8.5px] text-white/60">
            <span className="font-semibold text-white/92">
              {lang === "zh" ? "Ch.4 特征值与特征向量" : "Ch.4 Eigenvalues"}
            </span>
            <Camera size={8.5} className="text-white/55" />
          </div>
          <div className="font-mono text-[8.5px] tracking-tight text-white/85">
            A·x = λ·x &nbsp; det(A-λI)=0
          </div>
          <div className="text-[8px] text-white/75 truncate">
            {lang === "zh" ? "重点：特征向量线性无关证明" : "Key: Independent eigenvectors"}
          </div>
          <div className="inline-block px-1.5 py-0.5 rounded-[4px] bg-[#F5D67B]/16 border border-[#F5D67B]/55 text-[8px] font-semibold text-[#F7DC8C]">
            {lang === "zh" ? "作业：P112 #3, #5" : "HW: P112 #3, #5"}
          </div>
        </div>
        {/* Wooden chalk rail */}
        <div className="h-[4px] bg-gradient-to-b from-[#9E825E] to-[#745B3E] flex items-center justify-end pr-3 gap-1">
          <span className="w-3 h-[2px] rounded-full bg-white/85 -translate-y-[1px]" />
          <span className="w-2 h-[2px] rounded-full bg-[#F5D67B] -translate-y-[1px]" />
        </div>
        <span className="absolute bottom-2 right-1.5 px-1 py-[1px] rounded bg-black/45 text-[7.5px] text-white/90 font-medium">
          {lang === "zh" ? "原图" : "RAW"}
        </span>
      </div>
    );
  }

  // variant === "preview" (Magnified Director Loupe / Desktop Stage Card)
  return (
    <div
      className={`relative rounded-[18px] overflow-hidden border border-[#1C1B19]/16 shadow-[0_26px_60px_-16px_rgba(24,28,25,0.42)] ${className}`}
      style={{
        background:
          "radial-gradient(ellipse at 26% 18%, rgba(255,255,255,0.10), transparent 60%), radial-gradient(ellipse at 82% 76%, rgba(255,255,255,0.05), transparent 55%), linear-gradient(180deg, #254034 0%, #192E25 100%)",
      }}
    >
      {/* Subtle chalkboard smudge streaks */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            "repeating-linear-gradient(12deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 2px, transparent 2px, transparent 11px)",
        }}
      />

      {/* Live OCR horizontal hairline scan */}
      {scanning && (
        <motion.div
          aria-hidden="true"
          initial={{ top: "10%", opacity: 0 }}
          animate={{ top: ["12%", "84%", "12%"], opacity: [0.85, 0.95, 0.85] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-x-0 h-[2px] z-20 pointer-events-none"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(245,214,123,0.9) 35%, rgba(255,255,255,0.95) 50%, rgba(245,214,123,0.9) 65%, transparent 100%)",
            boxShadow: "0 0 14px 2px rgba(245,214,123,0.45)",
          }}
        />
      )}

      <div className="relative z-10 px-4 pt-3.5 pb-4 space-y-2.5 text-[#F4F2EA]">
        {/* Header line */}
        <div className="flex items-center justify-between border-b border-white/12 pb-2">
          <span className="text-[13.5px] font-semibold tracking-tight text-white/95">
            {lang === "zh" ? "Ch.4 线性变换与特征值" : "Ch.4 Linear Maps & Eigenvalues"}
          </span>
          <span className="text-[10px] text-white/50 font-medium">
            {lang === "zh" ? "理教 302 · 板书" : "Lecture Board"}
          </span>
        </div>

        {/* Formula line */}
        <div className="font-mono text-[12.5px] tracking-tight text-white/88 flex items-center gap-4">
          <span>A·x = λ·x</span>
          <span className="text-white/40">|</span>
          <span>det(A − λI) = 0</span>
        </div>

        {/* OCR Zone 1: Key Note (Pine Green highlight when detected) */}
        <div
          className={`rounded-[9px] px-2.5 py-1.5 transition-all duration-300 border ${
            highlighted
              ? "bg-[#3E7A56]/28 border-[#8BD4A8]/70"
              : "bg-white/[0.04] border-white/10"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] text-white/92 font-medium leading-snug">
              {lang === "zh"
                ? "重点：不同特征值对应特征向量线性无关"
                : "Key: Distinct eigenvalues yield independent vectors"}
            </span>
            {highlighted && (
              <span className="px-1.5 py-0.5 rounded bg-[#3E7A56] text-white text-[9px] font-semibold shrink-0">
                {lang === "zh" ? "随手记" : "Note"}
              </span>
            )}
          </div>
        </div>

        {/* OCR Zone 2: Homework DDL (Warm Chalk Yellow / Cinnabar highlight) */}
        <div
          className={`rounded-[9px] px-2.5 py-1.5 transition-all duration-300 border ${
            highlighted
              ? "bg-[#BF3B36]/26 border-[#F3968F]/75"
              : "bg-[#F5D67B]/10 border-[#F5D67B]/35"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-[#F8DF93] leading-snug">
              {lang === "zh"
                ? "作业：P112 #3, #5（周五前交）"
                : "Homework: P112 #3, #5 (Due Fri)"}
            </span>
            {highlighted && (
              <span className="px-1.5 py-0.5 rounded bg-[#BF3B36] text-white text-[9px] font-semibold shrink-0">
                {lang === "zh" ? "待办" : "Task"}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Wooden Chalk Rail + Chalk Sticks */}
      <div className="h-[7px] bg-gradient-to-b from-[#A38762] to-[#71583B] border-t border-white/20 flex items-center justify-end pr-6 gap-2">
        <span className="w-6 h-[3px] rounded-full bg-white/88 -translate-y-[1.5px]" />
        <span className="w-4 h-[3px] rounded-full bg-[#F5D67B]/92 -translate-y-[1.5px]" />
      </div>
    </div>
  );
}

/* ========================================================================= */
/* 1. AUTHENTIC MACOS 26 WORKSPACE (WorkspaceViews.swift + AppRoot.swift)    */
/* ========================================================================= */
export function AuthenticMacWorkspace({
  lang,
  profile,
  clock = "24:18",
  activeStage = 2,
  highlightNewTask = false,
  showNewTask = true,
  showNewNote = true,
  showBoardItems = false,
}: {
  lang: Lang;
  profile: InkCharacterProfile;
  clock?: string;
  activeStage?: number;
  highlightNewTask?: boolean;
  showNewTask?: boolean;
  showNewNote?: boolean;
  showBoardItems?: boolean;
}) {
  return (
    <div className="w-full h-full flex flex-col bg-[#F6F4EF] text-[#1C1B19] text-[11.5px] leading-tight">
      {/* macOS Top System Menu Bar */}
      <div className="h-[23px] px-3 bg-[#EAE6DD] border-b border-[#1C1B19]/8 flex items-center justify-between text-[10px] font-medium shrink-0">
        <div className="flex items-center gap-3 text-[#1C1B19]/80">
          <span className="font-bold text-[11px]"></span>
          <span className="font-semibold text-[#1C1B19]">
            {lang === "zh" ? "有事么" : "GotPlans"}
          </span>
          <span className="text-[#1C1B19]/55">{lang === "zh" ? "文件" : "File"}</span>
          <span className="text-[#1C1B19]/55">{lang === "zh" ? "编辑" : "Edit"}</span>
          <span className="text-[#1C1B19]/55">{lang === "zh" ? "视图" : "View"}</span>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="h-[17px] px-2 rounded-full bg-[#1C1B19] text-[#F6F4EF] flex items-center gap-1.5">
            <InkCharacterCanvas
              profile={profile}
              pose={{ kind: "writing", cadence: 1 }}
              compactBust
              dark
              gaze="none"
              surfaceFill="#1C1B19"
              fps={24}
              className="w-3.5 h-3.5"
            />
            <span className="text-[9.5px] font-semibold tabular-nums text-[#E5C98B]">
              {clock}
            </span>
          </div>
          <Wifi size={11} className="text-[#1C1B19]/70" />
          <span className="tabular-nums text-[#1C1B19]/75">09:41</span>
        </div>
      </div>

      {/* Main Window Split: Left Studio Rail + 2-Column Editorial Grid */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar (exact match to AppRoot.swift macWorkspace) */}
        <div className="w-[144px] bg-[#F0ECE4] border-r border-[#1C1B19]/8 p-2.5 flex flex-col justify-between shrink-0">
          <div>
            {/* Traffic Lights + Search ⌘K */}
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57] border border-black/10" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E] border border-black/10" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#28C840] border border-black/10" />
              </div>
              <span className="px-1.5 py-0.5 rounded bg-white/90 border border-[#1C1B19]/8 text-[9.5px] text-[#1C1B19]/55 font-medium">
                ⌘K
              </span>
            </div>

            {/* 5 Primary Modules */}
            <div className="space-y-0.5">
              {[
                { zh: "待办", en: "Today", count: "4", active: true },
                { zh: "列表", en: "Lists", count: "12", active: false },
                { zh: "思考", en: "Thoughts", count: "8", active: false },
                { zh: "课程", en: "Courses", count: "第8周", active: false },
                { zh: "看板", en: "Board", count: "", active: false },
              ].map((m) => (
                <div
                  key={m.en}
                  className={`px-2.5 py-1.5 rounded-[8px] flex items-center justify-between text-[11px] ${
                    m.active
                      ? "bg-[#1C1B19] text-[#F6F4EF] font-semibold"
                      : "text-[#1C1B19]/75"
                  }`}
                >
                  <span>{lang === "zh" ? m.zh : m.en}</span>
                  {m.count && (
                    <span
                      className={`text-[9.5px] tabular-nums ${
                        m.active ? "text-white/75" : "text-[#1C1B19]/42"
                      }`}
                    >
                      {m.count}
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Custom Lists ("我的列表") */}
            <div className="mt-3 pt-2.5 border-t border-[#1C1B19]/8">
              <div className="px-2 mb-1.5 flex items-center justify-between text-[9.5px] font-semibold text-[#1C1B19]/42">
                <span>{lang === "zh" ? "我的列表" : "MY LISTS"}</span>
                <span>+</span>
              </div>
              <div className="space-y-1">
                {[
                  { zh: "课题开题", en: "Thesis", color: "#3D6B9E", count: 5 },
                  { zh: "App 发布", en: "Launch", color: "#BF3B36", count: 3 },
                  { zh: "日常采购", en: "Errands", color: "#3E7A56", count: 2 },
                  { zh: "阅读书单", en: "Reading", color: "#C76F2E", count: 6 },
                ].map((sp) => (
                  <div
                    key={sp.en}
                    className="px-2 py-1 rounded-md flex items-center justify-between text-[10.5px] text-[#1C1B19]/78"
                  >
                    <div className="flex items-center gap-1.5 truncate">
                      <span
                        style={{ backgroundColor: sp.color }}
                        className="w-2 h-2 rounded-full shrink-0"
                      />
                      <span className="truncate">{lang === "zh" ? sp.zh : sp.en}</span>
                    </div>
                    <span className="text-[9.5px] text-[#1C1B19]/40 tabular-nums">
                      {sp.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar Footer: WeChat Online Status + Avatar */}
          <div className="pt-2 border-t border-[#1C1B19]/8 flex items-center justify-between px-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#3E7A56]" />
              <span className="text-[10px] font-medium text-[#1C1B19]/78">
                {lang === "zh" ? "微信已连接" : "WeChat Online"}
              </span>
            </div>
            <div className="w-6 h-6 rounded-full bg-white border border-[#1C1B19]/10 flex items-center justify-center overflow-hidden">
              <InkCharacterCanvas
                profile={profile}
                pose={{ kind: "idle" }}
                compactBust
                gaze="none"
                surfaceFill="#FFFFFF"
                fps={20}
                className="w-5 h-5"
              />
            </div>
          </div>
        </div>

        {/* Right Main Editorial Content (exact match to WorkspaceViews.swift macOS TodayView) */}
        <div className="flex-1 p-3.5 flex flex-col overflow-hidden bg-[#F6F4EF]">
          {/* ModulePageScaffold Header + Greeting Pill + Focus Pill */}
          <div className="flex items-center justify-between mb-2.5 shrink-0">
            <div className="flex items-baseline gap-2">
              <span className="text-[19px] font-semibold tracking-tight text-[#1C1B19]">
                {lang === "zh" ? "待办" : "Today"}
              </span>
              <span className="text-[11px] text-[#1C1B19]/50">
                {lang === "zh" ? "12月1日 星期二" : "Tue, Dec 1"}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#F0ECE4] text-[10px] font-medium text-[#1C1B19]/65 tabular-nums">
                {lang === "zh" ? "已完成 3/7" : "3/7"}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <div className="px-2.5 py-1 rounded-full bg-white border border-[#1C1B19]/9 flex items-center gap-1.5 text-[10px] font-medium text-[#1C1B19]/80">
                <Sun size={11} className="text-[#C76F2E]" />
                <span>{lang === "zh" ? "早上好 · 剩 4 件" : "4 left today"}</span>
              </div>
              <div className="px-2.5 py-1 rounded-[9px] bg-white border border-[#1C1B19]/18 flex items-center gap-1 text-[10px] font-semibold tabular-nums text-[#1C1B19]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3E7A56]" />
                <span>{clock}</span>
              </div>
            </div>
          </div>

          {/* Real `classes` Horizontal Today Course Pill Strip (WorkspaceViews.swift lines 824-858) */}
          {activeStage >= 1 && (
            <div className="mb-2.5 flex items-center gap-2 shrink-0">
              <div className="px-2.5 py-1.5 rounded-[9px] bg-white border border-[#1C1B19]/9 flex items-center gap-2 text-[10.5px]">
                <Calendar size={11} className="text-[#C76F2E]" />
                <span className="tabular-nums text-[#1C1B19]/55">14:00–15:40</span>
                <span className="font-semibold text-[#1C1B19]">
                  {lang === "zh" ? "高等数学" : "Calculus"}
                </span>
                <span className="text-[#C76F2E] font-medium">
                  {lang === "zh" ? "理教 302 (本周调)" : "Rm 302 (Adj)"}
                </span>
              </div>
            </div>
          )}

          {/* Strict 2-Column Grid: Left 62% Tasks + Right 38% Recessed Scratchpad ("随手记") */}
          <div className="flex-1 grid grid-cols-12 gap-3 overflow-hidden">
            {/* Left 7 Cols: Tasks + HierarchicalTaskPaperCard */}
            <div className="col-span-7 flex flex-col gap-2 overflow-hidden">
              <div className="flex items-center justify-between px-0.5">
                <span className="text-[11px] font-semibold text-[#1C1B19]/55">
                  {lang === "zh" ? "任务" : "Tasks"}
                </span>
                <div className="flex items-center gap-1 text-[10px]">
                  <span className="px-2 py-0.5 rounded-full bg-[#1C1B19] text-white font-medium">
                    {lang === "zh" ? "今日 4" : "Today 4"}
                  </span>
                  <span className="px-1.5 py-0.5 text-[#1C1B19]/48">
                    {lang === "zh" ? "以后 2" : "Later 2"}
                  </span>
                </div>
              </div>

              <div className="rounded-[14px] bg-white border border-[#1C1B19]/9 divide-y divide-[#1C1B19]/7 overflow-hidden">
                {/* Newly Synced WeChat Task (animates in on Director Cue!) */}
                {showNewTask && (
                  <motion.div
                    initial={{ opacity: 0, y: -14, scale: 0.97 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      backgroundColor: highlightNewTask
                        ? "rgba(62,122,86,0.12)"
                        : "rgba(62,122,86,0.04)",
                    }}
                    transition={{ type: "spring", stiffness: 320, damping: 24 }}
                    className="px-3 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-3.5 h-3.5 rounded-full border-[1.8px] border-[#BF3B36] shrink-0" />
                      <span className="text-[11.5px] font-semibold text-[#1C1B19] truncate">
                        {lang === "zh"
                          ? "明天 15:00 交开题报告"
                          : "Submit proposal 15:00"}
                      </span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded bg-[#3E7A56]/15 text-[#3E7A56] text-[9.5px] font-semibold shrink-0">
                      {lang === "zh" ? "微信" : "WeChat"}
                    </span>
                  </motion.div>
                )}

                {/* Parent Task with MiniRing + Curved Subtask Branch */}
                <div className="px-3 py-2.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MiniRing progress={0.66} size={14} />
                      <span className="text-[11.5px] font-semibold text-[#1C1B19]">
                        {lang === "zh" ? "开题报告排版核对" : "Proposal Formatting"}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#1C1B19]/45 tabular-nums">
                      2/3
                    </span>
                  </div>

                  <div className="pl-4 relative flex items-center gap-2 text-[10.5px]">
                    <div className="absolute left-0.5 -top-1 scale-75">
                      <InkBranch progress={1} />
                    </div>
                    <span className="w-3 h-3 rounded-full bg-[#1C1B19] text-white flex items-center justify-center shrink-0">
                      <Check size={8} strokeWidth={3} />
                    </span>
                    <span className="line-through text-[#1C1B19]/40">
                      {lang === "zh" ? "统一目录与图表编号" : "Unify figure numbers"}
                    </span>
                  </div>

                  <div className="pl-4 relative flex items-center justify-between gap-2 text-[10.5px]">
                    <div className="absolute left-0.5 -top-1 scale-75">
                      <InkBranch progress={1} />
                    </div>
                    <div className="flex items-center gap-2 truncate">
                      <span className="w-3 h-3 rounded-full border-[1.5px] border-[#3D6B9E] shrink-0" />
                      <span className="text-[#1C1B19] truncate">
                        {lang === "zh" ? "核对奇偶页眉格式" : "Check page headers"}
                      </span>
                    </div>
                    {activeStage >= 2 && (
                      <span className="px-1.5 py-0.5 rounded bg-[#F0ECE4] text-[#3D6B9E] text-[9px] font-semibold flex items-center gap-1 shrink-0">
                        <FileText size={9} />
                        <span>PDF</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Task 3: Either Blackboard Homework (Act II live) or Default Library Task */}
                {showBoardItems ? (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.97 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      backgroundColor: highlightNewTask
                        ? "rgba(191,59,54,0.08)"
                        : "rgba(191,59,54,0.03)",
                    }}
                    transition={{ type: "spring", stiffness: 310, damping: 24, delay: 0.06 }}
                    className="px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-3.5 h-3.5 rounded-full border-[1.8px] border-[#C76F2E] shrink-0" />
                      <span className="text-[11.5px] font-semibold text-[#1C1B19] truncate">
                        {lang === "zh"
                          ? "高数作业 P112 #3, #5"
                          : "Math HW P112 #3, #5"}
                      </span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded bg-[#C76F2E]/15 text-[#C76F2E] text-[9.5px] font-semibold flex items-center gap-1 shrink-0">
                      <ImageIcon size={9} />
                      <span>{lang === "zh" ? "黑板照" : "Board"}</span>
                    </span>
                  </motion.div>
                ) : (
                  <div className="px-3 py-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-full border-[1.6px] border-[#3D6B9E] shrink-0" />
                      <span className="text-[11.5px] text-[#1C1B19]">
                        {lang === "zh" ? "晚上去图书馆写第三章" : "Draft Ch.3 at library"}
                      </span>
                    </div>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#3D6B9E]" />
                  </div>
                )}
              </div>
            </div>

            {/* Right 5 Cols: Recessed Scratchpad Tray ("随手记" + "理一理") */}
            <div className="col-span-5 rounded-[15px] bg-[#F0ECE4]/75 border border-[#1C1B19]/8 p-2.5 flex flex-col gap-2 overflow-hidden">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-[#1C1B19]/65">
                    {lang === "zh" ? "随手记" : "Quick Notes"}
                  </span>
                  <span className="text-[10px] text-[#1C1B19]/40 tabular-nums">
                    {showBoardItems ? 4 : 3}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-[7px] bg-white border border-[#1C1B19]/9 text-[9.5px] font-medium text-[#1C1B19] flex items-center gap-1">
                  <Sparkles size={9} className="text-[#C76F2E]" />
                  <span>{lang === "zh" ? "理一理" : "Triage"}</span>
                </span>
              </div>

              <div className="rounded-[12px] bg-white border border-[#1C1B19]/8 divide-y divide-[#1C1B19]/6 overflow-hidden">
                {showBoardItems && (
                  <motion.div
                    initial={{ opacity: 0, y: -12 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      backgroundColor: highlightNewTask
                        ? "rgba(62,122,86,0.11)"
                        : "#FFFFFF",
                    }}
                    transition={{ type: "spring", stiffness: 320, damping: 24 }}
                    className="px-2.5 py-2 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-[11px] text-[#1C1B19] leading-snug font-semibold truncate">
                        {lang === "zh"
                          ? "Ch.4 特征值板书"
                          : "Ch.4 Board Notes"}
                      </div>
                      <div className="text-[9.5px] text-[#3E7A56] font-medium">
                        {lang === "zh" ? "原图随附 · 来自微信" : "Photo attached · WeChat"}
                      </div>
                    </div>
                    <BlackboardPhotoCard
                      lang={lang}
                      variant="mini"
                      className="w-[46px] h-[30px]"
                    />
                  </motion.div>
                )}
                {showNewNote && (
                  <motion.div
                    initial={{ opacity: 0, y: -12 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      backgroundColor: highlightNewTask
                        ? "rgba(62,122,86,0.08)"
                        : "#FFFFFF",
                    }}
                    transition={{ type: "spring", stiffness: 320, damping: 24, delay: 0.05 }}
                    className="px-2.5 py-2 space-y-0.5"
                  >
                    <div className="text-[11px] text-[#1C1B19] leading-snug font-semibold">
                      {lang === "zh" ? "买一包浅烘咖啡豆" : "Buy light-roast coffee beans"}
                    </div>
                    <div className="text-[9.5px] text-[#3E7A56] font-medium">
                      {lang === "zh" ? "刚刚 · 来自微信" : "Just now · WeChat"}
                    </div>
                  </motion.div>
                )}
                {(showBoardItems
                  ? [
                      {
                        zh: "周五取楼下快递包裹",
                        en: "Pick up parcel on Friday",
                        tag: "10:15",
                      },
                    ]
                  : [
                      {
                        zh: "周五取楼下快递包裹",
                        en: "Pick up parcel on Friday",
                        tag: "10:15",
                      },
                      {
                        zh: "答辩 PPT 控制在 14 页内",
                        en: "Keep slides under 14 pages",
                        tag: lang === "zh" ? "昨天" : "Yesterday",
                      },
                    ]
                ).map((n) => (
                  <div key={n.en} className="px-2.5 py-2 space-y-0.5">
                    <div className="text-[11px] text-[#1C1B19] leading-snug font-medium">
                      {lang === "zh" ? n.zh : n.en}
                    </div>
                    <div className="text-[9.5px] text-[#1C1B19]/42">{n.tag}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ========================================================================= */
/* 2. AUTHENTIC IPHONE 16 PRO TODAY SCREEN (WorkspaceViews.swift compactPage)*/
/* ========================================================================= */
export function AuthenticIPhoneToday({
  lang,
  profile,
  clock = "24:18",
}: {
  lang: Lang;
  profile: InkCharacterProfile;
  clock?: string;
}) {
  return (
    <div className="w-full h-full flex flex-col justify-between bg-[#F6F4EF] text-[#1C1B19] pt-11 pb-3 px-3.5 relative">
      {/* Status Bar */}
      <div className="absolute top-2.5 inset-x-5 flex items-center justify-between text-[10px] font-semibold text-[#1C1B19]">
        <span className="tabular-nums">9:41</span>
        <div className="flex items-center gap-1">
          <Wifi size={10} />
          <span className="w-4 h-2 rounded-[2px] bg-[#1C1B19] inline-block" />
        </div>
      </div>

      <div className="space-y-2.5">
        {/* ModulePageHeader: Title + Date left, Liquid Glass Focus & Search right */}
        <div className="flex items-center justify-between pt-1">
          <div>
            <div className="text-[21px] font-semibold tracking-tight leading-none">
              {lang === "zh" ? "待办" : "Today"}
            </div>
            <div className="mt-1 text-[10.5px] text-[#1C1B19]/50">
              {lang === "zh" ? "12月1日" : "Dec 1"}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="w-7 h-7 rounded-full liquid-glass flex items-center justify-center">
              <Search size={12} className="text-[#1C1B19]/75" />
            </div>
            {/* Authentic iOS slimCompanionFocusPill (Liquid Glass capsule + green dot) */}
            <div className="px-2.5 h-7 rounded-full liquid-glass flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3E7A56]" />
              <span className="text-[10.5px] font-semibold tabular-nums text-[#1C1B19]">
                {clock}
              </span>
            </div>
          </div>
        </div>

        {/* Authentic White Companion Presence Card (WorkspaceViews.swift lines 637-645) */}
        <div className="rounded-[16px] bg-white border border-[#1C1B19]/9 px-2.5 py-2 flex items-center gap-2.5 shadow-2xs">
          <div className="w-9 h-9 rounded-full bg-[#F6F4EF] border border-[#1C1B19]/8 flex items-center justify-center shrink-0 overflow-hidden">
            <InkCharacterCanvas
              profile={profile}
              pose={{ kind: "waving" }}
              compactBust
              gaze="none"
              surfaceFill="#F6F4EF"
              fps={24}
              className="w-8 h-8"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11.5px] font-semibold text-[#1C1B19] truncate">
              {lang === "zh" ? "今天剩 3 件，稳稳推进" : "3 tasks left today"}
            </div>
            <div className="text-[10px] text-[#1C1B19]/52 truncate">
              {lang === "zh" ? "微信刚同步 2 条新日程" : "2 items synced via WeChat"}
            </div>
          </div>
        </div>

        {/* Filter Pills Row (今日 / 随手记) */}
        <div className="flex items-center gap-1.5 text-[10.5px]">
          <span className="px-2.5 py-1 rounded-full bg-[#1C1B19] text-white font-medium">
            {lang === "zh" ? "今日 4" : "Today 4"}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[#F0ECE4] text-[#1C1B19]/65 font-medium">
            {lang === "zh" ? "随手记 3" : "Notes 3"}
          </span>
          <span className="px-2 py-1 text-[#1C1B19]/45">
            {lang === "zh" ? "已完成" : "Done"}
          </span>
        </div>

        {/* HierarchicalTaskPaperCard */}
        <div className="rounded-[16px] bg-white border border-[#1C1B19]/9 divide-y divide-[#1C1B19]/7 overflow-hidden">
          <div className="px-3 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-3.5 h-3.5 rounded-full border-[1.8px] border-[#BF3B36] shrink-0" />
              <span className="text-[11.5px] font-semibold truncate">
                {lang === "zh" ? "明天 15:00 交开题报告" : "Submit proposal 15:00"}
              </span>
            </div>
            <span className="w-1.5 h-1.5 rounded-full bg-[#BF3B36] shrink-0" />
          </div>

          <div className="px-3 py-2.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MiniRing progress={0.66} size={14} />
                <span className="text-[11.5px] font-semibold">
                  {lang === "zh" ? "开题报告排版核对" : "Proposal formatting"}
                </span>
              </div>
              <span className="text-[10px] text-[#1C1B19]/45 tabular-nums">2/3</span>
            </div>
            <div className="pl-4 relative flex items-center gap-1.5 text-[10.5px]">
              <div className="absolute left-0.5 -top-1 scale-75">
                <InkBranch progress={1} />
              </div>
              <span className="w-3 h-3 rounded-full bg-[#1C1B19] text-white flex items-center justify-center shrink-0">
                <Check size={8} strokeWidth={3} />
              </span>
              <span className="line-through text-[#1C1B19]/40 truncate">
                {lang === "zh" ? "导出 PDF 样张" : "Export PDF proof"}
              </span>
            </div>
            <div className="pl-4 relative flex items-center gap-1.5 text-[10.5px]">
              <div className="absolute left-0.5 -top-1 scale-75">
                <InkBranch progress={1} />
              </div>
              <span className="w-3 h-3 rounded-full border-[1.5px] border-[#3D6B9E] shrink-0" />
              <span className="text-[#1C1B19] truncate">
                {lang === "zh" ? "核对奇偶页眉" : "Verify page headers"}
              </span>
            </div>
          </div>

          <div className="px-3 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-3.5 h-3.5 rounded-full border-[1.6px] border-[#3E7A56] shrink-0" />
              <span className="text-[11.5px] truncate">
                {lang === "zh" ? "买浅烘咖啡豆" : "Buy coffee beans"}
              </span>
            </div>
            <span className="w-1.5 h-1.5 rounded-full bg-[#3E7A56] shrink-0" />
          </div>
        </div>
      </div>

      {/* Bottom iOS 26 Liquid Glass Floating TabBar + Circular + FAB */}
      <div className="flex items-center gap-2 pt-1">
        <div className="flex-1 h-10 rounded-full liquid-glass px-2 flex items-center justify-around text-[9.5px] font-medium">
          <div className="px-2.5 py-1 rounded-full bg-[#1C1B19] text-white flex items-center gap-1">
            <ListTodo size={11} />
            <span>{lang === "zh" ? "待办" : "Today"}</span>
          </div>
          <LayoutGrid size={12.5} className="text-[#1C1B19]/55" />
          <BookOpen size={12.5} className="text-[#1C1B19]/55" />
          <Calendar size={12.5} className="text-[#1C1B19]/55" />
        </div>
        <div className="w-10 h-10 rounded-full liquid-glass flex items-center justify-center text-[#1C1B19] shrink-0">
          <Plus size={16} strokeWidth={2.2} />
        </div>
      </div>
    </div>
  );
}

/* ========================================================================= */
/* 3. AUTHENTIC IPAD PRO M4 TIMETABLE (Larger, Ultra-Crisp WeekTimeline)     */
/* ========================================================================= */
export function AuthenticIPadTimetable({
  lang,
  profile,
  highlightOverride = true,
}: {
  lang: Lang;
  profile: InkCharacterProfile;
  highlightOverride?: boolean;
}) {
  const days =
    lang === "zh"
      ? [
          { d: "周一", n: "1", today: false },
          { d: "周二", n: "2", today: false },
          { d: "周三", n: "3", today: false },
          { d: "周四", n: "4", today: true },
          { d: "周五", n: "5", today: false },
        ]
      : [
          { d: "Mon", n: "1", today: false },
          { d: "Tue", n: "2", today: false },
          { d: "Wed", n: "3", today: false },
          { d: "Thu", n: "4", today: true },
          { d: "Fri", n: "5", today: false },
        ];

  return (
    <div className="w-full h-full flex bg-[#F6F4EF] text-[#1C1B19]">
      {/* Compact iPadOS Sidebar Rail */}
      <div className="w-[46px] bg-[#F0ECE4] border-r border-[#1C1B19]/8 py-3 flex flex-col items-center justify-between shrink-0">
        <div className="space-y-2.5 flex flex-col items-center">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[#1C1B19]/50">
            <ListTodo size={14} />
          </div>
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[#1C1B19]/50">
            <LayoutGrid size={14} />
          </div>
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[#1C1B19]/50">
            <BookOpen size={14} />
          </div>
          <div className="w-7 h-7 rounded-lg bg-[#1C1B19] text-white flex items-center justify-center">
            <Calendar size={14} />
          </div>
        </div>

        <div className="w-7 h-7 rounded-full bg-white border border-[#1C1B19]/10 flex items-center justify-center overflow-hidden">
          <InkCharacterCanvas
            profile={profile}
            pose={{ kind: "sipping" }}
            compactBust
            gaze="none"
            surfaceFill="#FFFFFF"
            fps={20}
            className="w-6 h-6"
          />
        </div>
      </div>

      {/* Main Timetable Surface */}
      <div className="flex-1 p-3.5 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between mb-2.5 shrink-0">
          <div className="flex items-baseline gap-2">
            <span className="text-[16px] font-semibold tracking-tight">
              {lang === "zh" ? "课程" : "Schedule"}
            </span>
            <span className="text-[11px] text-[#1C1B19]/52 font-medium">
              {lang === "zh" ? "2026 春季学期 · 第 8 周" : "Spring 2026 · Week 8"}
            </span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#1C1B19]/10 text-[10px] font-medium text-[#1C1B19]/75">
            {lang === "zh" ? "微信同步" : "Synced"}
          </span>
        </div>

        <div className="flex-1 rounded-[14px] bg-white border border-[#1C1B19]/9 flex flex-col overflow-hidden">
          {/* Day Headings Row */}
          <div className="h-[36px] border-b border-[#1C1B19]/8 grid grid-cols-[34px_1fr_1fr_1fr_1fr_1fr] items-center">
            <span />
            {days.map((item) => (
              <div
                key={item.d}
                className="flex items-center justify-center gap-1 text-[10.5px]"
              >
                <span
                  className={
                    item.today
                      ? "font-semibold text-[#BF3B36]"
                      : "text-[#1C1B19]/58 font-medium"
                  }
                >
                  {item.d}
                </span>
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10.5px] tabular-nums font-semibold ${
                    item.today ? "bg-[#BF3B36] text-white" : "text-[#1C1B19]"
                  }`}
                >
                  {item.n}
                </span>
              </div>
            ))}
          </div>

          {/* 5-Day Time Grid (Crisp 10.5px Course Labels) */}
          <div className="flex-1 grid grid-cols-[34px_1fr_1fr_1fr_1fr_1fr] relative divide-x divide-[#1C1B19]/6">
            <div className="flex flex-col justify-between py-2 text-[9px] text-[#1C1B19]/45 tabular-nums items-center bg-[#FAF8F4]">
              <span>08:00</span>
              <span>10:00</span>
              <span>14:00</span>
              <span>16:00</span>
              <span>18:00</span>
            </div>

            {/* Mon */}
            <div className="p-1">
              <div className="mt-1 rounded-[8px] bg-[#3D6B9E]/14 border-l-[3px] border-[#3D6B9E] p-1.5 text-[#234368]">
                <div className="text-[10.5px] font-semibold leading-tight">
                  {lang === "zh" ? "数据结构" : "Algorithms"}
                </div>
                <div className="text-[9px] opacity-80 mt-0.5">教二 204</div>
              </div>
              <div className="mt-7 rounded-[8px] bg-[#3E7A56]/13 border-l-[3px] border-[#3E7A56] p-1.5 text-[#244E35]">
                <div className="text-[10.5px] font-semibold leading-tight">
                  {lang === "zh" ? "产品设计" : "Product"}
                </div>
                <div className="text-[9px] opacity-80 mt-0.5">设计 401</div>
              </div>
            </div>

            {/* Tue */}
            <div className="p-1">
              <div className="mt-9 rounded-[8px] bg-[#7A4F7D]/13 border-l-[3px] border-[#7A4F7D] p-1.5 text-[#522F55]">
                <div className="text-[10.5px] font-semibold leading-tight">
                  {lang === "zh" ? "设计心理" : "Cog Psych"}
                </div>
                <div className="text-[9px] opacity-80 mt-0.5">博雅 105</div>
              </div>
            </div>

            {/* Wed */}
            <div className="p-1">
              <div className="mt-2 rounded-[8px] bg-[#3E7A56]/14 border-l-[3px] border-[#3E7A56] p-1.5 text-[#244E35]">
                <div className="text-[10.5px] font-semibold leading-tight">
                  {lang === "zh" ? "交互工坊" : "HCI Lab"}
                </div>
                <div className="text-[9px] opacity-80 mt-0.5">设计 402</div>
              </div>
              <div className="mt-6 rounded-[8px] bg-[#3D6B9E]/13 border-l-[3px] border-[#3D6B9E] p-1.5 text-[#234368]">
                <div className="text-[10.5px] font-semibold leading-tight">
                  {lang === "zh" ? "图形学" : "Graphics"}
                </div>
                <div className="text-[9px] opacity-80 mt-0.5">理教 308</div>
              </div>
            </div>

            {/* Thu — Animated Single-Week Override */}
            <div className="p-1 bg-[#BF3B36]/[0.03]">
              <motion.div
                key={String(highlightOverride)}
                initial={{ scale: 0.92 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 320, damping: 22 }}
                className={`mt-14 rounded-[8px] p-1.5 ${
                  highlightOverride
                    ? "bg-[#C76F2E] text-white shadow-sm"
                    : "bg-[#C76F2E]/16 border-l-[3px] border-[#C76F2E] text-[#854516]"
                }`}
              >
                <div className="text-[10.5px] font-semibold leading-tight">
                  {lang === "zh" ? "高等数学" : "Calculus"}
                </div>
                <div className="text-[9px] opacity-95 mt-0.5 font-medium">
                  {highlightOverride
                    ? lang === "zh"
                      ? "302 · 本周调"
                      : "Rm 302 · Adj"
                    : "理教 108"}
                </div>
              </motion.div>
            </div>

            {/* Fri */}
            <div className="p-1">
              <div className="mt-4 rounded-[8px] bg-[#BF3B36]/13 border-l-[3px] border-[#BF3B36] p-1.5 text-[#862420]">
                <div className="text-[10.5px] font-semibold leading-tight">
                  {lang === "zh" ? "论文研讨" : "Seminar"}
                </div>
                <div className="text-[9px] opacity-80 mt-0.5">人文 210</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ========================================================================= */
/* 4. AUTHENTIC APPLE WATCH 45MM FOCUS SCREEN                                */
/* ========================================================================= */
export function AuthenticWatchFocus({
  lang,
  profile,
  clock = "24:18",
  progress = 0.78,
}: {
  lang: Lang;
  profile: InkCharacterProfile;
  clock?: string;
  progress?: number;
}) {
  const circ = 226.2;
  const offset = circ * (1 - progress);

  return (
    <div className="w-full h-full bg-[#09090B] text-white px-2.5 py-3 flex flex-col items-center justify-between">
      <div className="w-full flex items-center justify-between px-1 text-[10px]">
        <span className="text-[#E5C98B] font-semibold">
          {lang === "zh" ? "专注" : "Focus"}
        </span>
        <span className="text-white/60 tabular-nums">9:41</span>
      </div>

      <div className="relative w-[86px] h-[86px] flex items-center justify-center">
        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 84 84">
          <circle
            cx="42"
            cy="42"
            r="36"
            fill="none"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="5"
          />
          <circle
            cx="42"
            cy="42"
            r="36"
            fill="none"
            stroke="#E5C98B"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
          />
        </svg>

        <InkCharacterCanvas
          profile={profile}
          pose={{ kind: "cheering" }}
          compactBust
          dark
          gaze="none"
          surfaceFill="#09090B"
          fps={24}
          className="w-12 h-12"
        />
      </div>

      <div className="text-center">
        <div className="text-[18px] font-semibold tabular-nums leading-none tracking-tight text-white">
          {clock}
        </div>
        <div className="mt-1 text-[10px] text-white/60 truncate max-w-[126px]">
          {lang === "zh" ? "写完第三章" : "Draft Chapter 3"}
        </div>
      </div>
    </div>
  );
}

/* ========================================================================= */
/* 5. AUTHENTIC WECHAT IOS CONVERSATION SCREEN (Scroll-Choreographed!)       */
/* ========================================================================= */
export function AuthenticWeChatScreen({
  lang,
  profile,
  step = 2,
  directorMode = false,
  draftText = "",
  sentFirst = true,
  replyState = "replied", // "none" | "typing" | "replied"
  sentBoardPhoto = false,
  boardReplyState = "none", // "none" | "typing" | "replied"
}: {
  lang: Lang;
  profile: InkCharacterProfile;
  step?: number;
  directorMode?: boolean;
  draftText?: string;
  sentFirst?: boolean;
  replyState?: "none" | "typing" | "replied";
  sentBoardPhoto?: boolean;
  boardReplyState?: "none" | "typing" | "replied";
}) {
  const showFirstBubble = directorMode ? sentFirst && step < 2 : true;
  const showFirstReply = directorMode ? replyState !== "none" && step < 2 : true;
  const isTypingReply = directorMode && replyState === "typing";

  const showBoardBubble = directorMode ? sentBoardPhoto : false;
  const showBoardReply = directorMode ? boardReplyState !== "none" : false;
  const isTypingBoardReply = directorMode && boardReplyState === "typing";

  return (
    <div className="w-full h-full flex flex-col justify-between bg-[#EDEDED] text-[#191919] pt-10 pb-2.5 relative">
      {/* Status Bar */}
      <div className="absolute top-2.5 inset-x-5 flex items-center justify-between text-[10px] font-semibold text-[#191919]">
        <span className="tabular-nums">9:41</span>
        <div className="flex items-center gap-1">
          <Wifi size={10} />
          <span className="w-4 h-2 rounded-[2px] bg-[#191919] inline-block" />
        </div>
      </div>

      {/* WeChat Top Navigation Bar */}
      <div className="h-8 px-3 border-b border-black/8 flex items-center justify-between bg-[#EDEDED] shrink-0">
        <ChevronLeft size={15} className="text-[#191919]" />
        <div className="flex items-center gap-1.5">
          <span className="text-[12.5px] font-semibold">
            {lang === "zh" ? "有事么助手" : "GotPlans"}
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#07C160]" />
        </div>
        <MoreHorizontal size={15} className="text-[#191919]" />
      </div>

      {/* Chat Messages Feed */}
      <div className="flex-1 px-2.5 py-2.5 space-y-2.5 overflow-hidden">
        {/* Timestamp pill */}
        <div className="text-center">
          <span className="text-[9px] text-black/38 px-2 py-0.5 rounded bg-black/[0.04]">
            09:41
          </span>
        </div>

        {/* Beat 0: Sent Message + Live Reply */}
        {showFirstBubble && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 360, damping: 26 }}
            className="space-y-2"
          >
            <div className="flex justify-end">
              <div className="px-2.5 py-2 rounded-[10px] bg-[#95EC69] text-[#191919] text-[10.5px] leading-snug max-w-[178px] font-medium shadow-2xs">
                {lang === "zh"
                  ? "明天下午三点交开题报告，顺便记下买咖啡豆"
                  : "Proposal due 3pm tomorrow, also buy coffee beans"}
              </div>
            </div>

            {showFirstReply && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-1.5"
              >
                <div className="w-6 h-6 rounded-[6px] bg-white border border-black/8 flex items-center justify-center shrink-0 overflow-hidden">
                  <InkCharacterCanvas
                    profile={profile}
                    pose={isTypingReply ? { kind: "thinking" } : { kind: "waving" }}
                    compactBust
                    gaze="none"
                    surfaceFill="#FFFFFF"
                    fps={20}
                    className="w-5.5 h-5.5"
                  />
                </div>
                <div className="px-2.5 py-1.5 rounded-[10px] bg-white text-[10px] leading-snug max-w-[172px] shadow-2xs">
                  {isTypingReply ? (
                    <span className="inline-flex items-center gap-1 py-0.5 text-black/45">
                      <span className="w-1 h-1 rounded-full bg-black/45 animate-bounce" />
                      <span className="w-1 h-1 rounded-full bg-black/45 animate-bounce" />
                      <span className="w-1 h-1 rounded-full bg-black/45 animate-bounce" />
                    </span>
                  ) : (
                    <>
                      <span className="font-semibold text-[#3E7A56]">
                        {lang === "zh" ? "已记好 ✓ " : "Saved ✓ "}
                      </span>
                      {lang === "zh"
                        ? "1 条待办「交开题报告」+ 1 条随手记「买咖啡豆」"
                        : "1 Today task + 1 Quick note"}
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Beat 0.5: Classroom Blackboard Photo → OCR Task & Note (with original photo!) */}
        {showBoardBubble && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 360, damping: 26 }}
            className="space-y-2"
          >
            <div className="flex justify-end">
              <BlackboardPhotoCard lang={lang} variant="chat" className="w-[162px]" />
            </div>

            {showBoardReply && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-1.5"
              >
                <div className="w-6 h-6 rounded-[6px] bg-white border border-black/8 flex items-center justify-center shrink-0 overflow-hidden">
                  <InkCharacterCanvas
                    profile={profile}
                    pose={isTypingBoardReply ? { kind: "thinking" } : { kind: "writing", cadence: 1 }}
                    compactBust
                    gaze="none"
                    surfaceFill="#FFFFFF"
                    fps={20}
                    className="w-5.5 h-5.5"
                  />
                </div>
                <div className="px-2.5 py-1.5 rounded-[10px] bg-white text-[10px] leading-snug max-w-[174px] shadow-2xs">
                  {isTypingBoardReply ? (
                    <span className="inline-flex items-center gap-1 py-0.5 text-black/45">
                      <span className="w-1 h-1 rounded-full bg-black/45 animate-bounce" />
                      <span className="w-1 h-1 rounded-full bg-black/45 animate-bounce" />
                      <span className="w-1 h-1 rounded-full bg-black/45 animate-bounce" />
                    </span>
                  ) : (
                    <>
                      <span className="font-semibold text-[#3E7A56]">
                        {lang === "zh" ? "已整理板书 ✓ " : "Board saved ✓ "}
                      </span>
                      {lang === "zh"
                        ? "高数作业 P112 已加待办，重点记入随手记（附原图）"
                        : "Homework added to Today + notes saved with photo"}
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Beat 1+: Schedule Screenshot Override */}
        {step >= 1 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-1.5"
          >
            <div className="flex justify-end">
              <div className="px-2.5 py-2 rounded-[10px] bg-[#95EC69] text-[10px] max-w-[172px] space-y-1">
                <div className="rounded-[6px] bg-white/90 p-1.5 grid grid-cols-4 gap-1">
                  <span className="h-2.5 rounded-xs bg-[#3D6B9E]/45" />
                  <span className="h-2.5 rounded-xs bg-[#3E7A56]/45" />
                  <span className="h-2.5 rounded-xs bg-[#C76F2E]" />
                  <span className="h-2.5 rounded-xs bg-[#BF3B36]/45" />
                </div>
                <div className="font-semibold">
                  {lang === "zh" ? "周四高数换到 302 教室" : "Thu Math moved to Rm 302"}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-1.5">
              <div className="w-6 h-6 rounded-[6px] bg-white border border-black/8 flex items-center justify-center shrink-0 overflow-hidden">
                <InkCharacterCanvas
                  profile={profile}
                  pose={{ kind: "writing", cadence: 1 }}
                  compactBust
                  gaze="none"
                  surfaceFill="#FFFFFF"
                  fps={20}
                  className="w-5.5 h-5.5"
                />
              </div>
              <div className="px-2.5 py-1.5 rounded-[10px] bg-white text-[10px] leading-snug max-w-[172px]">
                <span className="font-semibold text-[#C76F2E]">
                  {lang === "zh" ? "已调课 ✓ " : "Updated ✓ "}
                </span>
                {lang === "zh" ? "本周四高数已改为 302" : "Thu Calculus → Rm 302"}
              </div>
            </div>
          </motion.div>
        )}

        {/* Beat 2+: PDF Attachment */}
        {step >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-end"
          >
            <div className="px-2.5 py-2 rounded-[10px] bg-white border border-black/6 flex items-center gap-2 max-w-[176px]">
              <div className="w-7 h-8 rounded bg-[#BF3B36] text-white text-[8.5px] font-bold flex items-center justify-center shrink-0">
                PDF
              </div>
              <div className="min-w-0">
                <div className="text-[10.5px] font-medium truncate">
                  {lang === "zh" ? "开题排版规范.pdf" : "Formatting.pdf"}
                </div>
                <div className="text-[9px] text-black/48">1.4 MB · 已关联待办</div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Bottom Input Bar (Reflects live typing draft!) */}
      <div className="px-2.5 pt-1.5 border-t border-black/8 bg-[#F7F7F7] flex items-center gap-1.5">
        <div className="w-6 h-6 rounded-full border border-black/20 flex items-center justify-center shrink-0">
          <Mic size={11} />
        </div>
        <div className="flex-1 h-7 rounded-[6px] bg-white px-2 flex items-center text-[10px] overflow-hidden">
          {draftText ? (
            <span className="text-[#191919] font-medium truncate">
              {draftText}
              <span className="inline-block w-[1.5px] h-3 bg-[#07C160] align-middle ml-0.5 animate-pulse" />
            </span>
          ) : (
            <span className="text-black/38 truncate">
              {lang === "zh" ? "输入消息或按住说话…" : "Type or hold to talk…"}
            </span>
          )}
        </div>
        <div className="w-6 h-6 rounded-full border border-black/20 flex items-center justify-center shrink-0">
          <Plus size={12} />
        </div>
      </div>
    </div>
  );
}
