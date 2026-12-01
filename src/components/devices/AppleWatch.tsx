"use client";

import React from "react";
import watchFrame from "@/assets/devices/apple-watch-45.webp";

interface AppleWatchProps {
  children: React.ReactNode;
  scale?: number;
  className?: string;
  priority?: boolean;
}

/**
 * Photorealistic Apple Watch 45mm (Midnight Aluminum + Solo Loop) hardware frame.
 * Zero parent filter:drop-shadow so Watch OLED digits stay razor-sharp.
 */
export function AppleWatch({
  children,
  scale = 1,
  className = "",
  priority = false,
}: AppleWatchProps) {
  const baseW = 216;
  const baseH = 344;
  const screenLeft = 27.5;
  const screenTop = 74;
  const screenW = 161;
  const screenH = 196;

  return (
    <div
      style={{ width: Math.round(baseW * scale), height: Math.round(baseH * scale) }}
      className={`relative select-none shrink-0 ${className}`}
    >
      {/* Separate Soft Shadow */}
      <div
        aria-hidden="true"
        className="absolute inset-x-[14%] inset-y-[18%] rounded-[40px] shadow-[0_24px_48px_-10px_rgba(20,19,17,0.44)] pointer-events-none"
      />

      <div
        style={{
          width: baseW,
          height: baseH,
          transform: scale === 1 ? undefined : `scale(${scale})`,
          transformOrigin: "top left",
        }}
        className="relative"
      >
        <div
          style={{
            left: screenLeft,
            top: screenTop,
            width: screenW,
            height: screenH,
            borderRadius: 38,
          }}
          className="absolute z-10 overflow-hidden bg-[#09090B]"
        >
          {children}
        </div>

        <img
          src={watchFrame.src}
          alt=""
          aria-hidden="true"
          draggable={false}
          decoding="async"
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          className="absolute inset-0 z-20 w-full h-full object-contain pointer-events-none select-none"
        />
      </div>
    </div>
  );
}
