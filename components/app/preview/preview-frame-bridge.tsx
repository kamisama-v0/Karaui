"use client";

import { useTheme } from "next-themes";
import { type ReactNode, useEffect, useRef } from "react";
import { isAccentColor } from "@/lib/accents";
import {
  anchoredOverlayHeight,
  centeredOverlayHeight,
  isGridRevealMessage,
  isPrefsMessage,
  MSG_HEIGHT,
  MSG_READY,
  type PrefsMessage,
} from "@/lib/preview-frame";
import { DEFAULT_STYLE, isDesignStyleId } from "@/lib/styles";
import { applySakugaFxText } from "@/lib/sakuga-fx-text";

function applyPrefs(
  { style, accent, fxText }: PrefsMessage,
  root: HTMLElement = document.documentElement,
) {
  if (isDesignStyleId(style) && style !== DEFAULT_STYLE) root.setAttribute("data-style", style);
  else root.removeAttribute("data-style");
  if (isAccentColor(accent) && accent !== "default") root.setAttribute("data-accent", accent);
  else root.removeAttribute("data-accent");
  applySakugaFxText(root, fxText);
}

/** Find the actual positioned surface, not a scrollable list inside it. */
function popupSurface(target: HTMLElement, content: HTMLElement) {
  const marked = target.closest<HTMLElement>("[data-karaui-preview-overlay]");
  if (marked) return marked;
  for (let node: HTMLElement | null = target; node && node !== content && node !== document.body; node = node.parentElement) {
    const position = getComputedStyle(node).position;
    if (position === "absolute" || position === "fixed") return node;
  }
  return null;
}

/** Layout position without transient scale/translation in a panel's entrance. */
function layoutTop(element: HTMLElement) {
  let top = 0;
  for (let node: HTMLElement | null = element; node; ) {
    top += node.offsetTop;
    node = node.offsetParent instanceof HTMLElement ? node.offsetParent : null;
  }
  return top;
}

/**
 * Measure the preview's intrinsic widget and any open anchored menu. Fixed
 * portals are outside the content box; absolute menus don't resize it, so
 * observing only contentRef clips both. Never use document.scrollHeight:
 * the centered stage is already at least one viewport tall.
 */
function measurePreview(content: HTMLElement) {
  const rect = content.getBoundingClientRect();
  const naturalHeight = Math.ceil(rect.height);
  const panels = new Set<HTMLElement>();
  let overlayHeight = 0;
  let overlayFloor = 0;

  for (const trigger of document.querySelectorAll<HTMLElement>('[aria-expanded="true"][aria-controls]')) {
    const id = trigger.getAttribute("aria-controls");
    const target = id ? document.getElementById(id) : null;
    if (!target || target.closest("[inert],[aria-hidden=true]")) continue;
    // Don't expand for ordinary flow disclosures or viewport-sized dialogs.
    if (!target.matches('[role="listbox"],[role="menu"]') && !target.closest("[data-karaui-preview-overlay]")) continue;
    const panel = popupSurface(target, content);
    if (!panel || panels.has(panel)) continue;
    panels.add(panel);
    // The outer shell may be animating from zero; scrollHeight is the natural
    // panel extent, while target.offsetHeight respects its internal scroll cap.
    const comboboxBody = panel.hasAttribute("data-combobox-content") ? panel.firstElementChild : null;
    // The combobox shell itself springs past its natural content height. Its
    // measured inner body is independent of that animation and the viewport.
    const panelHeight = comboboxBody instanceof HTMLElement
      ? comboboxBody.offsetHeight + panel.offsetHeight - panel.clientHeight
      : Math.max(panel.offsetHeight, panel.scrollHeight, target.offsetHeight);
    if (panelHeight === 0) continue;
    if (getComputedStyle(panel).position === "fixed") {
      const anchor = trigger.getBoundingClientRect();
      const top = anchor.top - rect.top;
      const bottom = anchor.bottom - rect.top;
      // A fixed portal needs its side offset and viewport clearance now;
      // the extra 24px breathing room can arrive with the frame transition.
      overlayHeight = Math.max(overlayHeight, anchoredOverlayHeight(naturalHeight, top, bottom, panelHeight));
      overlayFloor = Math.max(overlayFloor, anchoredOverlayHeight(naturalHeight, top, bottom, panelHeight, comboboxBody ? 16 : 24));
    } else {
      const top = layoutTop(panel) - layoutTop(content);
      overlayHeight = Math.max(overlayHeight, centeredOverlayHeight(naturalHeight, top, top + panelHeight));
      overlayFloor = Math.max(overlayFloor, centeredOverlayHeight(naturalHeight, top, top + panelHeight, panel.hasAttribute("data-karaui-preview-overlay") ? 12 : 24));
    }
  }
  return { height: Math.ceil(Math.max(naturalHeight, content.scrollHeight)), overlayHeight, overlayFloor, panels };
}

