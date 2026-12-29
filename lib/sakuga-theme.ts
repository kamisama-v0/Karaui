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
const PICKER = '[data-karaui-fx="picker"]';
const FIELD = `:is([data-karaui-fx="field"], [data-karaui-fx="composer"], ${PICKER})`;
const ACTION = '[data-karaui-fx="action"]';
const TOGGLE = '[data-karaui-fx="toggle"]';
const SELECT = '[data-karaui-fx="select"]';
const TAB = '[data-karaui-fx="tab"]';
const PRESS = `:is(${BUTTON}, ${CHOICE}, ${SELECT}, ${TAB}, ${ACTION}, ${TOGGLE}):not(:disabled):not([aria-disabled="true"])`;
const PICKER_OPEN = `${PICKER}[data-state="open"]`;
const pressEffect = (attr = "") => [
  `${PRESS}${attr}:active::before`,
  `${PRESS}${attr}:not([data-karaui-fx-bound]):focus:not(:focus-visible):not(:active)::before`,
  `${PRESS}${attr}[data-karaui-fx-burst]::before`,
  `${PICKER_OPEN}${attr}::before`,
].join(", ");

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
  const releaseFrames = {
    "0%": { opacity: ".9", scale: ".84 .92" },
    "28%": { opacity: "1", scale: "1.06 1.15" },
    "62%": { opacity: ".78", scale: "1.17 1.1" },
    "100%": { opacity: "0", scale: "1.25 1.15" },
  };
  // Keep horizontal impact growth inside the control's anchored side on
  // phone-width previews (including a full-width button, not just centered demos).
  const compactImpact = {
    "0%": { opacity: "0", scale: ".8 .82" },
    "22%": { opacity: "1", scale: "1 1.09" },
    "58%": { opacity: "1", scale: "1 1.04" },
    "100%": { opacity: "0", scale: "1 1.1" },
  };
  const compactRelease = {
    "0%": { opacity: ".9", scale: ".84 .92" },
    "28%": { opacity: "1", scale: "1 1.15" },
    "62%": { opacity: ".78", scale: "1 1.1" },
    "100%": { opacity: "0", scale: "1 1.15" },
  };
  const globalAttr = '[data-karaui-fx-override]:not([data-karaui-fx-override=""])';
  const localAttr = '[data-sakuga-text]:not([data-sakuga-text=""])';
  const customText = (attr: string): ThemeCssRules => ({
    content: `attr(${attr}) / ""`,
    display: "block",
    "text-align": "end",
    "text-overflow": "ellipsis",
    overflow: "hidden",
    "inset-inline-start": "auto",
    "inset-inline-end": "0px",
    "inline-size": "max(4.5em, 100%)",
    "max-inline-size": "min(18ch, 65vw)",
    "transform-origin": "right top",
    rotate: "-4deg",
    "unicode-bidi": "isolate",
  });
  return {
    "@keyframes karaui-sakuga-impact": {
      "0%": { opacity: "0", scale: ".72 .82" },
      "22%": { opacity: "1", scale: "1.03 1.09" },
      "58%": { opacity: "1", scale: "1.12 1.04" },
      "100%": { opacity: "0", scale: "1.22 1.1" },
    },
    "@keyframes karaui-sakuga-release": releaseFrames,
    "@keyframes karaui-sakuga-release-alt": releaseFrames,
    "@keyframes karaui-sakuga-impact-compact": compactImpact,
    "@keyframes karaui-sakuga-release-compact": compactRelease,
    "@keyframes karaui-sakuga-release-compact-alt": compactRelease,
    [`@scope (${scope}) to (${boundary})`]: {
      [`${BUTTON}, ${SELECT}`]: {
        "border-radius": "var(--radius-lg)",
        "box-shadow": "inset 0 0 0 1.5px var(--sakuga-ink), 3px 3px 0 var(--sakuga-cel)",
        "font-weight": "650",
        "--sakuga-fx-lettering": '"ドン!"',
      },
      [`${BUTTON}[data-karaui-ripple]`]: { overflow: "visible" },
      [`${SELECT}, ${TAB}, ${PICKER}`]: { "--sakuga-fx-lettering": '"パッ!"' },
      [PICKER]: { position: "relative" },
      [`${CHOICE}, ${TOGGLE}`]: { "--sakuga-fx-lettering": '"カチッ!"' },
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
        "--sakuga-fx-lettering": '"シュッ!"',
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
        [pressEffect()]: {
          // Empty CSS alternative text keeps the decorative Japanese glyphs
          // out of accessible names. Local fonts, not an imported font/asset.
          content: 'var(--sakuga-fx-lettering, "ドン!") / ""',
          position: "absolute",
          inset: "-24px 0 -11px",
          "inset-inline-start": "auto",
          "inset-inline-end": "0px",
          "inline-size": "max(4.5em, 100%)",
          "max-inline-size": "min(65vw, 32rem)",
          "transform-origin": "right top",
          display: "flex",
          "align-items": "flex-start",
          "justify-content": "flex-end",
          "font-family": '"Noto Sans CJK JP", "Yu Gothic", "Hiragino Sans", Meiryo, sans-serif',
          "font-weight": "900",
          "font-style": "italic",
          "font-size": "clamp(19px, 2em, 34px)",
          "line-height": "1",
          "letter-spacing": "-.06em",
          "white-space": "nowrap",
          color: "var(--sakuga-ink)",
          "text-shadow": "-1px -1px 0 var(--background), 1px -1px 0 var(--background), -1px 1px 0 var(--background), 1px 1px 0 var(--background), 3px 3px 0 var(--sakuga-impact)",
          rotate: "-7deg",
          "pointer-events": "none",
          "z-index": "2",
          background: impactStrokes,
          opacity: "0",
          animation: "karaui-sakuga-impact 320ms cubic-bezier(.18,.7,.25,1) both",
        },
        // Pointer release retriggers even when the same control stays focused.
        // Keyboard navigation never starts this release effect on focus alone.
        [`${PRESS}:not([data-karaui-fx-bound]):focus:not(:focus-visible):not(:active)::before, ${PRESS}[data-karaui-fx-burst="a"]::before, ${PICKER_OPEN}::before`]: {
          animation: "karaui-sakuga-release 540ms cubic-bezier(.18,.7,.25,1) both",
        },
        [`${PRESS}[data-karaui-fx-burst="b"]::before`]: {
          animation: "karaui-sakuga-release-alt 540ms cubic-bezier(.18,.7,.25,1) both",
        },
        [`${CHOICE}:active::before, ${CHOICE}:not([data-karaui-fx-bound]):focus:not(:focus-visible):not(:active)::before, ${CHOICE}[data-karaui-fx-burst]::before`]: {
          "justify-content": "flex-start",
          "inset-inline-start": "0px",
          "inset-inline-end": "auto",
          "transform-origin": "left top",
        },
        // CSS attr() reads inert element data: strings never become CSS source.
        [pressEffect(globalAttr)]: customText("data-karaui-fx-override"),
        // Explicit per-control labels take precedence over the site's setting.
        [pressEffect(localAttr)]: customText("data-sakuga-text"),
        [`${CHOICE}[data-karaui-fx-override]:is(:active,[data-karaui-fx-burst])::before, ${CHOICE}[data-sakuga-text]:is(:active,[data-karaui-fx-burst])::before`]: {
          "inset-inline-start": "0px",
          "inset-inline-end": "auto",
          "text-align": "start",
          "transform-origin": "left top",
        },
        "@media (max-width: 480px)": {
          [`${pressEffect()}, ${pressEffect(globalAttr)}, ${pressEffect(localAttr)}`]: {
            rotate: "0deg",
            "font-size": "clamp(17px, 1.45em, 24px)",
            animation: "karaui-sakuga-impact-compact 320ms cubic-bezier(.18,.7,.25,1) both",
          },
          [`${PRESS}:not([data-karaui-fx-bound]):focus:not(:focus-visible):not(:active)::before, ${PRESS}[data-karaui-fx-burst="a"]::before, ${PICKER_OPEN}::before, ${PRESS}${globalAttr}[data-karaui-fx-burst="a"]::before, ${PRESS}${localAttr}[data-karaui-fx-burst="a"]::before, ${PICKER_OPEN}${globalAttr}::before, ${PICKER_OPEN}${localAttr}::before`]: {
            animation: "karaui-sakuga-release-compact 540ms cubic-bezier(.18,.7,.25,1) both",
          },
          [`${PRESS}[data-karaui-fx-burst="b"]::before, ${PRESS}${globalAttr}[data-karaui-fx-burst="b"]::before, ${PRESS}${localAttr}[data-karaui-fx-burst="b"]::before`]: {
            animation: "karaui-sakuga-release-compact-alt 540ms cubic-bezier(.18,.7,.25,1) both",
          },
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
