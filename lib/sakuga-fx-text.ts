/** Local FX preferences are data, never CSS/HTML or executable source. */
export const SAKUGA_FX_STORAGE_KEY = "karaui-sakuga-fx-text";
export const SAKUGA_FX_ROOT_ATTR = "data-karaui-sakuga-text";
export const SAKUGA_FX_OVERRIDE_ATTR = "data-karaui-fx-override";
export const SAKUGA_FX_MAX_GRAPHEMES = 18;
export const SAKUGA_FX_MAX_INPUT = 512;
const MAX_CODE_POINTS = 72;

// Remove controls, line breaks, bidi overrides/isolate controls and lone
// surrogates. Keep visible RTL text, normal spaces, CJK, combining marks,
// variation selectors and emoji ZWJ sequences.
// biome-ignore lint/suspicious/noControlCharactersInRegex: explicitly reject control characters in untrusted plain-text preferences.
const INVISIBLE = /[\u0000-\u001f\u007f-\u009f\u061c\u200b\u200e\u200f\u2028-\u202e\u2060\u2066-\u2069\ufeff\ud800-\udfff]/gu;

const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;

export function normalizeSakugaFxText(value: unknown): string {
  if (typeof value !== "string") return "";
  const clean = value.slice(0, SAKUGA_FX_MAX_INPUT).replace(INVISIBLE, "").normalize("NFC").replace(/\s+/gu, " ").trim();
  const parts = segmenter
    ? Array.from(segmenter.segment(clean), ({ segment }) => segment)
    : Array.from(clean);
  let count = 0;
  const kept: string[] = [];
  for (const part of parts) {
    const size = Array.from(part).length;
    if (kept.length >= SAKUGA_FX_MAX_GRAPHEMES || count + size > MAX_CODE_POINTS) break;
    kept.push(part);
    count += size;
  }
  return kept.join("").trim();
}

export function isSakugaFxText(value: unknown): value is string {
  return typeof value === "string" && value.length <= SAKUGA_FX_MAX_INPUT && normalizeSakugaFxText(value) === value;
}

export function applySakugaFxText(root: HTMLElement, value: unknown) {
  const normalized = normalizeSakugaFxText(value);
  if (normalized) root.setAttribute(SAKUGA_FX_ROOT_ATTR, normalized);
  else root.removeAttribute(SAKUGA_FX_ROOT_ATTR);
  return normalized;
}

/** A component or its surrounding wrapper can override the global preference
 * without requiring the component to forward an additional prop. */
export function applySakugaControlFxText(controlOrWrapper: HTMLElement, value: unknown) {
  const text = normalizeSakugaFxText(value);
  if (text) controlOrWrapper.setAttribute("data-sakuga-text", text);
  else controlOrWrapper.removeAttribute("data-sakuga-text");
  return text;
}

export type SakugaFxScope = "site" | "installed";

const MARKER = "[data-karaui-fx]";
const BOUND_ATTR = "data-karaui-fx-bound";
const BURST_ATTR = "data-karaui-fx-burst";
const PRESS_TYPES = new Set(["button", "switch", "choice", "select", "tab", "action", "toggle"]);

function inSakugaScope(control: Element, scope: SakugaFxScope) {
  const nearest = control.closest("[data-style]");
  return nearest ? nearest.getAttribute("data-style") === "sakuga" : scope === "installed";
}

function textForControl(control: Element, root: HTMLElement) {
  const local = control.closest("[data-sakuga-text]");
  // Wrapper overrides cannot leak across an intervening independent style.
  const sameScope = local && local.closest("[data-style]") === control.closest("[data-style]");
  return (sameScope ? normalizeSakugaFxText(local.getAttribute("data-sakuga-text")) : "") ||
    normalizeSakugaFxText(root.getAttribute(SAKUGA_FX_ROOT_ATTR));
}

function canBurst(control: Element) {
  const type = control.getAttribute("data-karaui-fx");
  if (!type || !PRESS_TYPES.has(type) || control.matches(':disabled,[aria-disabled="true"]')) return false;
  return type !== "button" || (control.getAttribute("data-karaui-variant") !== "ghost" && control.getAttribute("data-karaui-size") !== "icon");
}

/**
 * Native activation bridge used by the site and its same-origin demo frames.
 * Set inert attributes on only the themed, marked control; CSS attr() paints
 * text. Keyboard-generated trusted clicks get the same release animation.
 * No global animation loop, HTML parser, CSS construction or network.
 */
export function bindSakugaFxText(
  doc: Document,
  { scope = "site" }: { scope?: SakugaFxScope } = {},
) {
  const view = doc.defaultView;
  if (!view) return () => {};
  const root = doc.documentElement;
  const timers = new Map<Element, number>();
  const phases = new WeakMap<Element, "a" | "b">();

  const clearBurst = (control: Element) => {
    const timer = timers.get(control);
    if (timer !== undefined) view.clearTimeout(timer);
    timers.delete(control);
    control.removeAttribute(BURST_ATTR);
  };
  const syncControl = (control: Element) => {
    if (!inSakugaScope(control, scope)) {
      control.removeAttribute(BOUND_ATTR);
      control.removeAttribute(SAKUGA_FX_OVERRIDE_ATTR);
      clearBurst(control);
      return;
    }
    control.setAttribute(BOUND_ATTR, "");
    const text = textForControl(control, root);
    if (text) control.setAttribute(SAKUGA_FX_OVERRIDE_ATTR, text);
    else control.removeAttribute(SAKUGA_FX_OVERRIDE_ATTR);
  };
  const syncExisting = () => {
    // Avoid modifying still-unhydrated controls. Delegated activation binds
    // new controls just before they need the attribute; only existing bound
    // controls need updating when preference or scope changes.
    for (const control of doc.querySelectorAll(`[${BOUND_ATTR}]`)) syncControl(control);
  };
  const eventControl = (event: Event) =>
    event.target instanceof view.Element ? event.target.closest(MARKER) : null;
  const beforeActivation = (event: Event) => {
    const control = eventControl(event);
    if (control) syncControl(control);
  };
  const click = (event: Event) => {
    const control = eventControl(event);
    if (!control) return;
    syncControl(control);
    if (!event.isTrusted || !inSakugaScope(control, scope) || !canBurst(control) || view.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const existing = timers.get(control);
    if (existing !== undefined) view.clearTimeout(existing);
    const phase = phases.get(control) === "a" ? "b" : "a";
    phases.set(control, phase);
    control.setAttribute(BURST_ATTR, phase);
    timers.set(control, view.setTimeout(() => clearBurst(control), 580));
  };

  const rootObserver = new view.MutationObserver(syncExisting);
  rootObserver.observe(root, { attributes: true, attributeFilter: [SAKUGA_FX_ROOT_ATTR, "data-style"] });
  doc.addEventListener("pointerdown", beforeActivation, true);
  doc.addEventListener("keydown", beforeActivation, true);
  doc.addEventListener("focusin", beforeActivation, true);
  doc.addEventListener("click", click, true);
  syncExisting();

  return () => {
    rootObserver.disconnect();
    doc.removeEventListener("pointerdown", beforeActivation, true);
    doc.removeEventListener("keydown", beforeActivation, true);
    doc.removeEventListener("focusin", beforeActivation, true);
    doc.removeEventListener("click", click, true);
    for (const control of timers.keys()) clearBurst(control);
    for (const control of doc.querySelectorAll(`[${BOUND_ATTR}]`)) {
      control.removeAttribute(BOUND_ATTR);
      control.removeAttribute(SAKUGA_FX_OVERRIDE_ATTR);
    }
  };
}
