"use client";

import React from "react";
import iphoneFrame from "@/assets/devices/iphone-16-pro.webp";

interface IPhoneProps {
  children: React.ReactNode;
  island?: React.ReactNode;
  scale?: number;
  className?: string;
  priority?: boolean;
}

/**
 * Photorealistic Apple iPhone 16 Pro (Black Titanium) hardware frame.
 * Zero parent filter:drop-shadow so inner OLED UI renders razor-sharp on Retina displays.
 */
export function IPhone({
  children,
  island,
  scale = 1,
  className = "",
  priority = false,
}: IPhoneProps) {
  const baseW = 274;
  const baseH = 550;
  const screenLeft = 19;
  const screenTop = 18.5;
  const screenW = 236.5;
  const screenH = 513;

  return (
    <div
      style={{ width: Math.round(baseW * scale), height: Math.round(baseH * scale) }}
      className={`relative select-none shrink-0 ${className}`}
    >
      {/* Separate Ambient Hardware Shadow */}
      <div
        aria-hidden="true"
        className="absolute inset-[5%] rounded-[44px] shadow-[0_28px_60px_-14px_rgba(20,19,17,0.42)] pointer-events-none"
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
        {/* Inner OLED Screen Content */}
        <div
          style={{
            left: screenLeft,
            top: screenTop,
            width: screenW,
            height: screenH,
            borderRadius: 36,
          }}
          className="absolute z-10 overflow-hidden bg-[#F6F4EF]"
        >
          {children}
        </div>

        {/* Photorealistic Brushed Black Titanium Bezel + Dynamic Island */}
        <img
          src={iphoneFrame.src}
          alt=""
          aria-hidden="true"
          draggable={false}
          decoding="async"
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          className="absolute inset-0 z-20 w-full h-full object-contain pointer-events-none select-none"
        />

        {island && (
          <div
            style={{ top: 25.5 }}
            className="absolute inset-x-0 z-30 flex justify-center pointer-events-none"
          >
            {island}
          </div>
        )}
      </div>
    </div>
  );
}
