"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  MotionValue,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useVelocity,
} from "motion/react";
import { Heart, Shuffle } from "lucide-react";
import { InkCharacterCanvas } from "@/components/InkCharacterCanvas";
import { useSite } from "@/components/SiteContext";
import {
  characterFromSeed,
  DEFAULT_CHARACTER_PROFILE,
  InkCharacterCatalog,
  InkCharacterPose,
  InkCharacterProfile,
} from "@/lib/ink-character/types";

type SlotKey =
  | "speciesID"
  | "outfitID"
  | "headwearID"
  | "expressionID"
  | "deskItemID";

const WALL_SEEDS = [
  "有事么", "小满", "阿青", "Momo", "Leo", "豆豆",
  "Kiki", "阿杰", "Nana", "小鹿", "Coco", "橙子",
  "Mia", "June", "Ryan", "糖糖", "Ivy", "小北",
  "Hugo", "栗子", "Yuki", "阿七", "Luna", "Sam",
  "星河", "Ollie", "阿柚", "Ben", "小雨", "Zoe",
  "团子", "Haru", "知夏", "Finn", "年糕", "Vera",
];

const SHUFFLE_SEEDS = [
  "小满", "Momo", "阿柚", "Luna", "豆豆", "Kiki", "星河", "栗子", "Haru", "知夏",
];

const WALL_POSES: InkCharacterPose[] = [
  { kind: "working" },
  { kind: "sipping" },
  { kind: "writing", cadence: 1 },
  { kind: "idle" },
  { kind: "thinking" },
  { kind: "waving" },
  { kind: "stretching" },
  { kind: "cheering" },
];

const CLICK_CYCLE: InkCharacterPose[] = [
  { kind: "waving" },
  { kind: "cheering" },
  { kind: "stretching" },
  { kind: "sipping" },
  { kind: "writing", cadence: 1 },
  { kind: "thinking" },
];

const STRIPS: {
  key: SlotKey;
  compact: boolean;
  items: { id: string }[];
}[] = [
  { key: "speciesID", compact: true, items: InkCharacterCatalog.species },
  { key: "outfitID", compact: false, items: InkCharacterCatalog.outfits },
  { key: "headwearID", compact: true, items: InkCharacterCatalog.headwear },
  { key: "expressionID", compact: true, items: InkCharacterCatalog.expressions },
  { key: "deskItemID", compact: false, items: InkCharacterCatalog.deskItems },
];

interface WallCardItem {
  idx: number;
  profile: InkCharacterProfile;
  pose: InkCharacterPose;
  bg: string;
  dark: boolean;
}

function wrapRange(min: number, max: number, v: number): number {
  const range = max - min;
  if (range <= 0) return min;
  return ((((v - min) % range) + range) % range) + min;
}

