"use client";

import React from "react";
import { motion, useScroll, useSpring } from "motion/react";

/**
 * Crisp 2.5px global reading progress bar pinned cleanly to the top viewport edge.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 h-[3px] z-[60] pointer-events-none bg-[#1C1B19]/[0.05]"
    >
      <motion.div
        style={{ scaleX, transformOrigin: "0% 50%" }}
        className="h-full w-full bg-gradient-to-r from-[#1C1B19] via-[#1C1B19] to-[#BF3B36]"
      />
    </div>
  );
}
