"use client";

import { Check } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { EASE_OUT } from "@/lib/ease";
import { cn } from "@/lib/utils";

export interface SuccessStampProps {
  /** Set true only once the action has succeeded. */
  visible: boolean;
  children?: ReactNode;
  className?: string;
}

export function SuccessStamp({ visible, children = "Done", className }: SuccessStampProps) {
  const reduce = useReducedMotion();
  return (
    <span aria-live="polite" aria-atomic="true" className="col-start-1 row-start-1 inline-flex">
      <AnimatePresence>
        {visible && (
          <motion.span
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.45, rotate: -17 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, scale: [1.45, 0.9, 1.05, 1], rotate: -5 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: 0.29, ease: EASE_OUT }}
            className={cn(
              "inline-flex items-center gap-1 rounded-md border-2 border-current px-2 py-1 font-mono text-xs font-bold uppercase tracking-widest text-primary",
              className,
            )}
          >
            <Check size={14} strokeWidth={2.8} aria-hidden />
            {children}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