function WallColumn({
  cards,
  dir,
  scrollVelocity,
  className = "",
}: {
  cards: WallCardItem[];
  dir: 1 | -1;
  scrollVelocity: MotionValue<number>;
  className?: string;
}) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const halfHeightRef = useRef(0);
  const offsetRef = useRef(0);
  const y = useMotionValue(0);

  useEffect(() => {
    const measure = () => {
      if (!listRef.current) return;
      const h = listRef.current.scrollHeight / 2;
      if (h > 0) {
        halfHeightRef.current = h;
        offsetRef.current = dir === 1 ? -h * 0.5 : 0;
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [dir]);

  useAnimationFrame((_, delta) => {
    const half = halfHeightRef.current;
    if (half <= 0) return;
    const dt = Math.min(delta, 50) / 1000;
    const speed = 30 + Math.min(Math.abs(scrollVelocity.get()) * 0.2, 480);
    offsetRef.current += dir * speed * dt;
    y.set(wrapRange(-half, 0, offsetRef.current));
  });

  const doubled = useMemo(() => [...cards, ...cards], [cards]);

  return (
    <div className={`w-[168px] sm:w-[192px] shrink-0 ${className}`}>
      <motion.div
        ref={listRef}
        style={{ y }}
        className="flex flex-col gap-3.5 will-change-transform"
      >
        {doubled.map((card, i) => (
          <div
            key={`${card.idx}-${i}`}
            style={{ backgroundColor: card.bg }}
            className="w-full aspect-square rounded-[28px] border border-[#1C1B19]/10 shadow-sm flex items-center justify-center overflow-hidden"
          >
            <InkCharacterCanvas
              profile={card.profile}
              pose={card.pose}
              dark={card.dark}
              surfaceFill={card.bg}
              fps={20}
              reactive
              className="w-[86%] h-[86%]"
            />
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export function CharacterWorkshopWall() {
  const { lang, profile, setProfile } = useSite();
  const [pose, setPose] = useState<InkCharacterPose>({ kind: "working" });
  const [petIntensity, setPetIntensity] = useState(0);
  const [hearts, setHearts] = useState<{ id: number; xOffset: number }[]>([]);
  const [seedInput, setSeedInput] = useState(profile.seedName);

  const lastXRef = useRef<number | null>(null);
  const heartSeqRef = useRef(0);
  const shuffleIdxRef = useRef(0);
  const clickIdxRef = useRef(0);
  const petDecayRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);

  const rawPX = useMotionValue(0);
  const rawPY = useMotionValue(0);
  const wallX = useSpring(rawPX, { stiffness: 90, damping: 24 });
  const wallY = useSpring(rawPY, { stiffness: 90, damping: 24 });

  useEffect(() => {
    return () => {
      if (petDecayRef.current) clearTimeout(petDecayRef.current);
    };
  }, []);

  const columns = useMemo(() => {
    const items: WallCardItem[] = WALL_SEEDS.map((seed, idx) => {
      const p =
        idx === 0 || idx === 13
          ? DEFAULT_CHARACTER_PROFILE
          : characterFromSeed(seed);
      const isDark = idx % 6 === 5;
      const bg = isDark ? "#18181B" : idx % 3 === 1 ? "#F0ECE4" : "#FFFFFF";
      return {
        idx,
        profile: p,
        pose: WALL_POSES[idx % WALL_POSES.length],
        bg,
        dark: isDark,
      };
    });

    const baseCols = [
      items.slice(0, 6),
      items.slice(6, 12),
      items.slice(12, 18),
      items.slice(18, 24),
      items.slice(24, 30),
      items.slice(30, 36),
    ];
    return [...baseCols, ...baseCols, baseCols[0], baseCols[1]];
  }, []);

  const handleCanvasMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relY = (e.clientY - rect.top) / rect.height;
    if (relY <= 0.56) {
      if (lastXRef.current !== null && Math.abs(e.clientX - lastXRef.current) > 3) {
        setPose({ kind: "petted" });
        setPetIntensity((v) => Math.min(1, v + 0.16));

        heartSeqRef.current += 1;
        if (heartSeqRef.current % 4 === 0) {
          const id = heartSeqRef.current;
          const xOffset = ((id * 37) % 80) - 40;
          setHearts((prev) => [...prev.slice(-4), { id, xOffset }]);
          setTimeout(() => {
            setHearts((prev) => prev.filter((h) => h.id !== id));
          }, 950);
        }

        if (petDecayRef.current) clearTimeout(petDecayRef.current);
        petDecayRef.current = setTimeout(() => {
          setPetIntensity(0);
          setPose((curr) => (curr.kind === "petted" ? { kind: "working" } : curr));
        }, 850);
      }
    }
    lastXRef.current = e.clientX;
  };

  const handleCharacterClick = () => {
    clickIdxRef.current = (clickIdxRef.current + 1) % CLICK_CYCLE.length;
    setPose(CLICK_CYCLE[clickIdxRef.current]);
  };

  const handleSeedChange = (raw: string) => {
    setSeedInput(raw);
    if (raw.trim().length > 0) {
      setProfile(characterFromSeed(raw));
      setPose({ kind: "waving" });
    }
  };

  const handleShuffle = () => {
    const nextSeed = SHUFFLE_SEEDS[shuffleIdxRef.current % SHUFFLE_SEEDS.length];
    shuffleIdxRef.current += 1;
    setSeedInput(nextSeed);
    setProfile(characterFromSeed(nextSeed));
    setPose({ kind: "cheering" });
  };

  const handlePickSlot = (key: SlotKey, id: string) => {
    setProfile((prev) => ({ ...prev, [key]: id }));
    setPose({ kind: "cheering" });
    setTimeout(() => {
      setPose((curr) => (curr.kind === "cheering" ? { kind: "working" } : curr));
    }, 750);
  };

  return (
    <section
      id="workshop"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        rawPX.set(((e.clientX - rect.left) / rect.width - 0.5) * -36);
        rawPY.set(((e.clientY - rect.top) / rect.height - 0.5) * -28);
      }}
      onPointerLeave={() => {
        rawPX.set(0);
        rawPY.set(0);
      }}
      className="relative py-20 sm:py-28 overflow-hidden bg-[#EAE6DD]"
    >
      {/* Full-Bleed 14-Column Tilted Opposite-Scrolling Character Wall with Optical Shallow Depth-of-Field */}
      <motion.div
        style={{ x: wallX, y: wallY }}
        className="absolute -inset-[22%] flex items-start justify-center gap-3.5 -rotate-12 blur-[2.2px] opacity-72 scale-[1.02]"
      >
        {columns.map((col, colIdx) => (
          <WallColumn
            key={colIdx}
            cards={col}
            dir={colIdx % 2 === 0 ? -1 : 1}
            scrollVelocity={scrollVelocity}
            className={colIdx >= 3 ? "hidden md:block" : ""}
          />
        ))}
      </motion.div>
      {/* Subtle Radial Focus Vignette so Foreground Studio Sheet Pops Crisp */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 64% 68% at 50% 50%, rgba(234,230,221,0.48) 0%, rgba(234,230,221,0.12) 70%, rgba(234,230,221,0.28) 100%)",
        }}
      />

      {/* Foreground Character Studio Card */}
      <div className="relative z-10 max-w-[1160px] mx-auto px-4 sm:px-8">
        <div className="paper-sheet rounded-[36px] p-6 sm:p-10 shadow-[0_32px_90px_-24px_rgba(28,27,25,0.36)] grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left 5 Cols: Pure Clean Petting Portrait (Removed confusing 25:00/macOS chips!) */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div
              data-cursor="pet"
              onPointerMove={handleCanvasMove}
              onPointerLeave={() => {
                lastXRef.current = null;
              }}
              onClick={handleCharacterClick}
              className="w-full aspect-square max-w-[240px] sm:max-w-[360px] rounded-[28px] sm:rounded-[30px] bg-[#F6F4EF] border border-[#1C1B19]/10 flex flex-col items-center justify-center relative cursor-pointer select-none overflow-hidden"
            >
              <AnimatePresence>
                {hearts.map((h) => (
                  <motion.div
                    key={h.id}
                    initial={{ opacity: 0.95, y: -20, x: h.xOffset, scale: 0.7 }}
                    animate={{ opacity: 0, y: -110, x: h.xOffset * 1.3, scale: 1.15 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.85, ease: "easeOut" }}
                    className="absolute top-1/3 z-20 text-[#BF3B36] pointer-events-none"
                  >
                    <Heart size={18} fill="#BF3B36" strokeWidth={0} />
                  </motion.div>
                ))}
              </AnimatePresence>

              <InkCharacterCanvas
                profile={profile}
                pose={pose}
                petIntensity={petIntensity}
                gaze="local"
                leanToPointer
                fps={60}
                surfaceFill="#F6F4EF"
                className="w-[84%] h-[84%] relative z-10"
              />
            </div>
          </div>

          {/* Right 7 Cols: Name-Seeded Avatar Generator + Click-Only Wardrobe */}
          <div className="lg:col-span-7 space-y-5 min-w-0">
            <div>
              <h2
                style={{ fontSize: "clamp(28px, 4vw, 52px)", letterSpacing: "-0.04em" }}
                className="font-semibold leading-[1.08] text-[#1C1B19]"
              >
                {lang === "zh" ? (
                  <>
                    输入你的名字，
                    <br />
                    生成专属形象。
                  </>
                ) : (
                  "Type your name. Meet your buddy."
                )}
              </h2>
              <p className="mt-2 text-[15.5px] sm:text-[17px] text-[#1C1B19]/58 tracking-tight">
                {lang === "zh"
                  ? "你的名字决定独一无二的初始小人，也可以点击下方自由搭配。"
                  : "Every name generates a unique character—click any piece below to customize."}
              </p>
            </div>

            {/* Name-Seed Input (100% same deterministic hash algorithm as inside the iOS/macOS app!) */}
            <div className="flex items-center gap-2.5">
              <input
                type="text"
                value={seedInput}
                onChange={(e) => handleSeedChange(e.target.value)}
                placeholder={
                  lang === "zh"
                    ? "输入你的名字或昵称试试…"
                    : "Enter your name or nickname…"
                }
                className="flex-1 px-4 py-2.5 rounded-2xl bg-[#F6F4EF] border border-[#1C1B19]/12 focus:border-[#1C1B19] focus:outline-none text-[15px] text-[#1C1B19] placeholder:text-[#1C1B19]/38 transition-colors"
              />
              <button
                type="button"
                onClick={handleShuffle}
                aria-label="Randomize avatar"
                className="h-[44px] px-4 rounded-2xl bg-[#1C1B19] text-[#F6F4EF] text-[13.5px] font-medium flex items-center gap-1.5 hover:opacity-90 active:scale-95 transition-all cursor-pointer shrink-0"
              >
                <Shuffle size={14} />
                <span>{lang === "zh" ? "换一个" : "Random"}</span>
              </button>
            </div>

            {/* 5 Click-Only Visual Wardrobe Strips (Hover only scales slightly, Click commits change!) */}
            <div className="space-y-2.5">
              {STRIPS.map((strip) => (
                <div
                  key={strip.key}
                  className="flex items-center gap-2 overflow-x-auto py-1 px-1 mask-fade-x no-scrollbar"
                >
                  {strip.items.map((opt) => {
                    const selected = profile[strip.key] === opt.id;
                    const previewProfile: InkCharacterProfile = {
                      ...profile,
                      [strip.key]: opt.id,
                    };
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handlePickSlot(strip.key, opt.id)}
                        aria-label={opt.id}
                        className={`w-[58px] h-[58px] shrink-0 rounded-2xl bg-white border border-[#1C1B19]/10 flex items-center justify-center overflow-hidden cursor-pointer transition-transform hover:scale-105 active:scale-95 ${
                          selected
                            ? "ring-2 ring-[#1C1B19] bg-[#F6F4EF]"
                            : "hover:border-[#1C1B19]/30"
                        }`}
                      >
                        <InkCharacterCanvas
                          profile={previewProfile}
                          pose={{ kind: "idle" }}
                          compactBust={strip.compact}
                          surfaceFill={selected ? "#F6F4EF" : "#FFFFFF"}
                          gaze="none"
                          fps={0}
                          className="w-12 h-12 pointer-events-none"
                        />
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
