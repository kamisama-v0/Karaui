"use client";

import { ArrowLeft } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ReactElement,
  type ReactNode,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { EASE_OUT, SPRING_LAYOUT } from "@/lib/ease";
import { cn } from "@/lib/utils";

export interface SharedCardItem {
  /** Unique and stable within this deck. */
  value: string;
  /** Accessible name of the trigger and its detail region. */
  label: string;
  /** Non-interactive contents of the cover button. */
  cover: ReactNode;
  /** Mounted only while this card is open. */
  details: ReactNode;
}

export interface SharedCardProps {
  items: SharedCardItem[];
  /** Selected key, or null for the deck. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** Optional layout around the generated buttons, e.g. a CardFan. */
  renderCards?: (cards: ReactElement[], open: (value: string) => void) => ReactNode;
  className?: string;
  cardClassName?: string;
  panelClassName?: string;
  backLabel?: string;
}

/** Inline master/detail: one shared surface, no portal or focus trap. */
export function SharedCard({
  items,
  value,
  defaultValue = null,
  onValueChange,
  renderCards,
  className,
  cardClassName,
  panelClassName,
  backLabel = "Back",
}: SharedCardProps) {
  const [local, setLocal] = useState(defaultValue);
  const active = value === undefined ? local : value;
  const item = items.find((entry) => entry.value === active);
  const selected = item?.value;
  const id = useId();
  const reduce = useReducedMotion();
  const back = useRef<HTMLButtonElement>(null);
  const triggers = useRef(new Map<string, HTMLButtonElement>());
  const previous = useRef(selected);
  const moveFocus = useRef(false);

  function choose(next: string | null) {
    moveFocus.current = true;
    if (value === undefined) setLocal(next);
    onValueChange?.(next);
  }

  // Keep unrelated programmatic changes (e.g. a demo replay) from stealing focus.
  useLayoutEffect(() => {
    const last = previous.current;
    previous.current = selected;
    if (!moveFocus.current || last === selected) return;
    moveFocus.current = false;
    if (selected !== undefined) back.current?.focus({ preventScroll: true });
    else if (last !== undefined) triggers.current.get(last)?.focus({ preventScroll: true });
  }, [selected]);

  const cards = items.map((entry) => (
    <motion.button
      key={entry.value}
      ref={(node) => {
        if (node) triggers.current.set(entry.value, node);
        else triggers.current.delete(entry.value);
      }}
      type="button"
      aria-label={entry.label}
      layoutId={reduce ? undefined : id + entry.value}
      transition={{ layout: { duration: 0.25, ease: EASE_OUT } }}
      onClick={() => choose(entry.value)}
      className={cn(
        "block min-h-11 w-full min-w-0 overflow-hidden rounded-2xl border border-border bg-card text-left text-card-foreground shadow-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
        cardClassName,
      )}
    >
      {entry.cover}
    </motion.button>
  ));

  return (
    <div className={cn("w-full min-w-0", className)}>
      {item ? (
        <motion.section
          key={item.value}
          aria-label={item.label}
          layoutId={reduce ? undefined : id + item.value}
          transition={{ layout: SPRING_LAYOUT }}
          onKeyDown={(event) => {
            if (event.key !== "Escape" || event.defaultPrevented) return;
            event.stopPropagation();
            choose(null);
          }}
          className={cn(
            "min-w-0 overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-md",
            panelClassName,
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-x-3 border-b border-border px-3 py-1">
            <button
              type="button"
              onClick={() => choose(null)}
              ref={back}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
            >
              <ArrowLeft aria-hidden size={15} />
              {backLabel}
            </button>
            <span className="pr-2 text-sm font-medium">{item.label}</span>
          </div>
          <motion.div
            initial={{ opacity: 0, y: reduce ? 0 : 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.19, delay: reduce ? 0 : 0.09, ease: EASE_OUT }}
          >
            {item.details}
          </motion.div>
        </motion.section>
      ) : renderCards ? (
        renderCards(cards, choose)
      ) : (
        <div className="grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
          {cards}
        </div>
      )}
    </div>
  );
}
