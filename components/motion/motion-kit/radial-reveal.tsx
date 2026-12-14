"use client";

import { motion, useReducedMotion } from "motion/react";
import { type ReactNode, useState } from "react";
import { EASE_OUT } from "@/lib/ease";
import { cn } from "@/lib/utils";

export interface RadialRevealProps {
  children: ReactNode;
  className?: string;
  /** Background of the expanding, pointer-transparent wash. */
  washClassName?: string;
  /** Duration in seconds. */
  duration?: number;
}

/** A contained colour wipe from the click point, or the centre on keyboard activation. */
export function RadialReveal({
  children,
  className,
  washClassName,
  duration = 0.48,
}: RadialRevealProps) {
  const reduce = useReducedMotion();
  const [wave, setWave] = useState<{ x: number; y: number; r: number; id: number }>();
  return (
    <div
      className={cn("relative isolate overflow-hidden", className)}
      onClickCapture={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const x = event.detail ? event.clientX - rect.left : rect.width / 2;
        const y = event.detail ? event.clientY - rect.top : rect.height / 2;
        const r = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y));
        setWave((prev) => ({ x, y, r, id: (prev?.id ?? 0) + 1 }));
      }}
    >
      {children}
      {wave && (
        <motion.span
          aria-hidden
          key={wave.id}
          className={cn("pointer-events-none absolute z-10 rounded-full bg-primary/20", washClassName)}
          style={{ left: wave.x - wave.r, top: wave.y - wave.r, width: 2 * wave.r, height: 2 * wave.r }}
          initial={{ scale: reduce ? 1 : 0, opacity: 1 }}
          animate={{ scale: 1, opacity: [1, 1, 0] }}
          transition={{ duration: reduce ? 0.15 : duration, ease: EASE_OUT }}
          onAnimationComplete={() => setWave((prev) => prev === wave ? undefined : prev)}
        />
      )}
    </div>
  );
}
