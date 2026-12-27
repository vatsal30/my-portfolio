"use client";

import { motion, MotionConfig } from "framer-motion";
import { ReactNode } from "react";

interface FadeInProps {
  children: ReactNode;
  className?: string;
}

/** Exponential ease-out: quick to arrive, slow to settle. */
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

// Always render motion.div (never swap elements on the client, or hydration keeps the
// server's opacity:0). reducedMotion="user" drops the movement but keeps the fade.
export function FadeIn({ children, className }: FadeInProps) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
        className={className}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}

export function HeroFadeIn({ children, className }: FadeInProps) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
        className={className}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