/** Bare /preview route: synchronizes theme prefs and bounded content sizing.
 * Opened directly, the saved preferences already apply before first paint. */
export function PreviewFrameBridge({ children }: { children: ReactNode }) {
  const contentRef = useRef<HTMLDivElement>(null);
  const gridRevealRef = useRef<HTMLDivElement>(null);
  const { theme, setTheme } = useTheme();
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const parent = window.parent;
    const el = contentRef.current;
    if (parent === window || !el) return;
    const content = el;
    const origin = window.location.origin;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let revealAnimation: Animation | null = null;
    let revealFrame = 0;
    const cancelReveal = () => {
      if (revealFrame) cancelAnimationFrame(revealFrame);
      revealFrame = 0;
      revealAnimation?.cancel();
      revealAnimation = null;
    };
    const showGrid = (from: number | null) => {
      cancelReveal();
      if (from === null || reducedMotion.matches) return;
      // Wait until the parent has applied its safe viewport size; this element
      // paints behind controls and never changes document or overlay geometry.
      revealFrame = requestAnimationFrame(() => {
        revealFrame = 0;
        const node = gridRevealRef.current;
        if (!node || reducedMotion.matches || innerHeight <= from + 1) return;
        revealAnimation = node.animate([
          { clipPath: `inset(${from}px 0 0 0)`, opacity: 1 },
          { clipPath: "inset(100% 0 0 0)", opacity: 0.85 },
        ], { duration: 280, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      });
    };
    reducedMotion.addEventListener("change", cancelReveal);
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== origin || event.source !== parent) return;
      if (isGridRevealMessage(event.data)) {
        showGrid(event.data.from);
        return;
      }
      if (!isPrefsMessage(event.data)) return;
      applyPrefs(event.data);
      const next = event.data.theme;
      if (next && next !== themeRef.current) setTheme(next);
    };
    window.addEventListener("message", onMessage);
    parent.postMessage({ type: MSG_READY }, origin);

    let lastHeight = -1;
    let lastOverlay = -1;
    let lastFloor = -1;
    let frame = 0;
    const observed = new Set<HTMLElement>();
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(report);
    };
    const resize = new ResizeObserver(schedule);
    function report() {
      frame = 0;
      const { height, overlayHeight, overlayFloor, panels } = measurePreview(content);
      for (const panel of observed) {
        if (!panels.has(panel)) {
          resize.unobserve(panel);
          observed.delete(panel);
        }
      }
      for (const panel of panels) {
        if (!observed.has(panel)) {
          resize.observe(panel);
          observed.add(panel);
        }
      }
      if (height === lastHeight && overlayHeight === lastOverlay && overlayFloor === lastFloor) return;
      lastHeight = height;
      lastOverlay = overlayHeight;
      lastFloor = overlayFloor;
      parent.postMessage({ type: MSG_HEIGHT, height, overlayHeight, overlayFloor }, origin);
    }
    // Child/ARIA changes catch portals and absolutely positioned menu opens.
    // Do not observe Motion's per-frame style writes across the document.
    const mutations = new MutationObserver((changes) => {
      // Opening a menu is a discrete layout change. Send its clearance as
      // soon as the mutation batch lands instead of waiting another paint.
      const opens = changes.some(({ type, target, attributeName }) =>
        type === "attributes" && attributeName === "aria-expanded" &&
        target instanceof HTMLElement && target.getAttribute("aria-expanded") === "true",
      );
      if (opens) {
        if (frame) cancelAnimationFrame(frame);
        report();
      } else schedule();
    });
    mutations.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["aria-expanded", "aria-controls", "aria-hidden", "inert", "data-state"],
    });
    resize.observe(el);
    window.addEventListener("resize", schedule);
    report();

    return () => {
      window.removeEventListener("message", onMessage);
      reducedMotion.removeEventListener("change", cancelReveal);
      cancelReveal();
      window.removeEventListener("resize", schedule);
      mutations.disconnect();
      resize.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [setTheme]);

  return (
    <div data-preview-stage="" className="flex min-h-dvh items-center justify-center">
      <div ref={gridRevealRef} aria-hidden="true" data-preview-grid-reveal="" className="pointer-events-none fixed inset-0 -z-10 opacity-0 motion-reduce:hidden" />
      <div ref={contentRef} className="flex w-full min-w-0 justify-center px-4 py-12">
        {children}
      </div>
    </div>
  );
}
