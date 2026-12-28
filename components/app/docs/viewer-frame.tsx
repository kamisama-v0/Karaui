"use client";

import { motion, type MotionValue } from "motion/react";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import {
  isHeightMessage,
  isReadyMessage,
  MSG_GRID_REVEAL,
  MSG_PREFS,
  type PrefsMessage,
} from "@/lib/preview-frame";
import { cn } from "@/lib/utils";
import { normalizeSakugaFxText, SAKUGA_FX_ROOT_ATTR } from "@/lib/sakuga-fx-text";

/**
 * The iframe of a bare /preview page. Pushes the page's theme setting, design
 * style and accent into the frame as they change, and hands the frame's
 * reported content height up. Messages are accepted only from this frame's
 * window on this origin.
 */
export function PreviewFrame({
  src,
  title,
  height,
  gridReveal,
  onContentHeight,
  passive,
  className,
}: {
  src: string;
  title: string;
  height: MotionValue<number>;
  gridReveal: { from: number } | null;
  onContentHeight: (height: number, overlayHeight: number, overlayFloor: number) => void;
  /** Ignore pointer input while either resize handle owns the pointer. */
  passive?: boolean;
  className?: string;
}) {
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const onHeightRef = useRef(onContentHeight);
  onHeightRef.current = onContentHeight;

  const postPrefs = useCallback(() => {
    const target = iframeRef.current?.contentWindow;
    if (!target) return;
    const root = document.documentElement;
    const message: PrefsMessage = {
      type: MSG_PREFS,
      theme: themeRef.current ?? null,
      style: root.getAttribute("data-style"),
      accent: root.getAttribute("data-accent"),
      fxText: normalizeSakugaFxText(root.getAttribute(SAKUGA_FX_ROOT_ATTR)),
    };
    target.postMessage(message, window.location.origin);
  }, []);

  useLayoutEffect(() => {
    iframeRef.current?.contentWindow?.postMessage(
      { type: MSG_GRID_REVEAL, from: gridReveal?.from ?? null },
      window.location.origin,
    );
  }, [gridReveal]);

  // Theme setting changes (light/dark/system) are pushed right away; the
  // observer below catches the class flip as well as style/accent changes.
  useEffect(() => {
    themeRef.current = theme;
    postPrefs();
  }, [theme, postPrefs]);

  useEffect(() => {
    const observer = new MutationObserver(postPrefs);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-style", "data-accent", SAKUGA_FX_ROOT_ATTR],
    });
    return () => observer.disconnect();
  }, [postPrefs]);

  useEffect(() => {
    const origin = window.location.origin;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== origin) return;
      if (!iframeRef.current || event.source !== iframeRef.current.contentWindow) return;
      if (isHeightMessage(event.data)) {
        const overlay = event.data.overlayHeight ?? 0;
        onHeightRef.current(event.data.height, overlay, event.data.overlayFloor ?? overlay);
      }
      else if (isReadyMessage(event.data)) postPrefs();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [postPrefs]);

  return (
    <motion.iframe
      ref={iframeRef}
      src={src}
      title={title}
      loading="lazy"
      onLoad={postPrefs}
      className={cn("block w-full border-0 bg-background", passive && "pointer-events-none", className)}
      style={{ height }}
    />
  );
}
