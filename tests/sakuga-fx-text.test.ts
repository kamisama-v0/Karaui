import { describe, expect, test } from "bun:test";
import {
  applySakugaControlFxText, applySakugaFxText, isSakugaFxText, normalizeSakugaFxText,
  SAKUGA_FX_MAX_GRAPHEMES, SAKUGA_FX_ROOT_ATTR,
} from "@/lib/sakuga-fx-text";
import { isPrefsMessage, MSG_PREFS } from "@/lib/preview-frame";
import { sakugaThemeStylesheet } from "@/lib/sakuga-theme";
import { getDesignStyle, styleRegistryItem } from "@/lib/styles";

describe("Sakuga custom FX text", () => {
  test("accepts visible Latin, Japanese and composed emoji without changing their meaning", () => {
    expect(normalizeSakugaFxText("  バン! Boom 👩‍💻  ")).toBe("バン! Boom 👩‍💻");
    expect(normalizeSakugaFxText("e\u0301")).toBe("é");
    expect(normalizeSakugaFxText("🚀".repeat(100))).toBe("🚀".repeat(SAKUGA_FX_MAX_GRAPHEMES));
    expect(normalizeSakugaFxText("👩‍💻".repeat(100))).toBe("👩‍💻".repeat(SAKUGA_FX_MAX_GRAPHEMES));
  });

  test("strips controls, bidi overrides and malformed surrogate code units and bounds input", () => {
    expect(normalizeSakugaFxText("A\u202eB\u0000C\u2028D\u2066E\u2069F\ud800")).toBe("ABCDEF");
    expect(normalizeSakugaFxText("  \u200b\ufeff  ")).toBe("");
    expect(normalizeSakugaFxText({ text: "invalid" })).toBe("");
    expect(normalizeSakugaFxText(null)).toBe("");
    expect(normalizeSakugaFxText("x".repeat(100000))).toBe("x".repeat(SAKUGA_FX_MAX_GRAPHEMES));
  });

  test("hostile-looking input remains inert attribute text, never CSS or HTML", () => {
    const root = document.createElement("div");
    const payloads = ["<img src=x onerror=alert(1)>", "</style><script>", String.raw`"\};url(x);{`, "javascript:alert(1)"];
    const before = sakugaThemeStylesheet("site");
    for (const raw of payloads) {
      const safe = applySakugaFxText(root, raw);
      expect(root.getAttribute(SAKUGA_FX_ROOT_ATTR)).toBe(safe);
      expect(root.children.length).toBe(0);
      expect(root.innerHTML).toBe("");
      expect(isSakugaFxText(safe)).toBe(true);
    }
    expect(sakugaThemeStylesheet("site")).toBe(before);
    expect(before.includes('content: attr(data-karaui-fx-override) / "";')).toBe(true);
    expect(before.includes('content: attr(data-sakuga-text) / "";')).toBe(true);
    expect(JSON.stringify(styleRegistryItem(getDesignStyle("sakuga"))).includes("</style><script>")).toBe(false);
    expect(applySakugaFxText(root, "")).toBe("");
    expect(root.hasAttribute(SAKUGA_FX_ROOT_ATTR)).toBe(false);
    expect(applySakugaControlFxText(root, "<svg/onload=x=1>")).toBe("<svg/onload=x=1>");
    expect(root.getAttribute("data-sakuga-text")).toBe("<svg/onload=x=1>");
    expect(root.querySelector("svg")).toBeNull();
    expect(applySakugaControlFxText(root, "")).toBe("");
    expect(root.hasAttribute("data-sakuga-text")).toBe(false);
  });

  test("validates the same inert bounded text before accepting preview preferences", () => {
    const prefs = { type: MSG_PREFS, theme: "dark", style: "sakuga", accent: null };
    expect(isPrefsMessage(prefs)).toBe(true);
    expect(isPrefsMessage({ ...prefs, fxText: "ドン! 🚀" })).toBe(true);
    expect(isPrefsMessage({ ...prefs, fxText: "</style><script>" })).toBe(true);
    expect(isPrefsMessage({ ...prefs, fxText: "x".repeat(100000) })).toBe(false);
    expect(isPrefsMessage({ ...prefs, fxText: "a\u202eb" })).toBe(false);
    expect(isPrefsMessage({ ...prefs, fxText: { text: "boom" } })).toBe(false);
    expect(isPrefsMessage({ ...prefs, fxText: null })).toBe(false);
  });
});
