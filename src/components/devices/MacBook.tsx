"use client";

import React from "react";
import macFrame from "@/assets/devices/macbook-pro-14.webp";

interface MacBookProps {
  children: React.ReactNode;
  scale?: number;
  className?: string;
  priority?: boolean;
}

/**
 * Photorealistic Apple MacBook Pro 14" (Space Black) hardware frame.
 * Zero parent filter:drop-shadow so inner HTML/SVG/Canvas UI renders at crisp native Retina DPI.
 */
export function MacBook({
  children,
  scale = 1,
  className = "",
  priority = false,
}: MacBookProps) {
  const baseW = 800;
  const baseH = 484;
  const screenLeft = 81.5;
  const screenTop = 11.5;
  const screenW = 637;
  const screenH = 414.5;

  return (
    <div
      style={{ width: Math.round(baseW * scale), height: Math.round(baseH * scale) }}
      className={`relative select-none shrink-0 ${className}`}
    >
      {/* Separate Soft Ground Shadow Layer (never rasterizes inner screen UI!) */}
      <div
        aria-hidden="true"
        className="absolute -bottom-3 inset-x-[4%] h-7 rounded-full bg-[#1C1B19]/24 blur-xl pointer-events-none"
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
        {/* Inner Display Layer */}
        <div
          style={{
            left: screenLeft,
            top: screenTop,
            width: screenW,
            height: screenH,
            borderRadius: "10px 10px 2px 2px",
          }}
          className="absolute z-10 overflow-hidden bg-[#F6F4EF]"
        >
          {children}
        </div>

        {/* Photorealistic Space Black Unibody Frame + Camera Notch Overlay */}
        <img
          src={macFrame.src}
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
