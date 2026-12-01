// 1:1 Verbatim Canvas2D Port of InkCharacterCanvasPainter
// Source of truth: /Users/zhh/GitHub/GotPlans/apple/Packages/GotPlansKit/Sources/GotPlansActivity/InkCharacter.swift
// HARD RULE: Zero invented or improvised character geometry. Every path, pivot, and pose is ported directly from Swift.

import { ANIMAL_SPECIES_IDS, InkCharacterPose, InkCharacterProfile } from "./types";

export interface DrawInkCharacterOptions {
  profile: InkCharacterProfile;
  pose: InkCharacterPose;
  compactBust?: boolean;
  dark?: boolean;
  surfaceFill?: string;
  animationTime: number;
  gazeOverride?: { x: number; y: number } | null;
  petIntensity?: number;
  blink?: boolean;
  showBlush?: boolean;
  extraTiltDegrees?: number;
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rx: number,
  ry = rx
) {
  const rX = Math.min(rx, w / 2);
  const rY = Math.min(ry, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rX, y);
  ctx.lineTo(x + w - rX, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rY);
  ctx.lineTo(x + w, y + h - rY);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rX, y + h);
  ctx.lineTo(x + rX, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rY);
  ctx.lineTo(x, y + rY);
  ctx.quadraticCurveTo(x, y, x + rX, y);
  ctx.closePath();
}

function ellipse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
}

function drawSingleArticulatedArm(
  ctx: CanvasRenderingContext2D,
  reachesRight: boolean,
  target: { x: number; y: number },
  fg: string,
  surfaceFill: string,
  strokeW: number,
  thinW: number
): { x: number; y: number } {
  const shoulderTop = reachesRight ? { x: 59.5, y: 61.5 } : { x: 38.5, y: 63.0 };
  const armpit = reachesRight ? { x: 62.5, y: 77.0 } : { x: 35.5, y: 76.5 };

  const sMid = { x: (shoulderTop.x + armpit.x) * 0.5, y: (shoulderTop.y + armpit.y) * 0.5 };
  const vx = target.x - sMid.x;
  const vy = target.y - sMid.y;
  const len = Math.max(8.0, Math.hypot(vx, vy));
  const ux = vx / len;
  const uy = vy / len;
  const nx = -uy * (reachesRight ? 1.0 : -1.0);
  const ny = ux * (reachesRight ? 1.0 : -1.0);

  const wristDist = Math.max(6.0, len - 6.8);
  const wrist = { x: sMid.x + ux * wristDist, y: sMid.y + uy * wristDist };
  const cuffHalfW = 4.0;
  const cuffTop = { x: wrist.x - nx * cuffHalfW, y: wrist.y - ny * cuffHalfW };
  const cuffBot = { x: wrist.x + nx * cuffHalfW, y: wrist.y + ny * cuffHalfW };

  const outwardDir = reachesRight ? 1.0 : -1.0;
  const upwardClearance = Math.max(0, -uy) * (reachesRight ? 5.0 : 10.5) * outwardDir;
  const elbowBend = reachesRight ? 3.5 : -3.5;
  const ctrlTop = {
    x: (shoulderTop.x + cuffTop.x) * 0.5 + nx * elbowBend * 0.5 + upwardClearance,
    y: (shoulderTop.y + cuffTop.y) * 0.5 + ny * elbowBend * 0.5 + 2.5,
  };
  const ctrlBot = {
    x: (armpit.x + cuffBot.x) * 0.5 + nx * elbowBend * 0.8 + upwardClearance,
    y: (armpit.y + cuffBot.y) * 0.5 + ny * elbowBend * 0.8 + 4.0,
  };

  ctx.beginPath();
  ctx.moveTo(shoulderTop.x, shoulderTop.y);
  ctx.quadraticCurveTo(ctrlTop.x, ctrlTop.y, cuffTop.x, cuffTop.y);
  ctx.lineTo(cuffBot.x, cuffBot.y);
  ctx.quadraticCurveTo(ctrlBot.x, ctrlBot.y, armpit.x, armpit.y);
  ctx.closePath();
  ctx.fillStyle = surfaceFill;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(shoulderTop.x, shoulderTop.y);
  ctx.quadraticCurveTo(ctrlTop.x, ctrlTop.y, cuffTop.x, cuffTop.y);
  ctx.moveTo(armpit.x, armpit.y);
  ctx.quadraticCurveTo(ctrlBot.x, ctrlBot.y, cuffBot.x, cuffBot.y);
  ctx.moveTo(cuffTop.x, cuffTop.y);
  ctx.lineTo(cuffBot.x, cuffBot.y);
  ctx.strokeStyle = fg;
  ctx.lineWidth = strokeW;
  ctx.stroke();

  const handCenter = { x: wrist.x + ux * 4.4, y: wrist.y + uy * 4.4 };
  const handR = 4.6;
  ellipse(ctx, handCenter.x - handR, handCenter.y - handR, handR * 2, handR * 2);
  ctx.fillStyle = surfaceFill;
  ctx.fill();
  ctx.strokeStyle = fg;
  ctx.lineWidth = thinW;
  ctx.stroke();
  return handCenter;
}

