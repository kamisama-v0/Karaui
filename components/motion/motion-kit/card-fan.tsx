"use client";

import { motion, useReducedMotion } from "motion/react";
import { Children, isValidElement, type ReactNode, useState } from "react";
import { EASE_OUT, SPRING_LAYOUT } from "@/lib/ease";
import { useHoverCapable } from "@/lib/hooks/use-hover-capable";
import { cn } from "@/lib/utils";

export interface CardFanProps {
  /** Two to five similarly sized, individually focusable cards. */
  children: ReactNode;
  /** Maximum tilt in degrees on the outermost cards. */
  angle?: number;
  /** Set false to restore the compact stack. */
  spread?: boolean;
  /** Skip the entrance when returning from a detail view. */
  enter?: boolean;
  className?: string;
}

export function CardFan({
  children,
  angle = 10,
  spread = true,
  enter = true,
  className,
}: CardFanProps) {
  const reduce = useReducedMotion();
  const hover = useHoverCapable();
  const [over, setOver] = useState<number | null>(null);
  const [focus, setFocus] = useState<number | null>(null);
  const cards = Children.toArray(children).filter(isValidElement);
  const middle = (cards.length - 1) / 2;
  const step = 0.85;
  const width = 92 / (1 + step * (cards.length - 1));
  return (
    <div className={cn("isolate grid w-full justify-items-center py-[8%]", className)}>
      {cards.map((card, i) => {
        const offset = i - middle;
        const side = middle ? offset / middle : 0;
        const top = (hover ? over : null) ?? focus;
        const raised = i === top;
        const out = spread || raised || reduce;
        return (
          <motion.div
            key={card.key}
            style={{
              width: `${width}%`,
              gridArea: "1 / 1",
              alignSelf: "center",
              zIndex: raised ? cards.length + 1 : cards.length - Math.round(Math.abs(offset)),
            }}
            // Keep SSR and the first client frame identical. Reduced motion
            // uses a zero-duration transition to the static, spread layout.
            initial={enter ? { x: "0%", y: "4%", rotate: 0 } : false}
            animate={{
              x: out ? `${offset * step * 100}%` : "0%",
              y: reduce ? "0%" : raised ? "-6%" : out ? `${side * side * 8}%` : "4%",
              rotate: reduce || raised || !out ? 0 : angle * side,
              scale: reduce ? 1 : raised ? 1.04 : 1,
            }}
            transition={reduce ? { duration: 0 } : top === null
              ? { duration: 0.42, ease: EASE_OUT, delay: enter ? Math.abs(side) * 0.045 : 0 }
              : SPRING_LAYOUT}
            onHoverStart={() => { if (hover) setOver(i); }}
            onHoverEnd={() => setOver(null)}
            onFocusCapture={() => setFocus(i)}
            onBlurCapture={() => setFocus(null)}
          >
            {card}
          </motion.div>
        );
      })}
    </div>
  );
}
