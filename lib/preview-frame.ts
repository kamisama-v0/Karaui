import { isSakugaFxText } from "@/lib/sakuga-fx-text";

/*
 * Shared pieces of the block viewer: frame sizing rules plus the message
 * protocol between a docs page (parent) and the bare /preview/<category>/<slug>
 * page it embeds in an <iframe>. Both sides are same-origin; each still checks
 * event.origin and event.source before trusting a message, and these guards
 * check the payload shape.
 */

export type ViewerPreset = "desktop" | "tablet" | "mobile";
export type ViewerKind = "block" | "primitive";

/** Frame widths the Tablet and Mobile presets snap to. Desktop fills the row. */
export const PRESET_WIDTHS = { tablet: 768, mobile: 375 } as const;

/** Narrowest width the drag handle allows (unless the row itself is narrower). */
export const MIN_FRAME_WIDTH = 320;
/** Deliberate manual expansion can exceed the auto-fit cap without an unbounded frame. */
export const MAX_MANUAL_FRAME_HEIGHT = 1600;

/**
 * Height bounds for the iframe, which reports its content height (the widget
 * plus the stage's 48px top/bottom padding). Frames hug their content; taller
 * content scrolls inside the frame.
 */
export const FRAME_BOUNDS: Record<ViewerKind, { min: number; max: number; initial: number }> = {
  block: { min: 320, max: 900, initial: 480 },
  primitive: { min: 240, max: 900, initial: 320 },
};

/** Viewer max widths: widget-sized blocks by default, page-like blocks wide. */
export const VIEWER_MAX_WIDTH = {
  default: "max-w-5xl",
  wide: "max-w-6xl",
} as const;

export const MSG_HEIGHT = "karaui-preview:height";
export const MSG_READY = "karaui-preview:ready";
export const MSG_GRID_REVEAL = "karaui-preview:grid-reveal";
export const MSG_PREFS = "karaui-preview:prefs";

export type HeightMessage = {
  type: typeof MSG_HEIGHT;
  height: number;
  /** Generous target height for open anchored panels. */
  overlayHeight?: number;
  /** Minimum safe panel room, before animating remaining target headroom. */
  overlayFloor?: number;
};
export type ReadyMessage = { type: typeof MSG_READY };
/** Decorative background reveal after an urgent, non-animated viewport fit. */
export type GridRevealMessage = { type: typeof MSG_GRID_REVEAL; from: number | null };
export type PrefsMessage = {
  type: typeof MSG_PREFS;
  /** next-themes setting ("light" | "dark" | "system"), not the resolved one. */
  theme: string | null;
  /** data-style on the parent's <html>, null when the default style. */
  style: string | null;
  /** data-accent on the parent's <html>, null when the default accent. */
  accent: string | null;
  /** Normalized inert custom FX label. Older frame versions may omit it. */
  fxText?: string;
};

export function previewPath(previewKey: string) {
  return `/preview/${previewKey}`;
}

export function clampFrameHeight(height: number, kind: ViewerKind = "primitive") {
  const { min, max } = FRAME_BOUNDS[kind];
  return Math.min(max, Math.max(min, Math.ceil(height)));
}

/** Open overlays receive temporary headroom, even while manual height is selected. */
export function resolveFrameHeight(
  contentHeight: number | null,
  overlayHeight: number,
  requested: number | null,
  kind: ViewerKind = "primitive",
) {
  const auto = clampFrameHeight(contentHeight ?? FRAME_BOUNDS[kind].initial, kind);
  const overlay = clampFrameHeight(overlayHeight, kind);
  const manual = requested === null ? auto : clampManualFrameHeight(requested, kind);
  return Math.max(manual, overlay);
}

export function clampManualFrameHeight(height: number, kind: ViewerKind = "primitive") {
  return Math.min(MAX_MANUAL_FRAME_HEIGHT, Math.max(FRAME_BOUNDS[kind].min, Math.round(height)));
}

/** Required viewport for an absolutely positioned panel around centered content.
 * The relative geometry is independent of the current iframe height. */
export function centeredOverlayHeight(contentHeight: number, top: number, bottom: number, padding = 24) {
  return Math.ceil(contentHeight + 2 * Math.max(0, padding - top, bottom + padding - contentHeight));
}

/** A portalled popup can flip to the roomier side of its anchor. Measure its
 * natural panel, not document.scrollHeight (which is at least the viewport). */
export function anchoredOverlayHeight(contentHeight: number, triggerTop: number, triggerBottom: number, panelHeight: number, padding = 24) {
  const room = Math.max(0, triggerTop, contentHeight - triggerBottom);
  return Math.ceil(contentHeight + 2 * Math.max(0, panelHeight + padding - room));
}

/** A real iframe viewport cannot reveal content outside its own boundaries.
 * Reserve the minimum panel room first, then animate the remaining distance.
 * Never animate direct manipulation or reduced-motion changes. */
export function planFrameHeightTransition(current: number, target: number, floor: number, instant: boolean) {
  const from = instant ? target : Math.max(current, Math.min(floor, target));
  return { from, to: target, animate: !instant && Math.abs(target - from) >= 1 };
}

/** Clamp a requested frame width to the row: at least MIN_FRAME_WIDTH, at most `available`. */
export function clampFrameWidth(width: number, available: number) {
  const min = Math.min(MIN_FRAME_WIDTH, available);
  return Math.round(Math.min(available, Math.max(min, width)));
}

/** Width a preset asks for; null means "fill the row" (Desktop). */
export function presetTarget(preset: ViewerPreset): number | null {
  return preset === "desktop" ? null : PRESET_WIDTHS[preset];
}

/** The preset a requested width corresponds to, or null after a free drag. */
export function presetFor(requested: number | null): ViewerPreset | null {
  if (requested === null) return "desktop";
  if (requested === PRESET_WIDTHS.tablet) return "tablet";
  if (requested === PRESET_WIDTHS.mobile) return "mobile";
  return null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function isHeightMessage(data: unknown): data is HeightMessage {
  return (
    isRecord(data) &&
    data.type === MSG_HEIGHT &&
    typeof data.height === "number" &&
    Number.isFinite(data.height) &&
    data.height >= 0 &&
    (data.overlayHeight === undefined ||
      (typeof data.overlayHeight === "number" &&
        Number.isFinite(data.overlayHeight) &&
        data.overlayHeight >= 0)) &&
    (data.overlayFloor === undefined ||
      (typeof data.overlayFloor === "number" &&
        Number.isFinite(data.overlayFloor) &&
        data.overlayFloor >= 0 &&
        typeof data.overlayHeight === "number" &&
        data.overlayFloor <= data.overlayHeight))
  );
}

export function isGridRevealMessage(data: unknown): data is GridRevealMessage {
  return isRecord(data) && data.type === MSG_GRID_REVEAL &&
    (data.from === null || (typeof data.from === "number" && Number.isFinite(data.from) && data.from >= 0 && data.from <= MAX_MANUAL_FRAME_HEIGHT));
}

export function isReadyMessage(data: unknown): data is ReadyMessage {
  return isRecord(data) && data.type === MSG_READY;
}

const nullableString = (value: unknown) => value === null || typeof value === "string";

export function isPrefsMessage(data: unknown): data is PrefsMessage {
  return (
    isRecord(data) &&
    data.type === MSG_PREFS &&
    nullableString(data.theme) &&
    nullableString(data.style) &&
    nullableString(data.accent) &&
    (data.fxText === undefined || isSakugaFxText(data.fxText))
  );
}
