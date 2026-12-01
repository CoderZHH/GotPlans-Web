"use client";

import React, { useEffect, useRef } from "react";
import { drawInkCharacter } from "@/lib/ink-character/painter";
import { InkCharacterPose, InkCharacterProfile } from "@/lib/ink-character/types";

interface RippleEvent {
  x: number;
  y: number;
  t: number;
}

interface CanvasInstance {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  visible: boolean;
  dirty: boolean;
  lastDrawAt: number;
  blinkOffset: number;
  timeOffset: number;
  cssW: number;
  cssH: number;
  rect: DOMRect | null;
  getProps: () => {
    profile: InkCharacterProfile;
    pose: InkCharacterPose;
    compactBust: boolean;
    dark: boolean;
    surfaceFill?: string;
    petIntensity: number;
    extraTiltDegrees: number;
    gaze: "local" | "none";
    fps: number;
    reactive: boolean;
    leanToPointer: boolean;
  };
}

const instances = new Set<CanvasInstance>();
let rafId = 0;
let listenersAttached = false;
let observer: IntersectionObserver | null = null;
let wakeUntil = 0;
let wasSleeping = false;

const pointerState = {
  x: -9999,
  y: -9999,
  active: false,
  lastMoveAt: 0,
};

const ripples: RippleEvent[] = [];

function ensureGlobalListeners() {
  if (typeof window === "undefined" || listenersAttached) return;
  listenersAttached = true;
  const now = performance.now();
  pointerState.lastMoveAt = now;

  window.addEventListener(
    "pointermove",
    (e) => {
      const t = performance.now();
      pointerState.x = e.clientX;
      pointerState.y = e.clientY;
      pointerState.active = true;
      pointerState.lastMoveAt = t;
      if (wasSleeping) {
        wakeUntil = t + 1200;
        wasSleeping = false;
      }
    },
    { passive: true }
  );

  window.addEventListener(
    "pointerdown",
    (e) => {
      const t = performance.now();
      pointerState.x = e.clientX;
      pointerState.y = e.clientY;
      pointerState.active = true;
      pointerState.lastMoveAt = t;
      ripples.push({ x: e.clientX, y: e.clientY, t });
      if (ripples.length > 5) ripples.shift();
    },
    { passive: true }
  );

  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        for (const inst of instances) {
          if (inst.canvas === entry.target) {
            inst.visible = entry.isIntersecting;
            if (inst.visible) {
              inst.rect = inst.canvas.getBoundingClientRect();
              inst.dirty = true;
            }
          }
        }
      }
    },
    { rootMargin: "200px" }
  );
}

