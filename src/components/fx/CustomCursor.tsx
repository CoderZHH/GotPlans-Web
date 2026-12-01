"use client";

import React, { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const x = useSpring(rawX, { stiffness: 450, damping: 32, mass: 0.25 });
  const y = useSpring(rawY, { stiffness: 450, damping: 32, mass: 0.25 });

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    if (!mq.matches) return;
    setEnabled(true);

    const onMove = (e: PointerEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest("a, button, input, [data-cursor]");
      setHovering(Boolean(interactive));
    };

    const onLeave = () => setVisible(false);
    const onBlur = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onBlur);
    };
  }, [rawX, rawY]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y, opacity: visible ? 1 : 0 }}
      animate={{
        scale: hovering ? 3.2 : 1,
        backgroundColor: hovering ? "transparent" : "#FFFFFF",
        borderWidth: hovering ? 1.2 : 0,
      }}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
      className="fixed top-0 left-0 -ml-[5px] -mt-[5px] w-[10px] h-[10px] rounded-full border-white pointer-events-none z-[100] mix-blend-difference"
    />
  );
}
