"use client";

import React from "react";
import ipadFrame from "@/assets/devices/ipad-pro-11.webp";

interface IPadProps {
  children: React.ReactNode;
  scale?: number;
  className?: string;
  priority?: boolean;
}

/**
 * Photorealistic Apple iPad Pro 11" M4 (Space Black, Landscape) hardware frame.
 * Zero parent filter:drop-shadow so timetable typography stays 100% sharp.
 */
export function IPad({
  children,
  scale = 1,
  className = "",
  priority = false,
}: IPadProps) {
  const baseW = 520;
  const baseH = 371;
  const screenLeft = 19;
  const screenTop = 19;
  const screenW = 482;
  const screenH = 333;

  return (
    <div
      style={{ width: Math.round(baseW * scale), height: Math.round(baseH * scale) }}
      className={`relative select-none shrink-0 ${className}`}
    >
      {/* Separate Ambient Hardware Shadow */}
      <div
        aria-hidden="true"
        className="absolute inset-[2%] rounded-[24px] shadow-[0_26px_54px_-14px_rgba(20,19,17,0.36)] pointer-events-none"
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
            borderRadius: 16,
          }}
          className="absolute z-10 overflow-hidden bg-[#F6F4EF]"
        >
          {children}
        </div>

        <img
          src={ipadFrame.src}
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
