"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";
import { type ReactNode, useEffect, useRef } from "react";
import { EASE_OUT, SPRING_PANEL } from "@/lib/ease";
import { cn } from "@/lib/utils";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[contenteditable='true']",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

function getFocusable(root: HTMLElement | null) {
  if (!root) return [];
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => {
      if (
        el.tabIndex < 0 ||
        el.matches(":disabled") ||
        el.closest("[inert]") ||
        el.getClientRects().length === 0
      ) return false;
      const { visibility } = getComputedStyle(el);
      return visibility !== "hidden" && visibility !== "collapse";
    },
  );
}

function getCurrentFocusable(panel: HTMLElement | null, viewId: string | null) {
  if (!panel) return [];
  const view = viewId
    ? panel.querySelector<HTMLElement>(
        `[data-morphing-modal-view="${CSS.escape(viewId)}"]`,
      )
    : null;
  const focusable = new Set<HTMLElement>();
  const collect = (root: HTMLElement) => {
    for (const el of getFocusable(root)) {
      if (focusable.has(el)) continue;
      focusable.add(el);
      if (
        el.getAttribute("aria-expanded") !== "true" ||
        !el.hasAttribute("aria-haspopup")
      ) continue;
      const ids = el.getAttribute("aria-controls")?.split(/\s+/) ?? [];
      for (const id of ids) {
        const content = document.getElementById(id);
        if (content && !panel.contains(content)) collect(content);
      }
    }
  };
  collect(view ?? panel);
  return Array.from(focusable);
}

function focusPanel(
  panel: HTMLElement | null,
  viewId: string | null,
  from: Element | null = null,
  direction: 1 | -1 = 1,
) {
  if (!panel) return;
  const focusable = getCurrentFocusable(panel, viewId);
  const count = focusable.length;
  const index = from instanceof HTMLElement ? focusable.indexOf(from) : -1;
  const start = index < 0 ? (direction === 1 ? 0 : count - 1) : index + direction;
  for (let offset = 0; offset < count; offset++) {
    const candidate = focusable[(start + offset * direction + count) % count];
    candidate.focus({ preventScroll: from === null });
    if (document.activeElement === candidate) return;
  }
  panel.focus({ preventScroll: from === null });
}

export interface MorphingModalProps {
  /** Which view is currently shown. `null` closes the modal. */
  viewId: string | null;
  onClose: () => void;
  children: ReactNode;
  /** "bottom" anchors to the viewport bottom (mobile-like). "center" centers vertically. */
  placement?: "bottom" | "center";
  /** Accessible name. Defaults to "Modal". */
  ariaLabel?: string;
  className?: string;
}

export function MorphingModal({
  viewId,
  onClose,
  children,
  placement = "bottom",
  ariaLabel,
  className,
}: MorphingModalProps) {
  const open = viewId !== null;
  const reduce = useReducedMotion();
  const enterY = reduce ? 0 : placement === "bottom" ? 40 : 20;
  const enterScale = reduce ? 1 : 0.97;
  const panelRef = useRef<HTMLDivElement>(null);
  const viewIdRef = useRef(viewId);
  const onCloseRef = useRef(onClose);
  const openRef = useRef(open);
  useEffect(() => {
    viewIdRef.current = viewId;
    onCloseRef.current = onClose;
    openRef.current = open;
  });

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const returnTo =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const frame = requestAnimationFrame(() => {
      if (!openRef.current) return;
      focusPanel(panelRef.current, viewIdRef.current);
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (event.defaultPrevented) return;
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || event.defaultPrevented) return;
      event.preventDefault();
      focusPanel(
        panelRef.current,
        viewIdRef.current,
        document.activeElement,
        event.shiftKey ? -1 : 1,
      );
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      openRef.current = false;
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prev;
      if (returnTo?.isConnected) returnTo.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    if (!open || viewId === null) return;
    const frame = requestAnimationFrame(() => {
      if (!openRef.current) return;
      const panel = panelRef.current;
      if (!panel?.isConnected) return;
      const current = panel.querySelector<HTMLElement>(
        `[data-morphing-modal-view="${CSS.escape(viewId)}"]`,
      );
      if (current?.contains(document.activeElement)) return;
      focusPanel(panel, viewId);
    });
    return () => cancelAnimationFrame(frame);
  }, [open, viewId]);

  return (
    <div
      aria-hidden={!open}
      inert={!open}
      className={cn(
        "fixed inset-0 z-[80]",
        open ? "pointer-events-auto" : "pointer-events-none",
      )}
    >
      <motion.button
        type="button"
        aria-label="Close modal"
        tabIndex={-1}
        initial={false}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ duration: 0.2, ease: EASE_OUT }}
        onClick={onClose}
        className={cn(
          "absolute inset-0 bg-background/5 [backdrop-filter:blur(14px)_saturate(140%)] [-webkit-backdrop-filter:blur(14px)_saturate(140%)]",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
      />

      <div
        className={cn(
          "pointer-events-none absolute inset-0 flex justify-center px-4",
          placement === "bottom" ? "items-end pb-8" : "items-center",
        )}
      >
        <AnimatePresence initial={false}>
          {open ? (
            <motion.div
              key="panel"
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label={ariaLabel ?? "Modal"}
              tabIndex={-1}
              layout
              initial={{ opacity: 0, y: enterY, scale: enterScale }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{
                opacity: 0,
                y: enterY,
                scale: reduce ? 1 : 0.98,
                transition: { duration: 0.18, ease: EASE_OUT },
              }}
              transition={SPRING_PANEL}
              className={cn(
                "pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-3xl border border-border bg-background shadow-2xl will-change-transform",
                className,
              )}
            >
              <motion.div layout="position" className="p-5">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={viewId}
                    data-morphing-modal-view={viewId ?? undefined}
                    initial={
                      reduce
                        ? { opacity: 0 }
                        : { opacity: 0, y: 8, filter: "blur(4px)" }
                    }
                    animate={
                      reduce
                        ? {
                            opacity: 1,
                            transition: {
                              duration: 0.18,
                              ease: EASE_OUT,
                            },
                          }
                        : {
                            opacity: 1,
                            y: 0,
                            filter: "blur(0px)",
                            transition: {
                              duration: 0.24,
                              ease: EASE_OUT,
                            },
                          }
                    }
                    exit={
                      reduce
                        ? {
                            opacity: 0,
                            transition: {
                              duration: 0.14,
                              ease: EASE_OUT,
                            },
                          }
                        : {
                            opacity: 0,
                            y: -8,
                            filter: "blur(4px)",
                            transition: {
                              duration: 0.16,
                              ease: EASE_OUT,
                            },
                          }
                    }
                  >
                    {children}
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
