/**
 * Original cel-ink treatment for karaUI's own components. The semantic
 * palette is in styles.ts; these are opt-in surface/interaction rules.
 *
 * Scope boundaries matter: the theme gallery nests independent data-style
 * cards. The installed CSS uses :root because applying a theme is opt-in.
 * @scope is progressive enhancement: older browsers still get all tokens.
 * Touch targets use ::after; our ink strokes use only ::before.
 */
export type ThemeCssRules = { [selector: string]: string | ThemeCssRules };

const BUTTON = '[data-karaui-fx="button"]:not([data-karaui-variant="ghost"]):not([data-karaui-size="icon"])';
const CHOICE = ':is([data-karaui-fx="switch"], [data-karaui-fx="choice"])';
const FIELD = ':is([data-karaui-fx="field"], [data-karaui-fx="composer"])';
const ACTION = '[data-karaui-fx="action"]';
const TOGGLE = '[data-karaui-fx="toggle"]';
const SELECT = '[data-karaui-fx="select"]';
const TAB = '[data-karaui-fx="tab"]';
const PRESS = `:is(${BUTTON}, ${CHOICE}, ${SELECT}, ${TAB}, ${ACTION}, ${TOGGLE}):not(:disabled):not([aria-disabled="true"])`;

const impactStrokes = [
  "linear-gradient(137deg, transparent 37%, var(--sakuga-impact) 39% 61%, transparent 63%) left top / 16px 16px no-repeat",
  "linear-gradient(153deg, transparent 40%, var(--sakuga-ink) 42% 56%, transparent 58%) left 3px bottom 2px / 14px 13px no-repeat",
  "linear-gradient(137deg, transparent 37%, var(--sakuga-impact) 39% 61%, transparent 63%) right bottom / 16px 16px no-repeat",
  "linear-gradient(153deg, transparent 40%, var(--sakuga-ink) 42% 56%, transparent 58%) right 3px top 2px / 14px 13px no-repeat",
  "linear-gradient(20deg, transparent 44%, var(--sakuga-impact) 46% 62%, transparent 64%) left center / 14px 10px no-repeat",
  "linear-gradient(20deg, transparent 44%, var(--sakuga-impact) 46% 62%, transparent 64%) right center / 14px 10px no-repeat",
  "radial-gradient(circle, var(--sakuga-ink) 36%, transparent 40%) left 13px top 0 / 6px 6px no-repeat",
  "radial-gradient(circle, var(--sakuga-ink) 36%, transparent 40%) right 13px bottom 0 / 6px 6px no-repeat",
].join(", ");

