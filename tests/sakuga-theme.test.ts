import { describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { buildPublishedStyleRegistryItem } from "@/lib/registry-server";
import { DEFAULT_STYLE, DESIGN_STYLES, designStylesStylesheet, findStyleByRegistrySlug, getDesignStyle, styleExportCss, styleRegistryItem } from "@/lib/styles";
import { sakugaThemeRules, sakugaThemeStylesheet } from "@/lib/sakuga-theme";

function luminance(hex: string) {
  const values = hex.slice(1).match(/.{2}/g)?.map((part) => Number.parseInt(part, 16) / 255) ?? [];
  const rgb = values.map((n) => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4);
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrast(a: string, b: string) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

describe("Sakuga design style", () => {
  test("is an additional opt-in style, not a change to default or existing themes", () => {
    expect(DEFAULT_STYLE).toBe("default");
    expect(DESIGN_STYLES.map((style) => style.id)).toEqual([
      "default", "minimalism", "neobrutalism", "constructivism", "swiss", "editorial", "hand-drawn", "retro", "flat", "bento", "sakuga",
    ]);
    const baseline = getDesignStyle("default");
    const sakuga = getDesignStyle("sakuga");
    for (const mode of ["light", "dark"] as const) {
      expect(Object.keys(baseline[mode]).every((key) => key in sakuga[mode])).toBe(true);
    }
    for (const style of DESIGN_STYLES.filter((style) => style.id !== "sakuga")) {
      expect(styleExportCss(style.id).includes("karaui-sakuga-impact")).toBe(false);
      expect(styleRegistryItem(style).css).toBeUndefined();
    }
  });

  test("semantic text pairs and focus indicator have useful contrast in both modes", () => {
    const style = getDesignStyle("sakuga");
    for (const vars of [style.light, style.dark]) {
      for (const [bg, fg] of [
        ["background", "foreground"], ["card", "card-foreground"],
        ["primary", "primary-foreground"], ["secondary", "secondary-foreground"],
        ["accent", "accent-foreground"], ["muted", "muted-foreground"],
        ["background", "muted-foreground"], ["card", "muted-foreground"],
      ]) {
        expect(contrast(vars[`--${bg}`], vars[`--${fg}`])).toBeGreaterThanOrEqual(4.5);
      }
      expect(contrast(vars["--background"], vars["--ring"])).toBeGreaterThanOrEqual(3);
      expect(contrast(vars["--card"], vars["--ring"])).toBeGreaterThanOrEqual(3);
      expect(contrast(vars["--background"], vars["--border"])).toBeGreaterThanOrEqual(3);
      expect(contrast(vars["--card"], vars["--border"])).toBeGreaterThanOrEqual(3);
    }
  });

  test("site, Copy CSS and shadcn registry share the same scoped original effects", () => {
    const app = designStylesStylesheet();
    const installed = sakugaThemeStylesheet("installed");
    expect(app.includes(sakugaThemeStylesheet("site"))).toBe(true);
    expect(app.includes('@scope ([data-style="sakuga"]) to ([data-style]:not([data-style="sakuga"]))')).toBe(true);
    expect(styleExportCss("sakuga").includes(installed)).toBe(true);
    const theme = findStyleByRegistrySlug("style-sakuga");
    expect(theme?.id).toBe("sakuga");
    const item = styleRegistryItem(getDesignStyle("sakuga"));
    expect(item.type).toBe("registry:theme");
    expect(item.name).toBe("style-sakuga");
    expect(item.css).toEqual(sakugaThemeRules("installed"));
    expect(item.cssVars.light["sakuga-ink"]).toBeTruthy();
    expect(item.cssVars.dark["sakuga-ink"]).toBeTruthy();
  });

  test("published Sakuga installs the exact optional safe helper only for this theme", async () => {
    const item = await buildPublishedStyleRegistryItem(getDesignStyle("sakuga"));
    const files = "files" in item ? item.files : [];
    expect(files.length).toBe(1);
    expect(files[0]?.path).toBe("lib/sakuga-fx-text.ts");
    expect(files[0]?.type).toBe("registry:lib");
    expect(files[0]?.content).toBe(await readFile("lib/sakuga-fx-text.ts", "utf8"));
    expect(item.css).toEqual(sakugaThemeRules("installed"));
    for (const style of DESIGN_STYLES.filter((style) => style.id !== "sakuga")) {
      expect(await buildPublishedStyleRegistryItem(style)).toEqual(styleRegistryItem(style));
    }
  });

  test("effects preserve touch ::after targets and are only animated under no-preference", () => {
    const css = sakugaThemeStylesheet("site");
    expect(css.includes("::after")).toBe(false);
    expect(css.includes("pointer-events: none")).toBe(true);
    expect(css.includes('content: var(--sakuga-fx-lettering, "ドン!") / "";')).toBe(true);
    expect(css.includes("カチッ!")).toBe(true);
    expect(css.includes("パッ!")).toBe(true);
    expect(css.includes("シュッ!")).toBe(true);
    expect(css.includes("Noto Sans CJK JP")).toBe(true);
    expect(css.includes("data-karaui-ripple")).toBe(true);
    expect(css.includes(":not(:disabled)")).toBe(true);
    expect(css.includes("focus-visible")).toBe(true);
    expect(css.includes("outline-offset")).toBe(true);
    expect(css.includes("@media (prefers-reduced-motion: no-preference)")).toBe(true);
    expect(css.includes("infinite")).toBe(false);
    expect(css.includes("url(")).toBe(false);
    expect(css.includes("transform:")).toBe(false);
    const media = css.indexOf("@media (prefers-reduced-motion: no-preference)");
    expect(css.indexOf("animation: karaui-sakuga-impact")).toBeGreaterThan(media);
  });
});
