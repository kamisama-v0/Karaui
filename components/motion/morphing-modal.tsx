"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";
import {
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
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
    (el) =>
      el.tabIndex >= 0 &&
      !el.closest("[inert]") &&
      el.getClientRects().length > 0,
  );
}

function getCurrentFocusable(panel: HTMLElement | null, viewId: string | null) {
  if (!panel) return [];
  if (viewId) {
    const view = panel.querySelector<HTMLElement>(
      `[data-morphing-modal-view="${CSS.escape(viewId)}"]`,
    );
    if (view) return getFocusable(view);
  }
  return getFocusable(panel);
}

function focusPanel(panel: HTMLElement | null, viewId: string | null) {
  if (!panel) return;
  const focusable = getCurrentFocusable(panel, viewId);
  (focusable[0] ?? panel).focus({ preventScroll: true });
}

export interface MorphingModalProps {
  /** Which view is currently shown. `null` closes the modal. */
  viewId: string | null;
  onClose: () => void;
  children: ReactNode;
  /** "bottom" anchors to the viewport bottom (mobile-like). "center" centers vertically. */
  placement?: "bottom" | "center";
  /** Accessible name. Overrides a heading in the content. */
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
  const generatedTitleId = useId();
  const [labelledBy, setLabelledBy] = useState<string>();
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
      if (event.key !== "Tab") return;
      const panel = panelRef.current;
      const active = document.activeElement;
      const focusable = getCurrentFocusable(panel, viewIdRef.current);
      if (focusable.length === 0) {
        event.preventDefault();
        panel?.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const outside = !panel?.contains(active);
      if (event.shiftKey && (active === first || active === panel || outside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || outside)) {
        event.preventDefault();
        first.focus();
      }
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

  useLayoutEffect(() => {
    if (!open || ariaLabel) {
      setLabelledBy(undefined);
      return;
    }
    const panel = panelRef.current;
    if (!panel) return;

    const syncTitle = () => {
      const view = viewId
        ? panel.querySelector<HTMLElement>(
            `[data-morphing-modal-view="${CSS.escape(viewId)}"]`,
          )
        : panel;
      const heading = view?.querySelector("h1, h2, h3, h4, h5, h6");
      if (!heading) {
        setLabelledBy(undefined);
        return;
      }
      if (!heading.id) heading.id = generatedTitleId;
      setLabelledBy(heading.id);
    };

    syncTitle();
    const observer = new MutationObserver(syncTitle);
    observer.observe(panel, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    return () => observer.disconnect();
  }, [open, viewId, ariaLabel, generatedTitleId]);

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
              aria-label={ariaLabel ?? (labelledBy ? undefined : "Modal")}
              aria-labelledby={ariaLabel ? undefined : labelledBy}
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