/** Shared source of truth for the live site, Copy CSS, and shadcn theme JSON. */
export function sakugaThemeRules(mode: "site" | "installed"): ThemeCssRules {
  const scope = mode === "site" ? '[data-style="sakuga"]' : ":root";
  const boundary = '[data-style]:not([data-style="sakuga"])';
  return {
    "@keyframes karaui-sakuga-impact": {
      "0%": { opacity: "0", scale: ".72 .82" },
      "22%": { opacity: "1", scale: "1.03 1.09" },
      "58%": { opacity: "1", scale: "1.12 1.04" },
      "100%": { opacity: "0", scale: "1.22 1.1" },
    },
    "@keyframes karaui-sakuga-release": {
      "0%": { opacity: ".9", scale: ".84 .92" },
      "28%": { opacity: "1", scale: "1.06 1.15" },
      "62%": { opacity: ".78", scale: "1.17 1.1" },
      "100%": { opacity: "0", scale: "1.25 1.15" },
    },
    [`@scope (${scope}) to (${boundary})`]: {
      [`${BUTTON}, ${SELECT}`]: {
        "border-radius": "var(--radius-lg)",
        "box-shadow": "inset 0 0 0 1.5px var(--sakuga-ink), 3px 3px 0 var(--sakuga-cel)",
        "font-weight": "650",
      },
      "[data-slot=card]": {
        "border-color": "var(--sakuga-ink)",
      },
      "[data-slot=card]:focus-visible": {
        "outline": "2px solid var(--ring)",
        "outline-offset": "3px",
      },
      "[data-karaui-slider-track]": {
        "box-shadow": "inset 0 0 0 1.5px var(--sakuga-ink), 2px 2px 0 var(--sakuga-cel)",
      },
      "[data-karaui-slider]:focus-visible": {
        "outline": "2px solid var(--ring)",
        "outline-offset": "2px",
      },
      [`${ACTION}`]: {
        "box-shadow": "inset 0 0 0 1.5px var(--sakuga-ink), 2px 2px 0 var(--sakuga-cel)",
      },
      [`${TOGGLE}[aria-pressed="true"]`]: {
        "box-shadow": "inset 0 0 0 1px var(--sakuga-ink), 2px 2px 0 var(--sakuga-impact)",
      },
      [`${CHOICE}`]: {
        "box-shadow": "inset 0 0 0 1px var(--sakuga-ink), 2px 2px 0 var(--sakuga-cel)",
      },
      [`${CHOICE}[aria-checked="true"], ${CHOICE}[aria-checked="mixed"]`]: {
        "box-shadow": "inset 0 0 0 1px var(--sakuga-ink), 2px 2px 0 var(--sakuga-impact)",
      },
      [`${FIELD}:not([data-state="error"]):not(:has(input[aria-invalid="true"]))`]: {
        "border-radius": "var(--radius-lg)",
        "border-color": "var(--sakuga-ink)",
        "box-shadow": "2px 2px 0 var(--sakuga-cel)",
      },
      [`${FIELD}:not([data-state="error"]):focus-within`]: {
        "outline": "2px solid var(--ring)",
        "outline-offset": "2px",
        "box-shadow": "inset 0 -2px 0 var(--sakuga-impact), 2px 2px 0 var(--sakuga-cel)",
      },
      [`${TAB}[aria-selected="true"]`]: {
        "font-weight": "650",
        "text-decoration": "underline",
        "text-decoration-color": "var(--sakuga-impact)",
        "text-decoration-thickness": "2px",
        "text-underline-offset": "4px",
      },
      [`${PRESS}:focus-visible`]: {
        "outline": "2px solid var(--ring)",
        "outline-offset": "3px",
      },
      [`${BUTTON}:not(:disabled):not([aria-disabled="true"]):active, ${SELECT}:not(:disabled):not([aria-disabled="true"]):active`]: {
        "box-shadow": "inset 0 0 0 1.5px var(--sakuga-ink), 1px 1px 0 var(--sakuga-cel)",
      },
      "@media (prefers-reduced-motion: no-preference)": {
        [`${PRESS}:active`]: {
          // Independent longhands compose with Motion's existing transforms.
          scale: ".95 .9",
          translate: "1px 1px",
        },
        [`${PRESS}:active::before, ${PRESS}:focus:not(:focus-visible):not(:active)::before`]: {
          content: '""',
          position: "absolute",
          inset: "-10px -14px",
          "pointer-events": "none",
          "z-index": "2",
          background: impactStrokes,
          opacity: "0",
          animation: "karaui-sakuga-impact 240ms cubic-bezier(.18,.7,.25,1) both",
        },
        // Pointer release retriggers even when the same control stays focused.
        // Keyboard navigation never starts this release effect on focus alone.
        [`${PRESS}:focus:not(:focus-visible):not(:active)::before`]: {
          animation: "karaui-sakuga-release 420ms cubic-bezier(.18,.7,.25,1) both",
        },
      },
    },
  };
}

export function renderThemeRules(rules: ThemeCssRules, depth = 0): string {
  return Object.entries(rules).map(([key, value]) => {
    const padding = "  ".repeat(depth);
    return typeof value === "string"
      ? `${padding}${key}: ${value};`
      : `${padding}${key} {\n${renderThemeRules(value, depth + 1)}\n${padding}}`;
  }).join("\n");
}

export function sakugaThemeStylesheet(mode: "site" | "installed") {
  return renderThemeRules(sakugaThemeRules(mode));
}
