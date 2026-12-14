"use client";

import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useId, useState } from "react";

export function PeelNote({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="mx-auto w-full max-w-80 text-left">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="group relative isolate flex min-h-20 w-full items-center justify-between gap-4 overflow-hidden rounded-xl border border-border bg-card p-4 text-left text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="min-w-0">
          <span className="block font-semibold">{title}</span>
          <span className="mt-1 block text-xs text-muted-foreground">{open ? "Fold note" : "Peel to read"}</span>
        </span>
        <span aria-hidden="true" className="mr-2 font-mono text-lg text-muted-foreground">{open ? "−" : "+"}</span>
        <span aria-hidden="true" className={`pointer-events-none absolute right-0 top-0 size-7 origin-top-right bg-primary/25 [clip-path:polygon(0_0,100%_0,100%_100%)] motion-safe:transition-transform ${open ? "scale-150" : "group-hover:scale-125 group-focus-visible:scale-125"}`} />
      </button>
      <div id={id} style={{ perspective: 700 }}>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              className="motion-reduce:!transform-none motion-reduce:!opacity-100 mt-2 origin-top rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground"
              initial={{ rotateX: -75, opacity: 0 }}
              animate={{ rotateX: 0, opacity: 1 }}
              exit={{ rotateX: -75, opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 27 }}
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