export function drawInkCharacter(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  opts: DrawInkCharacterOptions
) {
  const {
    profile,
    pose,
    compactBust = false,
    dark = false,
    animationTime: t,
    gazeOverride = null,
    petIntensity = 0,
    blink = false,
    showBlush: showBlushProp = false,
    extraTiltDegrees = 0,
  } = opts;

  ctx.clearRect(0, 0, width, height);
  const side = Math.min(width, height);
  if (side <= 2) return;

  const fg = dark ? "#F4F4F5" : "#1C1B19";
  const surfaceFill = opts.surfaceFill ?? (dark ? "#121215" : "#FDFCF9");

  const sway = t > 0 ? Math.sin(t * 1.15) * 1.35 : 0;
  let tilt = 0;
  let gaze = { x: 0, y: 0 };
  let closedEyes = blink;

  switch (pose.kind) {
    case "idle":
      tilt = sway + extraTiltDegrees;
      gaze = { x: 0, y: 0 };
      break;
    case "working":
      tilt = -1.5 + sway * 0.7 + extraTiltDegrees;
      gaze = { x: -0.6, y: 0.6 };
      break;
    case "waving":
      tilt = -5.5 + Math.sin(t * 5.2) * 2.2 + extraTiltDegrees;
      gaze = { x: 0.4, y: -0.4 };
      break;
    case "writing": {
      const rhythm = Math.sin(t * 12.0 * Math.max(0.5, pose.cadence ?? 1.0));
      tilt = -4.0 + rhythm * 1.4 + extraTiltDegrees;
      gaze = { x: -1.4 + rhythm * 0.5, y: 1.8 };
      break;
    }
    case "thinking":
      tilt = 6.5 + Math.sin(t * 1.5) * 1.6 + extraTiltDegrees;
      gaze = { x: 1.4, y: -1.6 };
      break;
    case "sipping":
      tilt = -2.5 + Math.sin(t * 1.8) * 1.2 + extraTiltDegrees;
      gaze = { x: -0.8, y: 0.8 };
      closedEyes = true;
      break;
    case "dozing":
      tilt = 6.0 + Math.sin(t * 1.35) * 3.0 + extraTiltDegrees;
      gaze = { x: 0, y: 1.2 };
      closedEyes = true;
      break;
    case "peeking": {
      const scan = t > 0 ? Math.sin(t * 2.4) * 1.8 : 0;
      tilt = Math.sin(t * 1.9) * 2.5 + extraTiltDegrees;
      gaze = { x: scan, y: -0.6 - pose.progress * 0.6 };
      break;
    }
    case "stretching":
      tilt = -5.0 + Math.sin(t * 3.0) * 2.5 + extraTiltDegrees;
      gaze = { x: 0, y: -1.2 };
      closedEyes = false;
      break;
    case "dialScrubbing": {
      const rad = ((pose.angleDegrees - 90.0) * Math.PI) / 180.0;
      gaze = { x: Math.cos(rad) * 2.8, y: Math.sin(rad) * 2.2 };
      tilt = Math.max(-14, Math.min(14, Math.cos(rad) * 8.0 + pose.velocity * 1.1)) + extraTiltDegrees;
      break;
    }
    case "paused":
      tilt = 3.5 + sway + extraTiltDegrees;
      gaze = { x: 0, y: 0.8 };
      closedEyes = true;
      break;
    case "celebrating":
      tilt = -4.5 + Math.sin(t * 8.0) * 3.0 + extraTiltDegrees;
      gaze = { x: 0, y: -0.8 };
      closedEyes = false;
      break;
    case "cheering":
      tilt = -6.0 + Math.sin(t * 9.5) * 3.5 + extraTiltDegrees;
      gaze = { x: 0, y: -1.0 };
      closedEyes = false;
      break;
    case "petted":
      tilt = 5.0 + Math.sin(t * 6.0) * 2.2 + extraTiltDegrees;
      gaze = { x: 0, y: 0 };
      closedEyes = false;
      break;
  }

  if (gazeOverride && pose.kind !== "dialScrubbing") {
    gaze = {
      x: Math.max(-3.2, Math.min(3.2, gazeOverride.x)),
      y: Math.max(-2.4, Math.min(2.4, gazeOverride.y)),
    };
  }

  const showBlush =
    showBlushProp ||
    pose.kind === "celebrating" ||
    pose.kind === "cheering" ||
    pose.kind === "waving" ||
    pose.kind === "petted" ||
    pose.kind === "stretching";

  const breathTorsoY = t > 0 ? Math.sin(t * 2.2) * 0.55 : 0;
  const breathHeadY = t > 0 ? Math.sin(t * 2.2 - 0.55) * 0.85 : 0;
  const peekShiftY =
    pose.kind === "peeking"
      ? (1.0 - Math.max(0, Math.min(1, pose.progress))) * 28.0 + 18.0
      : 0;

  const virtualSpan = compactBust ? 64.0 : 100.0;
  const originOffset = compactBust ? { x: 16.0, y: 7.0 } : { x: 0, y: 0 };
  const scale = side / virtualSpan;
  const ox = (width - side) * 0.5;
  const oy = (height - side) * 0.5;

  const strokeW = compactBust ? 3.5 : 3.0;
  const thinW = compactBust ? 2.6 : 2.2;
  const fineW = thinW * 0.64;
  const crispW = thinW * 0.8;
  const haloW = strokeW * 1.9;

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);
  ctx.translate(-originOffset.x, -originOffset.y + peekShiftY);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = fg;
  ctx.fillStyle = fg;

  // =========================================================================
  // 1. OUTFIT / SHOULDERS / COLLAR
  // =========================================================================
  ctx.save();
  ctx.translate(0, breathTorsoY);
  if (!compactBust) {
    if (pose.kind !== "peeking") {
      let raisedRight =
        pose.kind === "waving" ||
        pose.kind === "writing" ||
        pose.kind === "thinking" ||
        pose.kind === "sipping" ||
        pose.kind === "cheering" ||
        pose.kind === "stretching" ||
        pose.kind === "celebrating";
      let raisedLeft =
        pose.kind === "cheering" ||
        pose.kind === "stretching" ||
        pose.kind === "celebrating";
      if (pose.kind === "dialScrubbing") {
        const rad = ((pose.angleDegrees - 90.0) * Math.PI) / 180.0;
        if (Math.cos(rad) >= 0) raisedRight = true;
        else raisedLeft = true;
      }

      ctx.beginPath();
      if (raisedLeft) {
        ctx.moveTo(36.2, 76.5);
        ctx.lineTo(34.5, 94.0);
      } else {
        ctx.moveTo(43.0, 61.5);
        ctx.bezierCurveTo(32.0, 66.5, 26.8, 79.0, 24.5, 94.0);
        ctx.moveTo(34.5, 77.0);
        ctx.bezierCurveTo(36.2, 82.0, 36.0, 88.5, 35.8, 94.0);
      }

      if (raisedRight) {
        ctx.moveTo(62.5, 77.0);
        ctx.lineTo(63.2, 94.0);
      } else {
        ctx.moveTo(59.5, 61.0);
        ctx.bezierCurveTo(68.5, 64.5, 72.0, 71.5, 73.5, 78.5);
        ctx.moveTo(74.6, 83.2);
        ctx.lineTo(76.8, 94.0);
        ctx.moveTo(62.5, 79.5);
        ctx.lineTo(62.5, 94.0);
      }
      ctx.lineWidth = strokeW;
      ctx.stroke();

      switch (profile.outfitID) {
        case "turtleneck":
          roundedRect(ctx, 42.5, 58.2, 17.5, 8.0, 3.5);
          ctx.lineWidth = strokeW;
          ctx.stroke();
          break;

        case "cardigan":
          ctx.beginPath();
          ctx.moveTo(43.0, 61.5);
          ctx.lineTo(48.0, 78.0);
          ctx.lineTo(59.0, 61.0);
          ctx.moveTo(48.0, 78.0);
          ctx.lineTo(48.0, 94.0);
          ctx.lineWidth = strokeW;
          ctx.stroke();
          break;

        case "stripedTee":
          ctx.beginPath();
          ctx.moveTo(43.2, 61.8);
          ctx.quadraticCurveTo(51.0, 68.5, 59.0, 61.2);
          ctx.lineWidth = strokeW;
          ctx.stroke();
          ctx.beginPath();
          for (const y of [73.0, 80.5, 88.0]) {
            ctx.moveTo(38.0, y);
            ctx.lineTo(60.5, y);
          }
          ctx.lineWidth = thinW;
          ctx.stroke();
          break;

        case "hoodie":
          ctx.beginPath();
          ctx.moveTo(40.5, 62.5);
          ctx.quadraticCurveTo(51.0, 69.5, 61.5, 62.0);
          ctx.moveTo(46.2, 67.2);
          ctx.lineTo(45.5, 77.5);
          ctx.moveTo(53.5, 67.2);
          ctx.lineTo(54.2, 76.0);
          ctx.lineWidth = strokeW;
          ctx.stroke();
          break;

        case "scarfCoat":
          roundedRect(ctx, 40.0, 57.5, 22.0, 9.5, 4.5);
          ctx.fillStyle = surfaceFill;
          ctx.fill();
          ctx.lineWidth = strokeW;
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(43.0, 67.0);
          ctx.lineTo(41.0, 84.5);
          ctx.lineTo(49.5, 84.5);
          ctx.lineTo(50.5, 67.0);
          ctx.fillStyle = surfaceFill;
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = fg;
          break;

        case "overalls":
          ctx.beginPath();
          ctx.moveTo(43.0, 62.0);
          ctx.quadraticCurveTo(51.0, 67.0, 58.8, 61.5);
          ctx.moveTo(42.5, 62.5);
          ctx.lineTo(42.5, 76.5);
          ctx.moveTo(57.5, 62.0);
          ctx.lineTo(57.5, 76.5);
          ctx.moveTo(39.0, 76.5);
          ctx.lineTo(60.5, 76.5);
          ctx.lineWidth = strokeW;
          ctx.stroke();
          roundedRect(ctx, 45.0, 81.0, 10.0, 8.5, 2.0);
          ctx.stroke();
          ellipse(ctx, 41.1, 74.0, 2.8, 2.8);
          ctx.fill();
          ellipse(ctx, 56.1, 74.0, 2.8, 2.8);
          ctx.fill();
          break;

        case "sailorCollar":
          ctx.beginPath();
          ctx.moveTo(42.0, 61.5);
          ctx.lineTo(38.0, 74.0);
          ctx.lineTo(50.0, 71.5);
          ctx.lineTo(62.5, 73.5);
          ctx.lineTo(59.0, 61.2);
          ctx.moveTo(49.5, 71.8);
          ctx.lineTo(46.5, 82.0);
          ctx.moveTo(50.5, 71.8);
          ctx.lineTo(53.5, 81.5);
          ctx.lineWidth = strokeW;
          ctx.stroke();
          break;

        case "vestLayer":
          ctx.beginPath();
          ctx.moveTo(45.5, 60.0);
          ctx.lineTo(49.5, 66.5);
          ctx.lineTo(56.5, 59.5);
          ctx.moveTo(41.5, 62.5);
          ctx.lineTo(49.5, 79.0);
          ctx.lineTo(59.2, 62.0);
          ctx.lineWidth = strokeW;
          ctx.stroke();
          break;

        case "varsityJacket":
          ctx.beginPath();
          ctx.moveTo(42.0, 61.5);
          ctx.quadraticCurveTo(50.8, 67.2, 59.5, 61.0);
          ctx.moveTo(49.0, 65.0);
          ctx.lineTo(48.2, 94.0);
          ctx.moveTo(43.2, 62.5);
          ctx.quadraticCurveTo(39.5, 69.0, 36.2, 76.5);
          ctx.moveTo(58.2, 62.0);
          ctx.quadraticCurveTo(61.0, 69.0, 62.8, 76.5);
          ctx.lineWidth = strokeW;
          ctx.stroke();
          for (const y of [71.5, 79.0, 86.5]) {
            ellipse(ctx, 47.4, y, 2.6, 2.6);
            ctx.fill();
          }
          break;

        case "apron":
          ctx.beginPath();
          ctx.moveTo(43.0, 61.8);
          ctx.quadraticCurveTo(51.0, 67.0, 58.8, 61.2);
          ctx.moveTo(44.5, 62.2);
          ctx.lineTo(42.5, 73.5);
          ctx.lineTo(58.5, 73.5);
          ctx.lineTo(56.5, 62.0);
          ctx.moveTo(42.5, 73.5);
          ctx.lineTo(40.5, 94.0);
          ctx.moveTo(58.5, 73.5);
          ctx.lineTo(60.2, 94.0);
          ctx.lineWidth = strokeW;
          ctx.stroke();
          roundedRect(ctx, 45.2, 79.0, 10.6, 8.5, 2.0);
          ctx.stroke();
          break;

        default: // collarShirt
          ctx.beginPath();
          ctx.moveTo(45.5, 60.0);
          ctx.lineTo(41.2, 65.5);
          ctx.lineTo(46.8, 70.0);
          ctx.lineTo(49.0, 64.5);
          ctx.moveTo(57.8, 58.8);
          ctx.lineTo(61.2, 64.5);
          ctx.lineTo(51.8, 70.0);
          ctx.lineTo(49.0, 64.5);
          ctx.moveTo(48.2, 70.0);
          ctx.lineTo(47.2, 94.0);
          ctx.lineWidth = strokeW;
          ctx.stroke();
          break;
      }
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(34, 69);
    ctx.quadraticCurveTo(39, 63, 47, 61);
    ctx.moveTo(54, 61);
    ctx.quadraticCurveTo(62, 63, 68, 69);
    ctx.lineWidth = thinW;
    ctx.stroke();
  }
  ctx.restore();

  // =========================================================================
  // 2. HEAD, HAIR, EYES, BLUSH & HEADWEAR (Head pivot at (50, 60) + elastic squish)
  // =========================================================================
  const squishAmount = Math.max(
    0,
    Math.min(1, pose.kind === "petted" ? Math.max(0.45, petIntensity) : petIntensity)
  );
  ctx.save();
  ctx.translate(50, 60 + breathHeadY);
  ctx.rotate((tilt * Math.PI) / 180);
  ctx.scale(1.0 + squishAmount * 0.055, 1.0 - squishAmount * 0.055);
  ctx.translate(-50, -60);

  function drawClassicFaceAndNeck(withRightEar = true) {
    ctx.beginPath();
    ctx.moveTo(34.5, 34.5);
    ctx.bezierCurveTo(32.0, 38.2, 31.6, 42.5, 33.2, 46.0);
    ctx.bezierCurveTo(35.0, 52.8, 40.5, 56.8, 47.0, 56.5);
    if (withRightEar) {
      ctx.bezierCurveTo(51.5, 56.2, 54.8, 54.0, 56.5, 51.0);
      ctx.bezierCurveTo(60.2, 51.4, 63.2, 48.0, 62.0, 44.8);
      ctx.bezierCurveTo(61.4, 42.2, 59.8, 41.0, 58.2, 41.2);
    } else {
      ctx.bezierCurveTo(54.0, 56.0, 58.8, 50.8, 58.5, 44.0);
    }
    ctx.moveTo(46.5, 56.4);
    ctx.lineTo(46.5, 63.0);
    ctx.moveTo(56.0, 52.5);
    ctx.lineTo(56.0, 61.5);
    ctx.strokeStyle = fg;
    ctx.lineWidth = strokeW;
    ctx.stroke();
  }

  ctx.fillStyle = fg;
  ctx.strokeStyle = fg;

  switch (profile.speciesID) {
    case "fluffyCloud":
      ctx.beginPath();
      ctx.moveTo(33.8, 37.0);
      ctx.bezierCurveTo(27.5, 35.5, 25.5, 31.5, 27.5, 27.5);
      ctx.bezierCurveTo(29.5, 19.5, 37.5, 14.5, 46.0, 15.0);
      ctx.bezierCurveTo(57.5, 15.5, 67.5, 20.5, 69.5, 28.5);
      ctx.bezierCurveTo(73.5, 36.5, 71.5, 44.5, 66.5, 49.0);
      ctx.bezierCurveTo(63.5, 52.5, 59.5, 53.5, 56.5, 52.5);
      ctx.bezierCurveTo(60.5, 51.6, 63.4, 48.2, 62.2, 44.8);
      ctx.bezierCurveTo(61.6, 42.2, 60.0, 40.8, 58.2, 41.0);
      ctx.bezierCurveTo(55.8, 36.0, 53.5, 31.5, 49.5, 30.5);
      ctx.bezierCurveTo(42.5, 29.0, 37.0, 32.5, 33.8, 37.0);
      ctx.closePath();
      ctx.fill();
      drawClassicFaceAndNeck();
      break;

    case "neatScholar":
      ctx.beginPath();
      ctx.moveTo(33.5, 36.0);
      ctx.bezierCurveTo(29.0, 34.0, 29.0, 30.0, 31.0, 27.5);
      ctx.bezierCurveTo(34.0, 20.5, 40.0, 17.0, 47.0, 17.0);
      ctx.bezierCurveTo(57.0, 17.0, 65.0, 22.0, 66.5, 29.0);
      ctx.bezierCurveTo(69.0, 34.0, 66.5, 40.5, 62.2, 43.2);
      ctx.bezierCurveTo(61.0, 41.8, 59.8, 40.8, 58.2, 41.0);
      ctx.bezierCurveTo(56.5, 34.0, 52.0, 29.5, 47.5, 30.0);
      ctx.bezierCurveTo(41.0, 30.5, 36.5, 33.0, 33.5, 36.0);
      ctx.closePath();
      ctx.fill();
      drawClassicFaceAndNeck();
      break;

    case "curlyPerm":
      ctx.beginPath();
      ctx.moveTo(33.5, 36.5);
      ctx.bezierCurveTo(28.0, 35.0, 26.5, 31.0, 28.5, 27.5);
      ctx.bezierCurveTo(28.0, 22.0, 32.0, 18.0, 36.5, 18.5);
      ctx.bezierCurveTo(40.5, 14.5, 48.0, 13.5, 51.5, 16.5);
      ctx.bezierCurveTo(58.0, 16.0, 64.0, 19.5, 65.5, 24.5);
      ctx.bezierCurveTo(70.0, 28.0, 71.0, 34.0, 68.5, 37.5);
      ctx.bezierCurveTo(70.5, 44.0, 67.5, 49.5, 63.5, 50.5);
      ctx.bezierCurveTo(61.0, 52.0, 58.5, 52.5, 56.5, 52.0);
      ctx.bezierCurveTo(60.5, 51.4, 63.4, 48.2, 62.2, 44.8);
      ctx.bezierCurveTo(61.6, 42.2, 60.0, 40.8, 58.2, 41.0);
      ctx.bezierCurveTo(55.5, 34.5, 52.0, 29.8, 47.0, 30.0);
      ctx.bezierCurveTo(40.5, 30.2, 36.5, 33.2, 33.5, 36.5);
      ctx.closePath();
      ctx.fill();
      drawClassicFaceAndNeck();
      break;

    case "sleekBob":
      ctx.beginPath();
      ctx.moveTo(31.5, 42.0);
      ctx.bezierCurveTo(27.5, 42.5, 24.0, 40.5, 24.5, 37.5);
      ctx.bezierCurveTo(26.5, 26.0, 35.0, 17.0, 44.5, 16.5);
      ctx.bezierCurveTo(56.5, 16.0, 66.0, 22.0, 68.5, 32.5);
      ctx.bezierCurveTo(71.5, 40.5, 72.5, 47.0, 70.5, 50.5);
      ctx.bezierCurveTo(66.5, 54.0, 60.5, 53.5, 56.8, 52.5);
      ctx.bezierCurveTo(60.5, 51.6, 63.4, 48.2, 62.2, 44.8);
      ctx.bezierCurveTo(61.6, 42.2, 60.0, 40.8, 58.2, 41.0);
      ctx.bezierCurveTo(55.5, 34.5, 52.0, 29.5, 46.5, 29.5);
      ctx.bezierCurveTo(38.5, 29.5, 34.0, 35.5, 31.5, 42.0);
      ctx.closePath();
      ctx.fill();
      drawClassicFaceAndNeck();
      break;

    case "topKnot":
      ellipse(ctx, 46.5, 8.5, 14.5, 12.5);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(33.8, 36.0);
      ctx.bezierCurveTo(33.0, 25.0, 39.5, 18.0, 48.0, 18.0);
      ctx.bezierCurveTo(58.5, 18.0, 66.0, 25.5, 66.0, 36.0);
      ctx.bezierCurveTo(66.0, 43.0, 64.5, 47.5, 61.5, 50.0);
      ctx.bezierCurveTo(59.5, 51.5, 58.0, 51.8, 56.8, 51.5);
      ctx.bezierCurveTo(60.5, 51.0, 63.4, 48.0, 62.2, 44.8);
      ctx.bezierCurveTo(61.6, 42.2, 60.0, 40.8, 58.2, 41.0);
      ctx.bezierCurveTo(55.5, 34.5, 51.5, 29.5, 46.5, 29.5);
      ctx.bezierCurveTo(40.0, 29.5, 36.0, 32.2, 33.8, 36.0);
      ctx.closePath();
      ctx.fill();
      drawClassicFaceAndNeck();
      break;

    case "beanieCap":
      ctx.beginPath();
      ctx.moveTo(32.0, 34.0);
      ctx.bezierCurveTo(29.0, 36.0, 28.0, 39.5, 28.5, 42.0);
      ctx.lineTo(34.5, 39.0);
      ctx.closePath();
      ctx.moveTo(59.5, 34.0);
      ctx.bezierCurveTo(66.5, 38.0, 67.5, 46.5, 65.5, 50.5);
      ctx.bezierCurveTo(63.0, 52.5, 59.5, 52.5, 57.0, 51.5);
      ctx.bezierCurveTo(60.5, 50.8, 63.4, 48.0, 62.2, 44.8);
      ctx.bezierCurveTo(61.6, 42.2, 60.0, 40.8, 58.2, 41.0);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(30.5, 33.5);
      ctx.bezierCurveTo(31.5, 20.0, 39.5, 14.5, 49.5, 14.5);
      ctx.bezierCurveTo(60.5, 14.5, 67.5, 22.5, 67.5, 34.5);
      ctx.quadraticCurveTo(49.0, 29.0, 30.5, 33.5);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(29.5, 34.2);
      ctx.quadraticCurveTo(49.0, 29.5, 68.2, 35.2);
      ctx.lineWidth = strokeW;
      ctx.stroke();
      drawClassicFaceAndNeck();
      break;

    case "floppyPup":
      ctx.beginPath();
      ctx.moveTo(34.2, 27.0);
      ctx.bezierCurveTo(23.5, 28.2, 18.5, 36.2, 18.8, 44.5);
      ctx.bezierCurveTo(19.0, 51.5, 25.5, 53.5, 29.2, 51.0);
      ctx.bezierCurveTo(32.5, 48.2, 33.2, 43.8, 33.4, 39.2);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(59.5, 29.8);
      ctx.bezierCurveTo(70.2, 30.8, 76.5, 40.5, 75.0, 49.5);
      ctx.bezierCurveTo(73.8, 58.2, 68.0, 61.0, 63.2, 59.2);
      ctx.bezierCurveTo(58.2, 57.5, 55.6, 50.8, 56.8, 43.8);
      ctx.bezierCurveTo(57.8, 38.2, 58.2, 33.0, 59.5, 29.8);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(45.8, 63.0);
      ctx.lineTo(45.8, 56.4);
      ctx.bezierCurveTo(35.2, 56.6, 26.5, 53.0, 26.8, 46.8);
      ctx.bezierCurveTo(27.0, 42.2, 29.2, 40.2, 31.2, 38.2);
      ctx.bezierCurveTo(32.5, 29.2, 38.5, 23.2, 46.8, 23.2);
      ctx.bezierCurveTo(57.5, 23.2, 64.2, 32.5, 63.2, 43.2);
      ctx.bezierCurveTo(62.6, 50.5, 59.5, 54.0, 56.0, 54.8);
      ctx.lineTo(56.0, 61.5);
      ctx.lineWidth = strokeW;
      ctx.stroke();

      ctx.fillStyle = fg;
      ellipse(ctx, 26.2 + gaze.x * 0.35, 43.4 + gaze.y * 0.35, 5.4, 3.8);
      ctx.fill();
      break;

    case "shibaPup":
      ctx.beginPath();
      ctx.moveTo(31.5, 31.5);
      ctx.bezierCurveTo(26.5, 26.8, 23.2, 21.2, 24.5, 17.5);
      ctx.bezierCurveTo(27.5, 14.5, 37.2, 19.2, 42.2, 25.0);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(53.5, 25.2);
      ctx.bezierCurveTo(59.2, 19.2, 66.8, 14.8, 69.5, 17.8);
      ctx.bezierCurveTo(71.5, 21.8, 68.8, 29.0, 64.5, 33.8);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(45.8, 63.0);
      ctx.lineTo(45.8, 56.5);
      ctx.bezierCurveTo(34.0, 57.2, 24.0, 53.2, 24.5, 46.8);
      ctx.bezierCurveTo(24.8, 41.2, 28.0, 39.2, 30.2, 36.2);
      ctx.bezierCurveTo(32.5, 28.2, 39.2, 24.2, 47.8, 24.2);
      ctx.bezierCurveTo(59.5, 24.2, 67.8, 33.8, 66.8, 44.8);
      ctx.bezierCurveTo(66.2, 52.0, 61.5, 55.2, 56.0, 55.2);
      ctx.lineTo(56.0, 61.5);
      ctx.lineWidth = strokeW;
      ctx.stroke();

      ctx.fillStyle = fg;
      ellipse(ctx, 25.0 + gaze.x * 0.35, 43.2 + gaze.y * 0.35, 4.8, 3.4);
      ctx.fill();
      ellipse(ctx, 37.8 + gaze.x * 0.5, 35.0 + gaze.y * 0.5, 2.6, 1.9);
      ctx.fill();
      ellipse(ctx, 45.8 + gaze.x * 0.5, 35.0 + gaze.y * 0.5, 2.6, 1.9);
      ctx.fill();
      break;

    case "inkCat":
      ctx.beginPath();
      ctx.moveTo(30.0, 33.5);
      ctx.bezierCurveTo(26.8, 28.0, 25.5, 22.0, 26.8, 19.2);
      ctx.bezierCurveTo(30.2, 18.2, 36.8, 22.0, 41.5, 26.5);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(53.0, 26.5);
      ctx.bezierCurveTo(58.2, 22.0, 64.8, 18.2, 68.0, 19.2);
      ctx.bezierCurveTo(69.2, 22.8, 67.5, 29.2, 64.5, 34.5);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(45.8, 63.0);
      ctx.lineTo(45.8, 56.2);
      ctx.bezierCurveTo(34.0, 56.8, 26.2, 51.8, 26.8, 44.2);
      ctx.bezierCurveTo(27.2, 33.0, 36.5, 25.8, 47.5, 25.8);
      ctx.bezierCurveTo(58.8, 25.8, 67.5, 33.5, 66.8, 44.2);
      ctx.bezierCurveTo(66.2, 51.5, 61.5, 55.0, 56.0, 55.2);
      ctx.lineTo(56.0, 61.5);
      ctx.lineWidth = strokeW;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(21.5, 43.2);
      ctx.lineTo(27.2, 44.2);
      ctx.moveTo(22.0, 48.2);
      ctx.lineTo(27.6, 47.2);
      ctx.moveTo(64.8, 44.2);
      ctx.lineTo(70.5, 43.2);
      ctx.moveTo(64.4, 47.2);
      ctx.lineTo(70.0, 48.2);
      ctx.lineWidth = thinW * 0.78;
      ctx.stroke();

      ctx.fillStyle = fg;
      ellipse(ctx, 39.8 + gaze.x * 0.4, 44.4 + gaze.y * 0.4, 3.4, 2.3);
      ctx.fill();
      break;

    case "floppyBunny":
      ctx.beginPath();
      ctx.moveTo(36.2, 28.0);
      ctx.bezierCurveTo(31.0, 21.5, 27.8, 12.0, 30.8, 7.5);
      ctx.bezierCurveTo(36.2, 5.5, 42.5, 16.5, 42.8, 26.5);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(50.8, 26.5);
      ctx.bezierCurveTo(52.5, 14.5, 58.2, 9.8, 64.0, 12.8);
      ctx.bezierCurveTo(70.2, 15.8, 74.8, 22.8, 72.5, 27.5);
      ctx.bezierCurveTo(69.2, 31.2, 64.8, 28.5, 63.0, 23.2);
      ctx.bezierCurveTo(60.8, 21.2, 59.0, 24.5, 57.5, 28.8);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(45.8, 63.0);
      ctx.lineTo(45.8, 56.2);
      ctx.bezierCurveTo(34.5, 56.8, 27.2, 51.8, 27.8, 44.5);
      ctx.bezierCurveTo(28.4, 33.2, 37.0, 26.2, 47.2, 26.2);
      ctx.bezierCurveTo(57.8, 26.2, 66.2, 33.8, 65.5, 44.5);
      ctx.bezierCurveTo(64.8, 51.5, 61.0, 55.0, 56.0, 55.2);
      ctx.lineTo(56.0, 61.5);
      ctx.lineWidth = strokeW;
      ctx.stroke();

      ctx.fillStyle = fg;
      ellipse(ctx, 39.8 + gaze.x * 0.4, 45.0 + gaze.y * 0.4, 3.0, 2.2);
      ctx.fill();
      break;

    case "bearCub":
      ellipse(ctx, 25.0, 20.0, 12.8, 12.8);
      ctx.fill();
      ellipse(ctx, 56.2, 20.0, 13.0, 13.0);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(45.8, 63.0);
      ctx.lineTo(45.8, 56.2);
      ctx.bezierCurveTo(33.8, 57.0, 25.8, 52.0, 26.5, 44.8);
      ctx.bezierCurveTo(27.2, 32.8, 36.8, 25.5, 47.5, 25.5);
      ctx.bezierCurveTo(59.0, 25.5, 68.0, 33.5, 67.2, 44.8);
      ctx.bezierCurveTo(66.5, 51.8, 61.5, 55.0, 56.0, 55.2);
      ctx.lineTo(56.0, 61.5);
      ctx.lineWidth = strokeW;
      ctx.stroke();

      ctx.fillStyle = fg;
      ellipse(ctx, 39.2 + gaze.x * 0.4, 44.4 + gaze.y * 0.4, 5.2, 3.6);
      ctx.fill();
      break;

    case "beretArtist":
      ctx.beginPath();
      ctx.moveTo(34.5, 35.5);
      ctx.bezierCurveTo(30.2, 37.2, 27.8, 40.5, 27.5, 43.2);
      ctx.bezierCurveTo(27.0, 37.0, 29.8, 32.8, 34.0, 31.0);
      ctx.bezierCurveTo(42.5, 28.5, 53.5, 27.5, 60.5, 28.5);
      ctx.bezierCurveTo(68.5, 32.5, 70.8, 42.5, 68.2, 48.5);
      ctx.bezierCurveTo(65.5, 52.8, 60.2, 53.2, 56.8, 52.2);
      ctx.bezierCurveTo(60.5, 51.2, 63.4, 48.0, 62.2, 44.8);
      ctx.bezierCurveTo(61.6, 42.2, 60.0, 40.8, 58.2, 41.0);
      ctx.bezierCurveTo(55.2, 34.8, 52.2, 30.8, 48.0, 30.5);
      ctx.bezierCurveTo(41.5, 30.2, 37.2, 32.8, 34.5, 35.5);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(27.8, 31.8);
      ctx.bezierCurveTo(25.0, 22.8, 33.5, 16.0, 44.5, 15.2);
      ctx.bezierCurveTo(57.5, 14.2, 72.5, 17.5, 72.0, 24.5);
      ctx.bezierCurveTo(71.5, 28.8, 67.8, 30.5, 63.8, 31.2);
      ctx.quadraticCurveTo(46.5, 27.2, 27.8, 31.8);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(51.5, 15.2);
      ctx.quadraticCurveTo(52.0, 13.0, 53.5, 11.8);
      ctx.lineWidth = thinW;
      ctx.stroke();
      drawClassicFaceAndNeck();
      break;

    case "longStraight":
      ctx.beginPath();
      ctx.moveTo(34.5, 36.2);
      ctx.bezierCurveTo(30.5, 41.0, 29.8, 50.0, 28.8, 58.0);
      ctx.bezierCurveTo(26.2, 58.6, 23.8, 57.5, 22.8, 55.8);
      ctx.bezierCurveTo(21.2, 46.5, 23.8, 35.2, 28.0, 28.0);
      ctx.bezierCurveTo(32.5, 19.5, 40.5, 15.0, 50.0, 15.0);
      ctx.bezierCurveTo(61.5, 15.0, 68.5, 22.0, 70.5, 32.5);
      ctx.bezierCurveTo(73.2, 44.5, 75.5, 54.5, 75.0, 63.0);
      ctx.bezierCurveTo(70.2, 65.2, 62.5, 64.0, 57.2, 61.5);
      ctx.bezierCurveTo(57.5, 57.5, 57.2, 54.5, 56.8, 52.0);
      ctx.bezierCurveTo(60.5, 51.2, 63.4, 48.0, 62.2, 44.8);
      ctx.bezierCurveTo(61.6, 42.2, 60.0, 40.8, 58.2, 41.0);
      ctx.bezierCurveTo(55.8, 34.0, 52.5, 28.8, 48.0, 28.5);
      ctx.bezierCurveTo(41.2, 28.2, 37.5, 31.8, 34.5, 36.2);
      ctx.closePath();
      ctx.fill();
      drawClassicFaceAndNeck();
      break;

    case "twinPuffs":
      ellipse(ctx, 24.5, 13.0, 13.5, 13.0);
      ctx.fill();
      ellipse(ctx, 57.0, 12.0, 14.0, 13.5);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(33.8, 36.0);
      ctx.bezierCurveTo(33.0, 24.5, 40.0, 18.0, 48.5, 18.0);
      ctx.bezierCurveTo(58.5, 18.0, 65.5, 25.5, 65.5, 36.0);
      ctx.bezierCurveTo(65.5, 43.0, 64.0, 47.5, 61.5, 50.0);
      ctx.bezierCurveTo(59.5, 51.5, 58.0, 51.8, 56.8, 51.5);
      ctx.bezierCurveTo(60.5, 51.0, 63.4, 48.0, 62.2, 44.8);
      ctx.bezierCurveTo(61.6, 42.2, 60.0, 40.8, 58.2, 41.0);
      ctx.bezierCurveTo(55.5, 34.5, 51.5, 29.5, 46.5, 29.5);
      ctx.bezierCurveTo(40.0, 29.5, 36.0, 32.2, 33.8, 36.0);
      ctx.closePath();
      ctx.fill();
      drawClassicFaceAndNeck();
      break;

    case "baseballCap":
      ctx.beginPath();
      ctx.moveTo(60.0, 33.5);
      ctx.bezierCurveTo(67.5, 37.5, 68.5, 45.8, 66.2, 50.0);
      ctx.bezierCurveTo(63.5, 52.2, 59.8, 52.5, 56.8, 51.8);
      ctx.bezierCurveTo(60.5, 51.0, 63.4, 48.0, 62.2, 44.8);
      ctx.bezierCurveTo(61.6, 42.2, 60.0, 40.8, 58.2, 41.0);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(31.5, 32.0);
      ctx.bezierCurveTo(33.0, 20.5, 41.0, 15.0, 50.5, 15.0);
      ctx.bezierCurveTo(61.5, 15.0, 67.2, 23.0, 67.0, 34.2);
      ctx.quadraticCurveTo(49.0, 29.0, 31.5, 32.0);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(33.5, 31.2);
      ctx.quadraticCurveTo(24.2, 29.8, 17.8, 34.8);
      ctx.quadraticCurveTo(31.2, 36.2, 47.0, 32.8);
      ctx.lineWidth = strokeW;
      ctx.stroke();

      ellipse(ctx, 48.2, 12.2, 4.0, 3.2);
      ctx.fill();
      drawClassicFaceAndNeck();
      break;

    default: // curlyCreator
      ctx.beginPath();
      ctx.moveTo(34.5, 35.5);
      ctx.bezierCurveTo(30.5, 39.5, 28.5, 44.5, 24.0, 43.5);
      ctx.bezierCurveTo(17.5, 42.5, 13.0, 38.0, 15.0, 34.5);
      ctx.bezierCurveTo(16.5, 29.0, 20.5, 26.5, 24.5, 24.5);
      ctx.bezierCurveTo(28.5, 17.5, 38.5, 13.0, 49.0, 13.5);
      ctx.bezierCurveTo(59.0, 14.0, 66.5, 18.5, 69.5, 25.5);
      ctx.bezierCurveTo(75.5, 29.0, 76.0, 35.0, 72.5, 38.5);
      ctx.bezierCurveTo(73.0, 46.5, 70.0, 52.5, 65.5, 52.0);
      ctx.bezierCurveTo(62.5, 53.5, 59.2, 53.5, 56.8, 52.2);
      ctx.bezierCurveTo(60.5, 51.6, 63.4, 48.2, 62.2, 44.8);
      ctx.bezierCurveTo(61.6, 42.2, 60.0, 40.8, 58.2, 41.0);
      ctx.bezierCurveTo(55.5, 35.0, 53.8, 28.5, 49.5, 27.5);
      ctx.bezierCurveTo(42.5, 26.5, 37.5, 30.5, 34.5, 35.5);
      ctx.closePath();
      ctx.fill();
      drawClassicFaceAndNeck();
      break;
  }

  // =========================================================================
  // 3. EYES (Verbatim coordinates: 39.2, 46.8, 41.2)
  // =========================================================================
  const leftEyeX = 39.2 + gaze.x;
  const rightEyeX = 46.8 + gaze.x;
  const eyeY = 41.2 + gaze.y;

  if (closedEyes) {
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 2.0, eyeY);
    ctx.quadraticCurveTo(leftEyeX, eyeY + 1.8, leftEyeX + 2.0, eyeY);
    ctx.moveTo(rightEyeX - 2.0, eyeY);
    ctx.quadraticCurveTo(rightEyeX, eyeY + 1.8, rightEyeX + 2.0, eyeY);
    ctx.strokeStyle = fg;
    ctx.lineWidth = thinW;
    ctx.stroke();
  } else if (
    pose.kind === "celebrating" ||
    pose.kind === "cheering" ||
    pose.kind === "petted" ||
    pose.kind === "stretching"
  ) {
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 2.3, eyeY + 1.1);
    ctx.quadraticCurveTo(leftEyeX, eyeY - 2.6, leftEyeX + 2.3, eyeY + 1.1);
    ctx.moveTo(rightEyeX - 2.3, eyeY + 1.1);
    ctx.quadraticCurveTo(rightEyeX, eyeY - 2.6, rightEyeX + 2.3, eyeY + 1.1);
    if (pose.kind === "petted" || pose.kind === "stretching" || pose.kind === "cheering") {
      ctx.moveTo(leftEyeX + 1.8, eyeY + 6.4);
      ctx.quadraticCurveTo((leftEyeX + rightEyeX) * 0.5 + 0.5, eyeY + 8.6, rightEyeX - 0.6, eyeY + 6.2);
    }
    ctx.strokeStyle = fg;
    ctx.lineWidth = thinW;
    ctx.stroke();
  } else {
    ctx.fillStyle = fg;
    ctx.strokeStyle = fg;
    switch (profile.expressionID) {
      case "gentle":
        ctx.beginPath();
        ctx.moveTo(leftEyeX - 2.0, eyeY + 0.5);
        ctx.quadraticCurveTo(leftEyeX, eyeY - 1.5, leftEyeX + 2.0, eyeY + 0.5);
        ctx.moveTo(rightEyeX - 2.0, eyeY + 0.5);
        ctx.quadraticCurveTo(rightEyeX, eyeY - 1.5, rightEyeX + 2.0, eyeY + 0.5);
        ctx.lineWidth = thinW;
        ctx.stroke();
        break;

      case "focused": {
        const r = compactBust ? 2.2 : 1.9;
        ellipse(ctx, leftEyeX - r, eyeY - r * 1.15, r * 2, r * 2.3);
        ctx.fill();
        ellipse(ctx, rightEyeX - r, eyeY - r * 1.15, r * 2, r * 2.3);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(leftEyeX - 2.2, eyeY - 4.5);
        ctx.lineTo(leftEyeX + 1.8, eyeY - 3.8);
        ctx.moveTo(rightEyeX - 1.8, eyeY - 3.8);
        ctx.lineTo(rightEyeX + 2.2, eyeY - 4.5);
        ctx.lineWidth = thinW;
        ctx.stroke();
        break;
      }

      case "cozy": {
        const r = compactBust ? 2.1 : 1.85;
        ellipse(ctx, leftEyeX - r, eyeY - r * 1.1, r * 2, r * 2.2);
        ctx.fill();
        ellipse(ctx, rightEyeX - r, eyeY - r * 1.1, r * 2, r * 2.2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(leftEyeX + 1.5, eyeY + 6.5);
        ctx.quadraticCurveTo((leftEyeX + rightEyeX) * 0.5, eyeY + 8.0, rightEyeX - 0.5, eyeY + 6.2);
        ctx.lineWidth = thinW;
        ctx.stroke();
        break;
      }

      case "sparkle":
        ctx.beginPath();
        for (const cx of [leftEyeX, rightEyeX]) {
          ctx.moveTo(cx, eyeY - 2.6);
          ctx.lineTo(cx, eyeY + 2.6);
          ctx.moveTo(cx - 2.3, eyeY);
          ctx.lineTo(cx + 2.3, eyeY);
        }
        ctx.lineWidth = thinW;
        ctx.stroke();
        break;

      case "wink": {
        const r = compactBust ? 2.1 : 1.85;
        ellipse(ctx, leftEyeX - r, eyeY - r * 1.15, r * 2, r * 2.3);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(rightEyeX - 2.3, eyeY + 0.6);
        ctx.quadraticCurveTo(rightEyeX, eyeY - 2.2, rightEyeX + 2.3, eyeY + 0.6);
        ctx.lineWidth = thinW;
        ctx.stroke();
        break;
      }

      case "catMouth": {
        const r = compactBust ? 2.0 : 1.8;
        ellipse(ctx, leftEyeX - r, eyeY - r * 1.1, r * 2, r * 2.2);
        ctx.fill();
        ellipse(ctx, rightEyeX - r, eyeY - r * 1.1, r * 2, r * 2.2);
        ctx.fill();
        const midX = (leftEyeX + rightEyeX) * 0.5 + 0.3;
        ctx.beginPath();
        ctx.moveTo(midX - 3.0, eyeY + 6.2);
        ctx.quadraticCurveTo(midX - 1.5, eyeY + 8.3, midX, eyeY + 6.2);
        ctx.quadraticCurveTo(midX + 1.5, eyeY + 8.3, midX + 3.0, eyeY + 6.2);
        ctx.lineWidth = thinW;
        ctx.stroke();
        break;
      }

      case "sleepy":
        ctx.beginPath();
        ctx.moveTo(leftEyeX - 2.4, eyeY - 0.6);
        ctx.lineTo(leftEyeX + 2.2, eyeY - 0.6);
        ctx.moveTo(rightEyeX - 2.2, eyeY - 0.6);
        ctx.lineTo(rightEyeX + 2.4, eyeY - 0.6);
        ctx.lineWidth = thinW;
        ctx.stroke();
        ellipse(ctx, leftEyeX - 1.3, eyeY - 0.3, 2.6, 2.4);
        ctx.fill();
        ellipse(ctx, rightEyeX - 1.3, eyeY - 0.3, 2.6, 2.4);
        ctx.fill();
        break;

      default: {
        const rx = compactBust ? 2.15 : 1.85;
        const ry = compactBust ? 2.6 : 2.3;
        ellipse(ctx, leftEyeX - rx, eyeY - ry, rx * 2, ry * 2);
        ctx.fill();
        ellipse(ctx, rightEyeX - rx, eyeY - ry, rx * 2, ry * 2);
        ctx.fill();
        break;
      }
    }
  }

  // Minimalist Noritake cheek blush ticks
  if (showBlush && !compactBust) {
    ctx.beginPath();
    for (const bx of [leftEyeX - 3.6, leftEyeX - 1.2, rightEyeX + 3.0, rightEyeX + 5.4]) {
      ctx.moveTo(bx, eyeY + 5.8);
      ctx.lineTo(bx - 1.0, eyeY + 7.4);
    }
    ctx.strokeStyle = fg;
    ctx.lineWidth = thinW * 0.72;
    ctx.stroke();
  }

  // =========================================================================
  // 4. HEADWEAR / GLASSES (Species-aware crownY + surfaceFill knockout)
  // =========================================================================
  const isAnimal = ANIMAL_SPECIES_IDS.has(profile.speciesID);
  const crownY =
    profile.speciesID === "floppyPup"
      ? 23.2
      : profile.speciesID === "shibaPup"
        ? 24.2
        : isAnimal
          ? 25.5
          : profile.speciesID === "topKnot"
            ? 9.0
            : 15.0;

  switch (profile.headwearID) {
    case "roundGlasses": {
      const r = 4.6;
      ctx.strokeStyle = fg;
      ctx.lineWidth = fineW;
      ellipse(ctx, leftEyeX - r, eyeY - r, r * 2, r * 2);
      ctx.stroke();
      ellipse(ctx, rightEyeX - r + 0.6, eyeY - r, r * 2, r * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(leftEyeX + r, eyeY - 0.3);
      ctx.lineTo(rightEyeX - r + 0.6, eyeY - 0.3);
      ctx.moveTo(rightEyeX + r + 0.6, eyeY - 0.5);
      ctx.lineTo(58.2, eyeY + 0.8);
      ctx.stroke();
      break;
    }

    case "squareGlasses":
      ctx.strokeStyle = fg;
      ctx.lineWidth = fineW;
      roundedRect(ctx, leftEyeX - 4.7, eyeY - 4.1, 9.0, 8.2, 2.0);
      ctx.stroke();
      roundedRect(ctx, rightEyeX - 4.0, eyeY - 4.1, 9.2, 8.2, 2.0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(leftEyeX + 4.3, eyeY - 0.6);
      ctx.lineTo(rightEyeX - 4.0, eyeY - 0.6);
      ctx.moveTo(rightEyeX + 5.2, eyeY - 0.6);
      ctx.lineTo(58.2, eyeY + 0.8);
      ctx.stroke();
      break;

    case "ovalShades":
      ctx.fillStyle = fg;
      roundedRect(ctx, leftEyeX - 4.5, eyeY - 3.6, 8.8, 7.0, 3.4);
      ctx.fill();
      roundedRect(ctx, rightEyeX - 3.8, eyeY - 3.6, 8.8, 7.0, 3.4);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(leftEyeX + 3.9, eyeY - 0.8);
      ctx.lineTo(rightEyeX - 3.4, eyeY - 0.8);
      ctx.moveTo(rightEyeX + 4.8, eyeY - 0.8);
      ctx.lineTo(58.4, eyeY + 0.6);
      ctx.strokeStyle = fg;
      ctx.lineWidth = fineW;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(leftEyeX - 2.0, eyeY - 1.6);
      ctx.lineTo(leftEyeX - 0.5, eyeY + 1.0);
      ctx.moveTo(rightEyeX - 1.2, eyeY - 1.6);
      ctx.lineTo(rightEyeX + 0.3, eyeY + 1.0);
      ctx.strokeStyle = surfaceFill;
      ctx.lineWidth = fineW;
      ctx.stroke();
      break;

    case "headphones": {
      const bandTopY = crownY - 3.2;
      ctx.beginPath();
      ctx.moveTo(34.5, crownY + 2.5);
      ctx.bezierCurveTo(43.0, bandTopY - 3.0, 64.5, bandTopY + 6.0, 61.2, 40.0);
      ctx.strokeStyle = surfaceFill;
      ctx.lineWidth = haloW;
      ctx.stroke();
      ctx.strokeStyle = fg;
      ctx.lineWidth = strokeW;
      ctx.stroke();
      roundedRect(ctx, 55.8, 38.2, 9.2, 14.0, 4.5);
      ctx.fillStyle = surfaceFill;
      ctx.fill();
      ctx.strokeStyle = fg;
      ctx.lineWidth = crispW;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(60.4, 42.0);
      ctx.lineTo(60.4, 48.4);
      ctx.lineWidth = fineW;
      ctx.stroke();
      break;
    }

    case "sproutClip": {
      const by = crownY + 1.4;
      ctx.beginPath();
      ctx.moveTo(47.5, by);
      ctx.quadraticCurveTo(46.8, by - 2.8, 47.8, by - 5.4);
      ctx.strokeStyle = surfaceFill;
      ctx.lineWidth = haloW;
      ctx.stroke();
      ctx.strokeStyle = fg;
      ctx.lineWidth = crispW;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(47.6, by - 5.0);
      ctx.bezierCurveTo(44.6, by - 8.8, 41.6, by - 9.4, 39.8, by - 8.6);
      ctx.bezierCurveTo(41.0, by - 5.2, 44.4, by - 4.6, 47.6, by - 5.0);
      ctx.closePath();
      ctx.fillStyle = surfaceFill;
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(47.8, by - 5.0);
      ctx.bezierCurveTo(50.8, by - 8.8, 53.8, by - 9.5, 55.6, by - 8.8);
      ctx.bezierCurveTo(54.4, by - 5.2, 51.0, by - 4.6, 47.8, by - 5.0);
      ctx.closePath();
      ctx.fillStyle = surfaceFill;
      ctx.fill();
      ctx.stroke();
      break;
    }

    case "starClip": {
      const sx = isAnimal ? 53.2 : 55.5;
      const sy = isAnimal ? 31.0 : 27.5;
      const r = 5.4;
      ctx.beginPath();
      ctx.moveTo(sx, sy - r);
      ctx.quadraticCurveTo(sx + 1.3, sy - 1.3, sx + r, sy);
      ctx.quadraticCurveTo(sx + 1.3, sy + 1.3, sx, sy + r);
      ctx.quadraticCurveTo(sx - 1.3, sy + 1.3, sx - r, sy);
      ctx.quadraticCurveTo(sx - 1.3, sy - 1.3, sx, sy - r);
      ctx.closePath();
      ctx.fillStyle = surfaceFill;
      ctx.fill();
      ctx.strokeStyle = fg;
      ctx.lineWidth = crispW;
      ctx.stroke();
      break;
    }

    case "tinyCrown": {
      const cy = crownY + 0.5;
      ctx.beginPath();
      ctx.moveTo(40.5, cy);
      ctx.lineTo(39.2, cy - 8.2);
      ctx.lineTo(44.2, cy - 4.4);
      ctx.lineTo(47.6, cy - 10.2);
      ctx.lineTo(51.0, cy - 4.4);
      ctx.lineTo(56.0, cy - 8.2);
      ctx.lineTo(54.6, cy);
      ctx.closePath();
      ctx.fillStyle = surfaceFill;
      ctx.fill();
      ctx.strokeStyle = fg;
      ctx.lineWidth = crispW;
      ctx.stroke();
      break;
    }

    case "sleepMask": {
      const my = isAnimal ? 28.0 : 25.0;
      roundedRect(ctx, 34.2, my, 22.8, 8.6, 4.2);
      ctx.fillStyle = surfaceFill;
      ctx.fill();
      ctx.strokeStyle = fg;
      ctx.lineWidth = crispW;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(38.6, my + 3.8);
      ctx.quadraticCurveTo(41.0, my + 6.5, 43.4, my + 3.8);
      ctx.moveTo(47.8, my + 3.8);
      ctx.quadraticCurveTo(50.2, my + 6.5, 52.6, my + 3.8);
      ctx.lineWidth = fineW;
      ctx.stroke();
      break;
    }

    case "haloRing": {
      const hy = Math.max(8.2, crownY - 7.8);
      ellipse(ctx, 36.2, hy, 23.0, 5.8);
      ctx.strokeStyle = surfaceFill;
      ctx.lineWidth = haloW;
      ctx.stroke();
      ctx.strokeStyle = fg;
      ctx.lineWidth = crispW;
      ctx.stroke();
      break;
    }

    case "pencilEar":
      ctx.beginPath();
      ctx.moveTo(57.2, 37.2);
      ctx.lineTo(74.2, 23.5);
      ctx.lineTo(76.8, 26.8);
      ctx.lineTo(59.8, 40.5);
      ctx.lineTo(55.2, 41.2);
      ctx.closePath();
      ctx.fillStyle = surfaceFill;
      ctx.fill();
      ctx.strokeStyle = fg;
      ctx.lineWidth = fineW;
      ctx.stroke();
      break;

    case "bandaid": {
      const bx = rightEyeX + 1.4;
      const by = eyeY + 4.4;
      roundedRect(ctx, bx, by, 6.8, 3.2, 1.5);
      ctx.fillStyle = surfaceFill;
      ctx.fill();
      ctx.strokeStyle = fg;
      ctx.lineWidth = fineW;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx + 2.2, by + 0.5);
      ctx.lineTo(bx + 2.2, by + 2.7);
      ctx.moveTo(bx + 4.6, by + 0.5);
      ctx.lineTo(bx + 4.6, by + 2.7);
      ctx.stroke();
      break;
    }
  }

  ctx.restore(); // End headMatrix

  // =========================================================================
  // 5. FOREGROUND ARTICULATED ARM, LIVE INK FX & DESK PROP
  // =========================================================================
  if (!compactBust) {
    ctx.save();
    ctx.translate(0, breathTorsoY);

    function drawInkStar(cx: number, cy: number, r: number, alpha = 1.0) {
      if (r <= 0.4 || alpha <= 0.05) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.quadraticCurveTo(cx + r * 0.22, cy - r * 0.22, cx + r, cy);
      ctx.quadraticCurveTo(cx + r * 0.22, cy + r * 0.22, cx, cy + r);
      ctx.quadraticCurveTo(cx - r * 0.22, cy + r * 0.22, cx - r, cy);
      ctx.quadraticCurveTo(cx - r * 0.22, cy - r * 0.22, cx, cy - r);
      ctx.strokeStyle = fg;
      ctx.lineWidth = thinW;
      ctx.stroke();
      ctx.restore();
    }

    function drawInkHeart(hx: number, hy: number, s: number, alpha: number) {
      if (alpha <= 0.05) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(hx, hy + 5.0 * s);
      ctx.bezierCurveTo(hx - 3.5 * s, hy + 2.8 * s, hx - 5.0 * s, hy + 1.1 * s, hx - 5.0 * s, hy - 0.5 * s);
      ctx.bezierCurveTo(hx - 5.0 * s, hy - 2.9 * s, hx - 1.4 * s, hy - 3.3 * s, hx, hy - 1.5 * s);
      ctx.bezierCurveTo(hx + 1.4 * s, hy - 3.3 * s, hx + 5.0 * s, hy - 2.9 * s, hx + 5.0 * s, hy - 0.5 * s);
      ctx.bezierCurveTo(hx + 5.0 * s, hy + 1.1 * s, hx + 3.5 * s, hy + 2.8 * s, hx, hy + 5.0 * s);
      ctx.strokeStyle = fg;
      ctx.lineWidth = thinW;
      ctx.stroke();
      ctx.restore();
    }

    switch (pose.kind) {
      case "petted": {
        const heartCount = squishAmount > 0.65 ? 3 : 2;
        for (let idx = 0; idx < heartCount; idx++) {
          const phase = t > 0 ? (t * 0.72 + idx * 0.36) % 1.0 : idx * 0.32;
          const baseX = idx === 0 ? 73.0 : idx === 1 ? 26.0 : 62.0;
          const hx = baseX + Math.sin(phase * Math.PI * 2.0) * 3.5;
          const hy = 25.0 - phase * 16.0;
          const alpha = Math.sin(phase * Math.PI);
          drawInkHeart(hx, hy, idx === 0 ? 0.95 : 0.72, Math.max(0.25, alpha));
        }
        break;
      }

      case "peeking": {
        const paws = [
          { x: 22.0, y: 63.5, w: 12.0, h: 9.0 },
          { x: 65.5, y: 63.5, w: 12.0, h: 9.0 },
        ];
        for (const p of paws) {
          roundedRect(ctx, p.x, p.y, p.w, p.h, 4.5);
          ctx.fillStyle = surfaceFill;
          ctx.fill();
          ctx.strokeStyle = fg;
          ctx.lineWidth = strokeW;
          ctx.stroke();
          if (isAnimal) {
            const cx = p.x + p.w * 0.5;
            ctx.beginPath();
            ctx.moveTo(cx - 2.1, p.y + p.h * 0.5 + 0.6);
            ctx.lineTo(cx - 2.1, p.y + p.h - 0.6);
            ctx.moveTo(cx + 2.1, p.y + p.h * 0.5 + 0.6);
            ctx.lineTo(cx + 2.1, p.y + p.h - 0.6);
            ctx.lineWidth = thinW;
            ctx.stroke();
          }
        }
        break;
      }

      case "writing": {
        const spd = Math.max(0.5, pose.cadence ?? 1.0);
        const sx = Math.sin(t * 14.5 * spd) * 4.8;
        const sy = Math.cos(t * 29.0 * spd) * 1.4;
        const hc = drawSingleArticulatedArm(ctx, true, { x: 64.0 + sx, y: 78.0 + sy }, fg, surfaceFill, strokeW, thinW);
        const nib = { x: hc.x - 10.5, y: hc.y + 8.5 };
        ctx.beginPath();
        ctx.moveTo(hc.x + 8.0, hc.y - 9.5);
        ctx.lineTo(nib.x, nib.y);
        ctx.strokeStyle = fg;
        ctx.lineWidth = strokeW;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(nib.x - 9.0, nib.y + 1.5);
        ctx.quadraticCurveTo(nib.x - 5.0, nib.y - 1.5 + sy, nib.x - 1.0, nib.y + 0.8);
        ctx.lineWidth = thinW;
        ctx.stroke();
        break;
      }

      case "thinking": {
        drawSingleArticulatedArm(ctx, true, { x: 49.0, y: 60.5 }, fg, surfaceFill, strokeW, thinW);
        const dots: [number, number, number][] = [
          [71.0, 29.0, 2.0],
          [77.5, 22.0, 2.9],
          [85.0, 14.0, 4.2],
        ];
        dots.forEach((d, i) => {
          const bob = Math.sin(t * 2.8 - i * 0.9) * 1.6;
          const pulse = 0.55 + 0.45 * Math.sin(t * 2.8 - i * 0.9);
          ctx.save();
          ctx.globalAlpha = pulse;
          ellipse(ctx, d[0] - d[2], d[1] + bob - d[2], d[2] * 2, d[2] * 2);
          ctx.fillStyle = surfaceFill;
          ctx.fill();
          ctx.strokeStyle = fg;
          ctx.lineWidth = thinW;
          ctx.stroke();
          ctx.restore();
        });
        break;
      }

      case "sipping": {
        const lift = Math.sin(t * 2.2) * 1.4;
        const hc = drawSingleArticulatedArm(ctx, true, { x: 44.5, y: 67.0 + lift }, fg, surfaceFill, strokeW, thinW);
        const cupX = hc.x - 8.5;
        const cupY = hc.y - 4.5;
        ctx.beginPath();
        ctx.moveTo(cupX, cupY);
        ctx.lineTo(cupX + 11.0, cupY);
        ctx.lineTo(cupX + 9.5, cupY + 10.0);
        ctx.lineTo(cupX + 1.5, cupY + 10.0);
        ctx.closePath();
        ctx.fillStyle = surfaceFill;
        ctx.fill();
        ctx.strokeStyle = fg;
        ctx.lineWidth = thinW;
        ctx.stroke();
        for (let sIdx = 0; sIdx < 2; sIdx++) {
          const sp = t > 0 ? (t * 0.55 + sIdx * 0.5) % 1.0 : sIdx * 0.4;
          const stx = cupX + 3.5 + sIdx * 4.2;
          const sty = cupY - 2.0 - sp * 11.0;
          ctx.save();
          ctx.globalAlpha = Math.max(0.15, Math.sin(sp * Math.PI));
          ctx.beginPath();
          ctx.moveTo(stx, sty);
          ctx.bezierCurveTo(stx - 2.2, sty - 2.5, stx + 3.2, sty - 5.0, stx + 1.5, sty - 7.5);
          ctx.strokeStyle = fg;
          ctx.lineWidth = thinW;
          ctx.stroke();
          ctx.restore();
        }
        break;
      }

      case "dozing": {
        for (let idx = 0; idx < 2; idx++) {
          const ph = t > 0 ? (t * 0.42 + idx * 0.5) % 1.0 : idx * 0.45;
          const zx = 76.0 + idx * 7.5 + Math.sin(ph * Math.PI * 2.0) * 2.0;
          const zy = 31.0 - ph * 19.0;
          const zs = idx === 0 ? 4.4 : 6.0;
          ctx.save();
          ctx.globalAlpha = Math.max(0.35, Math.sin(ph * Math.PI));
          ctx.beginPath();
          ctx.moveTo(zx - zs * 0.5, zy - zs * 0.5);
          ctx.lineTo(zx + zs * 0.5, zy - zs * 0.5);
          ctx.lineTo(zx - zs * 0.5, zy + zs * 0.5);
          ctx.lineTo(zx + zs * 0.5, zy + zs * 0.5);
          ctx.strokeStyle = fg;
          ctx.lineWidth = thinW;
          ctx.stroke();
          ctx.restore();
        }
        break;
      }

      case "stretching": {
        const stretchLift = Math.sin(t * 4.5) * 2.8;
        drawSingleArticulatedArm(ctx, true, { x: 82.0, y: 17.0 - stretchLift }, fg, surfaceFill, strokeW, thinW);
        drawSingleArticulatedArm(ctx, false, { x: 18.0, y: 19.0 - stretchLift }, fg, surfaceFill, strokeW, thinW);
        drawInkStar(50.0, 8.5, 4.0 + stretchLift * 0.25, 0.9);
        break;
      }

      case "cheering": {
        const pump = Math.abs(Math.sin(t * 9.0)) * 5.8;
        drawSingleArticulatedArm(ctx, true, { x: 84.0, y: 31.0 - pump }, fg, surfaceFill, strokeW, thinW);
        drawSingleArticulatedArm(ctx, false, { x: 16.0, y: 33.0 - pump }, fg, surfaceFill, strokeW, thinW);
        const rayOut = Math.sin(t * 9.0) * 1.4;
        ctx.beginPath();
        const rays: [number, number, number, number][] = [
          [48.0, 5.5 - rayOut, 48.0, 11.5],
          [34.0 - rayOut, 8.5 - rayOut, 37.0, 13.5],
          [62.0 + rayOut, 8.5 - rayOut, 59.0, 13.5],
        ];
        for (const [x0, y0, x1, y1] of rays) {
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
        }
        ctx.strokeStyle = fg;
        ctx.lineWidth = thinW;
        ctx.stroke();
        drawInkStar(17.0, 14.0 - pump * 0.4, 3.8, 0.85);
        drawInkStar(83.0, 13.0 - pump * 0.4, 3.4, 0.85);
        break;
      }

      case "celebrating": {
        const pump = Math.abs(Math.sin(t * 7.5)) * 4.0;
        drawSingleArticulatedArm(ctx, true, { x: 83.0, y: 33.0 - pump }, fg, surfaceFill, strokeW, thinW);
        drawSingleArticulatedArm(ctx, false, { x: 17.0, y: 35.0 - pump }, fg, surfaceFill, strokeW, thinW);
        drawInkStar(79.0, 16.0, 3.6, 0.9);
        break;
      }

      case "waving": {
        const wx = t > 0 ? Math.sin(t * 10.5) * 5.2 : 0;
        const wy = t > 0 ? Math.cos(t * 10.5) * 2.2 : 0;
        const hc = drawSingleArticulatedArm(ctx, true, { x: 84.0 + wx, y: 35.0 + wy }, fg, surfaceFill, strokeW, thinW);
        ctx.save();
        ctx.globalAlpha = t > 0 ? 0.55 + 0.45 * Math.abs(Math.sin(t * 10.5)) : 1.0;
        ctx.beginPath();
        ctx.moveTo(hc.x + 6.5, hc.y - 6.0);
        ctx.quadraticCurveTo(hc.x + 10.2, hc.y - 2.2, hc.x + 8.0, hc.y + 1.5);
        ctx.moveTo(hc.x - 7.5, hc.y - 5.5);
        ctx.quadraticCurveTo(hc.x - 10.5, hc.y - 2.2, hc.x - 9.0, hc.y + 1.0);
        ctx.strokeStyle = fg;
        ctx.lineWidth = thinW;
        ctx.stroke();
        ctx.restore();
        break;
      }

      case "dialScrubbing": {
        const rad = ((pose.angleDegrees - 90.0) * Math.PI) / 180.0;
        const dirX = Math.cos(rad);
        const dirY = Math.sin(rad);
        const reachDist = pose.isOuterRing !== false ? 48.0 : 41.5;
        const target = {
          x: Math.max(4, Math.min(96, 50.0 + dirX * reachDist)),
          y: Math.max(6, Math.min(94, 52.0 + dirY * reachDist)),
        };
        const hc = drawSingleArticulatedArm(ctx, dirX >= 0, target, fg, surfaceFill, strokeW, thinW);
        if (Math.abs(pose.velocity) > 1.2) {
          const sign = pose.velocity > 0 ? -1 : 1;
          const tx = -dirY * sign;
          const ty = dirX * sign;
          ctx.beginPath();
          for (const offset of [-3.5, 3.5]) {
            const sx = hc.x + tx * 7.5 + dirX * offset;
            const sy = hc.y + ty * 7.5 + dirY * offset;
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + tx * 5.0, sy + ty * 5.0);
          }
          ctx.strokeStyle = fg;
          ctx.lineWidth = thinW;
          ctx.stroke();
        }
        break;
      }
    }

    // =========================================================================
    // 6. LIVING COMPANION DESK / HAND ITEM
    // =========================================================================
    if (pose.kind !== "peeking") {
      switch (profile.deskItemID) {
        case "chatBubble": {
          const bob = t > 0 ? Math.sin(t * 2.2) * 1.1 : 0;
          roundedRect(ctx, 7.5, 9.5 + bob, 22.0, 15.0, 7.2);
          ctx.fillStyle = surfaceFill;
          ctx.fill();
          ctx.strokeStyle = fg;
          ctx.lineWidth = thinW;
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(23.0, 24.0 + bob);
          ctx.lineTo(26.8, 27.6 + bob);
          ctx.lineTo(26.2, 22.8 + bob);
          ctx.stroke();
          ctx.fillStyle = fg;
          for (const dx of [-4.5, 0.0, 4.5]) {
            ellipse(ctx, 18.5 + dx - 1.15, 17.0 + bob - 1.15, 2.3, 2.3);
            ctx.fill();
          }
          break;
        }

        case "openBook":
          ctx.beginPath();
          ctx.moveTo(8.5, 83.0);
          ctx.quadraticCurveTo(13.5, 81.2, 18.0, 84.8);
          ctx.quadraticCurveTo(22.5, 81.2, 27.5, 83.0);
          ctx.lineTo(27.0, 93.2);
          ctx.quadraticCurveTo(22.5, 92.2, 18.0, 94.2);
          ctx.quadraticCurveTo(13.5, 92.2, 9.0, 93.2);
          ctx.closePath();
          ctx.moveTo(18.0, 84.8);
          ctx.lineTo(18.0, 94.2);
          ctx.fillStyle = surfaceFill;
          ctx.fill();
          ctx.strokeStyle = fg;
          ctx.lineWidth = thinW;
          ctx.stroke();
          break;

        case "teaCup":
          if (pose.kind !== "sipping") {
            ctx.beginPath();
            ctx.moveTo(11.5, 82.0);
            ctx.lineTo(23.0, 82.0);
            ctx.lineTo(21.5, 93.0);
            ctx.lineTo(13.0, 93.0);
            ctx.closePath();
            ctx.moveTo(22.8, 84.5);
            ctx.bezierCurveTo(26.8, 84.5, 26.5, 90.0, 22.0, 90.0);
            ctx.fillStyle = surfaceFill;
            ctx.fill();
            ctx.strokeStyle = fg;
            ctx.lineWidth = thinW;
            ctx.stroke();

            const rise = t > 0 ? (t * 0.55) % 1.0 : 0.25;
            const steamSway = Math.sin(t * 3.0) * 1.6;
            ctx.save();
            ctx.globalAlpha = t > 0 ? Math.max(0.2, Math.sin(rise * Math.PI)) : 0.85;
            ctx.beginPath();
            ctx.moveTo(16.0, 79.0 - rise * 4.0);
            ctx.bezierCurveTo(
              13.8 - steamSway * 0.5,
              76.2 - rise * 4.0,
              19.6 + steamSway * 0.5,
              73.5 - rise * 4.0,
              17.5 + steamSway,
              70.5 - rise * 4.0
            );
            ctx.stroke();
            ctx.restore();
          }
          break;

        case "laptop":
          ctx.beginPath();
          ctx.moveTo(8.0, 94.0);
          ctx.lineTo(92.0, 94.0);
          ctx.strokeStyle = fg;
          ctx.lineWidth = thinW;
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(11.0, 80.5);
          ctx.lineTo(26.0, 80.5);
          ctx.lineTo(29.0, 93.5);
          ctx.lineTo(14.0, 93.5);
          ctx.closePath();
          ctx.fillStyle = surfaceFill;
          ctx.fill();
          ctx.stroke();
          if (t > 0) {
            ctx.save();
            ctx.globalAlpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(t * 3.2));
            ctx.fillStyle = fg;
            ellipse(ctx, 18.8, 86.2, 2.2, 2.2);
            ctx.fill();
            ctx.restore();
          }
          break;

        case "notebook": {
          ctx.beginPath();
          ctx.moveTo(10.5, 84.0);
          ctx.lineTo(26.5, 84.0);
          ctx.lineTo(24.5, 93.5);
          ctx.lineTo(9.0, 93.5);
          ctx.closePath();
          const lineLen = t > 0 ? 6.0 + (0.5 + 0.5 * Math.sin(t * 2.5)) * 3.0 : 8.0;
          ctx.moveTo(13.5, 88.0);
          ctx.lineTo(13.5 + lineLen, 88.0);
          ctx.fillStyle = surfaceFill;
          ctx.fill();
          ctx.strokeStyle = fg;
          ctx.lineWidth = thinW;
          ctx.stroke();
          break;
        }

        case "icedTea": {
          ctx.beginPath();
          ctx.moveTo(12.0, 76.5);
          ctx.lineTo(23.5, 76.5);
          ctx.lineTo(21.5, 93.5);
          ctx.lineTo(14.0, 93.5);
          ctx.closePath();
          ctx.fillStyle = surfaceFill;
          ctx.fill();
          ctx.strokeStyle = fg;
          ctx.lineWidth = thinW;
          ctx.stroke();
          const strawTilt = t > 0 ? Math.sin(t * 2.1) * 0.9 : 0;
          ctx.beginPath();
          ctx.moveTo(10.5, 76.5);
          ctx.lineTo(25.0, 76.5);
          ctx.moveTo(17.5, 76.5);
          ctx.lineTo(20.0 + strawTilt, 67.0);
          ctx.moveTo(14.5, 83.5);
          ctx.lineTo(21.2, 83.5);
          ctx.stroke();
          break;
        }

        case "camera":
          roundedRect(ctx, 9.5, 80.5, 17.5, 12.5, 2.5);
          ctx.fillStyle = surfaceFill;
          ctx.fill();
          ctx.strokeStyle = fg;
          ctx.lineWidth = thinW;
          ctx.stroke();
          ellipse(ctx, 15.0, 83.4, 6.8, 6.8);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(13.0, 80.5);
          ctx.lineTo(14.5, 78.2);
          ctx.lineTo(19.5, 78.2);
          ctx.lineTo(21.0, 80.5);
          ctx.stroke();
          break;

        case "catFriend": {
          const earTwitch = t > 0 && Math.floor(t * 4) % 19 === 0 ? 1.6 : 0;
          ctx.beginPath();
          ctx.moveTo(10.0, 93.5);
          ctx.bezierCurveTo(9.0, 88.0, 9.5, 84.0, 11.0, 82.0);
          ctx.lineTo(12.5 - earTwitch * 0.5, 76.5 + earTwitch);
          ctx.lineTo(15.8, 80.0);
          ctx.lineTo(19.2, 80.0);
          ctx.lineTo(22.5 + earTwitch * 0.5, 76.5 + earTwitch);
          ctx.lineTo(24.0, 82.0);
          ctx.bezierCurveTo(25.5, 84.0, 26.0, 88.0, 25.0, 93.5);
          ctx.closePath();
          ctx.fillStyle = surfaceFill;
          ctx.fill();
          ctx.strokeStyle = fg;
          ctx.lineWidth = thinW;
          ctx.stroke();

          const catBlink = t > 0 && Math.floor(t * 10) % 47 === 0;
          if (pose.kind === "petted") {
            ctx.beginPath();
            ctx.moveTo(13.6, 85.8);
            ctx.quadraticCurveTo(15.0, 83.8, 16.4, 85.8);
            ctx.moveTo(18.6, 85.8);
            ctx.quadraticCurveTo(20.0, 83.8, 21.4, 85.8);
            ctx.stroke();
          } else if (catBlink) {
            ctx.beginPath();
            ctx.moveTo(13.8, 85.4);
            ctx.lineTo(16.2, 85.4);
            ctx.moveTo(18.8, 85.4);
            ctx.lineTo(21.2, 85.4);
            ctx.stroke();
          } else {
            ctx.fillStyle = fg;
            ellipse(ctx, 14.2, 84.5, 1.8, 1.8);
            ctx.fill();
            ellipse(ctx, 19.2, 84.5, 1.8, 1.8);
            ctx.fill();
          }
          break;
        }

        case "plantPot": {
          ctx.beginPath();
          ctx.moveTo(12.0, 84.0);
          ctx.lineTo(23.0, 84.0);
          ctx.lineTo(21.2, 93.5);
          ctx.lineTo(13.8, 93.5);
          ctx.closePath();
          ctx.fillStyle = surfaceFill;
          ctx.fill();
          ctx.strokeStyle = fg;
          ctx.lineWidth = thinW;
          ctx.stroke();
          const leafSway = t > 0 ? Math.sin(t * 1.9) * 1.4 : 0;
          ctx.beginPath();
          ctx.moveTo(17.5, 84.0);
          ctx.quadraticCurveTo(12.5, 81.0, 11.5 + leafSway, 75.5);
          ctx.moveTo(17.5, 84.0);
          ctx.quadraticCurveTo(22.5, 80.5, 23.8 + leafSway, 74.0);
          ctx.moveTo(17.5, 84.0);
          ctx.lineTo(17.5 + leafSway * 0.7, 73.5);
          ctx.stroke();
          break;
        }
      }
    }
    ctx.restore();
  }

  ctx.restore();
}
