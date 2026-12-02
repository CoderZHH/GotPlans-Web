"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { CompanionTickerBand } from "@/components/fx/CompanionTickerBand";

const WeChatToPaperScrollScene = dynamic(
  () =>
    import("@/components/home/WeChatToPaperScrollScene").then(
      (m) => m.WeChatToPaperScrollScene
    ),
  {
    ssr: false,
    loading: () => <div className="min-h-[410vh] lg:min-h-[460vh] bg-[#F6F4EF]" aria-hidden="true" />,
  }
);

const FocusDialStudioScene = dynamic(
  () =>
    import("@/components/home/FocusDialStudioScene").then(
      (m) => m.FocusDialStudioScene
    ),
  {
    ssr: false,
    loading: () => <div className="min-h-[820px] bg-[#F6F4EF]" aria-hidden="true" />,
  }
);

const CharacterWorkshopWall = dynamic(
  () =>
    import("@/components/home/CharacterWorkshopWall").then(
      (m) => m.CharacterWorkshopWall
    ),
  {
    ssr: false,
    loading: () => <div className="min-h-[960px] bg-[#F6F4EF]" aria-hidden="true" />,
  }
);

const ObsidianCollectorVault = dynamic(
  () =>
    import("@/components/home/ObsidianCollectorVault").then(
      (m) => m.ObsidianCollectorVault
    ),
  {
    ssr: false,
    loading: () => <div className="min-h-[1200px] bg-[#09090B]" aria-hidden="true" />,
  }
);

/**
 * Progressively mounts each below-the-fold Act just before it scrolls into view,
 * while preserving exact placeholder height so downstream Acts never collapse upward
 * and trigger early during initial load.
 */
function LazySection({
  children,
  minHeightClass,
  bgClass = "bg-[#F6F4EF]",
  forceMount = false,
  armed = true,
  rootMargin = "450px 0px",
  id,
}: {
  children: React.ReactNode;
  minHeightClass: string;
  bgClass?: string;
  forceMount?: boolean;
  armed?: boolean;
  rootMargin?: string;
  id?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(forceMount);

  useEffect(() => {
    if (forceMount) {
      setMounted(true);
      return;
    }
    if (!armed || mounted) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setMounted(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMounted(true);
          io.disconnect();
        }
      },
      { rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [armed, forceMount, mounted, rootMargin]);

  return (
    <div
      ref={ref}
      id={mounted ? undefined : id}
      className={mounted ? undefined : `${minHeightClass} ${bgClass}`}
    >
      {mounted ? children : null}
    </div>
  );
}

export function BelowFoldHome() {
  const [mountAll, setMountAll] = useState(false);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    // Arm below-the-fold lazy loading as soon as user starts scrolling or browser goes idle
    const arm = () => setArmed(true);
    window.addEventListener("scroll", arm, { passive: true, once: true });
    const timer = window.setTimeout(arm, 800);

    const checkHash = () => {
      if (window.location.hash) {
        setArmed(true);
        setMountAll(true);
      }
    };
    checkHash();
    window.addEventListener("hashchange", checkHash);

    return () => {
      window.removeEventListener("scroll", arm);
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", checkHash);
    };
  }, []);

  return (
    <>
      <LazySection
        minHeightClass="min-h-[410vh] lg:min-h-[460vh]"
        armed={armed}
        forceMount={mountAll}
        rootMargin="600px 0px"
      >
        <WeChatToPaperScrollScene />
      </LazySection>

      <LazySection
        minHeightClass="min-h-[880px]"
        armed={armed}
        forceMount={mountAll}
        rootMargin="600px 0px"
      >
        <CompanionTickerBand
          direction={1}
          seedOffset={7}
          tagsZh={["转动表盘专注", "灵动岛倒计时", "手表同步", "日间与夜间", "原生 120Hz", "iCloud 同步"]}
          tagsEn={["Focus Clock Dial", "Dynamic Island", "Watch Sync", "Day & Night", "Native 120Hz", "iCloud Sync"]}
        />
        <FocusDialStudioScene />
      </LazySection>

      <LazySection
        minHeightClass="min-h-[1020px]"
        armed={armed}
        forceMount={mountAll}
        rootMargin="600px 0px"
      >
        <CompanionTickerBand
          direction={-1}
          seedOffset={14}
          tagsZh={["按名字生成形象", "16 种造型", "自由搭配穿搭", "摸头互动", "全端陪伴"]}
          tagsEn={["Name-Seeded Avatar", "16 Characters", "Custom Outfits", "Interactive Buddy", "Always With You"]}
        />
        <CharacterWorkshopWall />
      </LazySection>

      <LazySection
        id="download"
        minHeightClass="min-h-[1200px]"
        bgClass="bg-[#09090B]"
        armed={armed}
        forceMount={mountAll}
        rootMargin="600px 0px"
      >
        <CompanionTickerBand
          direction={1}
          dark
          seedOffset={19}
          tagsZh={["7 天免费试用", "¥6 一次买断", "无订阅", "Mac & iPhone 通用", "专属编号黑卡"]}
          tagsEn={["7-Day Free Trial", "¥6 One-Time", "No Subscription", "Mac & iPhone", "Numbered Black Card"]}
        />
        <ObsidianCollectorVault />
      </LazySection>
    </>
  );
}
