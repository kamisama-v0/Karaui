"use client";

import { useTheme } from "next-themes";
import { type ReactNode, useEffect, useRef } from "react";
import { isAccentColor } from "@/lib/accents";
import {
  anchoredOverlayHeight,
  centeredOverlayHeight,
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
    const panelHeight = Math.max(panel.offsetHeight, panel.scrollHeight, target.offsetHeight);
    if (panelHeight === 0) continue;
    if (getComputedStyle(panel).position === "fixed") {
      const anchor = trigger.getBoundingClientRect();
      overlayHeight = Math.max(overlayHeight, anchoredOverlayHeight(naturalHeight, anchor.top - rect.top, anchor.bottom - rect.top, panelHeight));
    } else {
      const top = panel.getBoundingClientRect().top - rect.top;
      overlayHeight = Math.max(overlayHeight, centeredOverlayHeight(naturalHeight, top, top + panelHeight));
    }
  }
  return { height: Math.ceil(Math.max(naturalHeight, content.scrollHeight)), overlayHeight, panels };
}

/** Bare /preview route: synchronizes theme prefs and bounded content sizing.
 * Opened directly, the saved preferences already apply before first paint. */
export function PreviewFrameBridge({ children }: { children: ReactNode }) {
  const contentRef = useRef<HTMLDivElement>(null);
  const { theme, setTheme } = useTheme();
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const parent = window.parent;
    const el = contentRef.current;
    if (parent === window || !el) return;
    const content = el;
    const origin = window.location.origin;

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== origin || event.source !== parent) return;
      if (!isPrefsMessage(event.data)) return;
      applyPrefs(event.data);
      const next = event.data.theme;
      if (next && next !== themeRef.current) setTheme(next);
    };
    window.addEventListener("message", onMessage);
    parent.postMessage({ type: MSG_READY }, origin);

    let lastHeight = -1;
    let lastOverlay = -1;
    let frame = 0;
    const observed = new Set<HTMLElement>();
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(report);
    };
    const resize = new ResizeObserver(schedule);
    function report() {
      frame = 0;
      const { height, overlayHeight, panels } = measurePreview(content);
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
      if (height === lastHeight && overlayHeight === lastOverlay) return;
      lastHeight = height;
      lastOverlay = overlayHeight;
      parent.postMessage({ type: MSG_HEIGHT, height, overlayHeight }, origin);
    }
    // Child/ARIA changes catch portals and absolutely positioned menu opens.
    // Do not observe Motion's per-frame style writes across the document.
    const mutations = new MutationObserver(schedule);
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
      window.removeEventListener("resize", schedule);
      mutations.disconnect();
      resize.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [setTheme]);

  return (
    <div data-preview-stage="" className="flex min-h-dvh items-center justify-center">
      <div ref={contentRef} className="flex w-full min-w-0 justify-center px-4 py-12">
        {children}
      </div>
    </div>
  );
}