function tick(now: number) {
  const isSleeping = now - pointerState.lastMoveAt > 7000;
  if (isSleeping) wasSleeping = true;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  for (const inst of instances) {
    if (!inst.visible) continue;
    const p = inst.getProps();

    // fps === 0 -> draw only when dirty or CSS size changed
    const minInterval = p.fps > 0 ? 1000 / p.fps : Infinity;
    if (!inst.dirty && now - inst.lastDrawAt < minInterval) continue;

    const rect = inst.canvas.getBoundingClientRect();
    inst.rect = rect;
    if (rect.width <= 1 || rect.height <= 1) continue;

    if (
      Math.abs(rect.width - inst.cssW) > 0.5 ||
      Math.abs(rect.height - inst.cssH) > 0.5 ||
      inst.canvas.width !== Math.round(rect.width * dpr) ||
      inst.canvas.height !== Math.round(rect.height * dpr)
    ) {
      inst.cssW = rect.width;
      inst.cssH = rect.height;
      inst.canvas.width = Math.round(rect.width * dpr);
      inst.canvas.height = Math.round(rect.height * dpr);
    }

    inst.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Local cursor gaze & lean
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const dx = pointerState.active ? pointerState.x - cx : 0;
    const dy = pointerState.active ? pointerState.y - cy : 0;

    const gazeOverride =
      p.gaze === "local" && pointerState.active
        ? {
            x: 3.2 * Math.tanh(dx / 220),
            y: 2.4 * Math.tanh(dy / 220),
          }
        : null;

    let extraTilt = p.extraTiltDegrees;
    if (p.leanToPointer && pointerState.active) {
      extraTilt += Math.max(-7, Math.min(7, dx / 60));
    }

    let effectivePose = p.pose;
    if (p.reactive) {
      const inside =
        pointerState.active &&
        pointerState.x >= rect.left &&
        pointerState.x <= rect.right &&
        pointerState.y >= rect.top &&
        pointerState.y <= rect.bottom;

      if (inside) {
        effectivePose = { kind: "waving" };
      } else {
        // Check ripple shockwave hit
        let rippleHit = false;
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          const dist = Math.hypot(cx - rp.x, cy - rp.y);
          if (dist < 520) {
            const waveStart = rp.t + dist * 0.9;
            if (now >= waveStart && now <= waveStart + 1300) {
              rippleHit = true;
              break;
            }
          }
        }
        if (rippleHit) {
          effectivePose = { kind: "cheering" };
        } else if (isSleeping) {
          effectivePose = { kind: "dozing" };
        } else if (now < wakeUntil) {
          effectivePose = { kind: "waving" };
        }
      }
    }

    const animT = (now + inst.timeOffset) / 1000;
    const blink = ((animT + inst.blinkOffset) % 4.4) > 4.26;

    drawInkCharacter(inst.ctx, rect.width, rect.height, {
      profile: p.profile,
      pose: effectivePose,
      compactBust: p.compactBust,
      dark: p.dark,
      surfaceFill: p.surfaceFill,
      animationTime: p.fps === 0 ? 0 : animT,
      gazeOverride,
      petIntensity: p.petIntensity,
      extraTiltDegrees: extraTilt,
      blink: p.fps === 0 ? false : blink,
    });

    inst.lastDrawAt = now;
    inst.dirty = false;
  }

  if (instances.size > 0) {
    rafId = requestAnimationFrame(tick);
  } else {
    rafId = 0;
  }
}

function startTickerIfNeeded() {
  if (!rafId && instances.size > 0) {
    rafId = requestAnimationFrame(tick);
  }
}

export interface InkCharacterCanvasProps {
  profile: InkCharacterProfile;
  pose?: InkCharacterPose;
  compactBust?: boolean;
  dark?: boolean;
  surfaceFill?: string;
  petIntensity?: number;
  extraTiltDegrees?: number;
  gaze?: "local" | "none";
  fps?: number;
  reactive?: boolean;
  leanToPointer?: boolean;
  className?: string;
  onClick?: () => void;
  title?: string;
}

export function InkCharacterCanvas({
  profile,
  pose = { kind: "working" },
  compactBust = false,
  dark = false,
  surfaceFill,
  petIntensity = 0,
  extraTiltDegrees = 0,
  gaze = "local",
  fps = 60,
  reactive = false,
  leanToPointer = false,
  className = "",
  onClick,
  title,
}: InkCharacterCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const instRef = useRef<CanvasInstance | null>(null);
  const propsRef = useRef({
    profile,
    pose,
    compactBust,
    dark,
    surfaceFill,
    petIntensity,
    extraTiltDegrees,
    gaze,
    fps,
    reactive,
    leanToPointer,
  });

  propsRef.current = {
    profile,
    pose,
    compactBust,
    dark,
    surfaceFill,
    petIntensity,
    extraTiltDegrees,
    gaze,
    fps,
    reactive,
    leanToPointer,
  };

  if (instRef.current) {
    instRef.current.dirty = true;
  }

  useEffect(() => {
    ensureGlobalListeners();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const inst: CanvasInstance = {
      canvas,
      ctx,
      visible: true,
      dirty: true,
      lastDrawAt: 0,
      blinkOffset: Math.random() * 4.0,
      timeOffset: Math.random() * 5000,
      cssW: 0,
      cssH: 0,
      rect: null,
      getProps: () => propsRef.current,
    };

    instRef.current = inst;
    instances.add(inst);
    observer?.observe(canvas);
    startTickerIfNeeded();

    return () => {
      observer?.unobserve(canvas);
      instances.delete(inst);
      instRef.current = null;
      if (instances.size === 0 && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      onClick={onClick}
      title={title}
      className={className}
      aria-hidden="true"
    />
  );
}
