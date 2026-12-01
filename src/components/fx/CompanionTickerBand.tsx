"use client";

import React, { useEffect, useMemo, useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useVelocity,
} from "motion/react";
import { InkCharacterCanvas } from "@/components/InkCharacterCanvas";
import { useSite } from "@/components/SiteContext";
import { characterFromSeed, InkCharacterProfile } from "@/lib/ink-character/types";

interface TickerBandProps {
  direction?: 1 | -1;
  dark?: boolean;
  seedOffset?: number;
  tagsZh?: string[];
  tagsEn?: string[];
}

const ALL_SEEDS = [
  "小满", "阿青", "Momo", "Leo", "豆豆", "Kiki", "Nana", "小鹿",
  "Coco", "橙子", "Mia", "June", "糖糖", "Ivy", "小北", "栗子",
  "Yuki", "Luna", "星河", "阿柚", "小雨", "Zoe", "团子", "Haru",
];

function wrapRange(min: number, max: number, v: number): number {
  const r = max - min;
  if (r <= 0) return min;
  return ((((v - min) % r) + r) % r) + min;
}

/**
 * Kinetic companion avatar ribbon dividing major sections.
 * Glides seamlessly left/right, accelerates with scroll velocity, and companions wave on hover.
 */
export function CompanionTickerBand({
  direction = -1,
  dark = false,
  seedOffset = 0,
  tagsZh = ["发个微信", "自动排待办", "单周调课", "全端同步", "按名生成形象", "¥6 一次买断"],
  tagsEn = ["WeChat Sync", "Auto Tasks", "Smart Schedule", "All Apple Devices", "Name-Seeded Avatar", "¥6 One-Time"],
}: TickerBandProps) {
  const { lang } = useSite();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const halfWidthRef = useRef(0);
  const offsetRef = useRef(0);
  const x = useMotionValue(0);

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);

  const items = useMemo(() => {
    const labels = lang === "zh" ? tagsZh : tagsEn;
    return Array.from({ length: 12 }, (_, i) => {
      const seed = ALL_SEEDS[(i + seedOffset) % ALL_SEEDS.length];
      const profile: InkCharacterProfile = characterFromSeed(seed);
      return {
        key: `${seed}-${i}`,
        profile,
        label: labels[i % labels.length],
        accent: i % 3 === 0 ? "#BF3B36" : i % 3 === 1 ? "#3E7A56" : "#3D6B9E",
      };
    });
  }, [lang, seedOffset, tagsZh, tagsEn]);

  const doubled = useMemo(() => [...items, ...items], [items]);

  useEffect(() => {
    const measure = () => {
      if (!trackRef.current) return;
      const half = trackRef.current.scrollWidth / 2;
      if (half > 0) {
        halfWidthRef.current = half;
        offsetRef.current = direction === 1 ? -half * 0.5 : 0;
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [direction, items]);

  useAnimationFrame((_, delta) => {
    const half = halfWidthRef.current;
    if (half <= 0) return;
    const dt = Math.min(delta, 50) / 1000;
    const speed = 42 + Math.min(Math.abs(scrollVelocity.get()) * 0.2, 420);
    offsetRef.current += direction * speed * dt;
    x.set(wrapRange(-half, 0, offsetRef.current));
  });

  return (
    <div
      className={`w-full overflow-hidden py-3.5 border-y select-none ${
        dark
          ? "bg-[#111114] border-white/10 text-white/75"
          : "bg-[#F0ECE4] border-[#1C1B19]/10 text-[#1C1B19]/75"
      }`}
    >
      <motion.div
        ref={trackRef}
        style={{ x }}
        className="flex items-center gap-5 w-max will-change-transform"
      >
        {doubled.map((item, idx) => (
          <div
            key={`${item.key}-${idx}`}
            className="flex items-center gap-3.5 shrink-0"
          >
            <div
              className={`w-11 h-11 rounded-2xl border flex items-center justify-center overflow-hidden ${
                dark
                  ? "bg-[#18181B] border-white/12"
                  : "bg-white border-[#1C1B19]/10 shadow-2xs"
              }`}
            >
              <InkCharacterCanvas
                profile={item.profile}
                pose={idx % 2 === 0 ? { kind: "waving" } : { kind: "idle" }}
                compactBust
                dark={dark}
                reactive
                surfaceFill={dark ? "#18181B" : "#FFFFFF"}
                fps={20}
                className="w-9.5 h-9.5"
              />
            </div>

            <span className="text-[13.5px] font-medium tracking-tight whitespace-nowrap">
              {item.label}
            </span>

            <span
              style={{ backgroundColor: item.accent }}
              className="w-1.5 h-1.5 rounded-full opacity-70 ml-1"
            />
          </div>
        ))}
      </motion.div>
    </div>
  );
}
