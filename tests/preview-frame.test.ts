import { describe, expect, test } from "bun:test";
import {
  anchoredOverlayHeight,
  centeredOverlayHeight,
  clampFrameHeight,
  clampFrameWidth,
  clampManualFrameHeight,
  FRAME_BOUNDS,
  isGridRevealMessage,
  isHeightMessage,
  isPrefsMessage,
  isReadyMessage,
  MIN_FRAME_WIDTH,
  MAX_MANUAL_FRAME_HEIGHT,
  MSG_GRID_REVEAL,
  MSG_HEIGHT,
  MSG_PREFS,
  MSG_READY,
  PRESET_WIDTHS,
  planFrameHeightTransition,
  presetFor,
  presetTarget,
  previewPath,
  resolveFrameHeight,
} from "@/lib/preview-frame";
import { buildFileTree } from "@/lib/file-tree";
import { entryFilesFor, findComponent, installSlugFor } from "@/lib/registry";
import sitemap from "@/app/sitemap";

describe("preview frame protocol", () => {
  test("accepts well-formed messages only", () => {
    expect(isHeightMessage({ type: MSG_HEIGHT, height: 420 })).toBe(true);
    expect(isHeightMessage({ type: MSG_HEIGHT, height: Number.NaN })).toBe(false);
    expect(isHeightMessage({ type: MSG_HEIGHT, height: 240, overlayHeight: 620 })).toBe(true);
    expect(isHeightMessage({ type: MSG_HEIGHT, height: 240, overlayHeight: 620, overlayFloor: 590 })).toBe(true);
    expect(isHeightMessage({ type: MSG_HEIGHT, height: 240, overlayFloor: 580 })).toBe(false);
    expect(isHeightMessage({ type: MSG_HEIGHT, height: 240, overlayHeight: 620, overlayFloor: 621 })).toBe(false);
    expect(isHeightMessage({ type: MSG_HEIGHT, height: 240, overlayHeight: 620, overlayFloor: -1 })).toBe(false);
    expect(isHeightMessage({ type: MSG_HEIGHT, height: 240, overlayHeight: 620, overlayFloor: NaN })).toBe(false);
    expect(isHeightMessage({ type: MSG_HEIGHT, height: 240, overlayHeight: -100 })).toBe(false);
    expect(isHeightMessage({ type: MSG_HEIGHT, height: 240, overlayHeight: Number.POSITIVE_INFINITY })).toBe(false);
    expect(isHeightMessage({ type: MSG_HEIGHT, height: "420" })).toBe(false);
    expect(isHeightMessage({ type: MSG_PREFS, height: 420 })).toBe(false);
    expect(isHeightMessage(null)).toBe(false);
    expect(isReadyMessage({ type: MSG_READY })).toBe(true);
    expect(isGridRevealMessage({ type: MSG_GRID_REVEAL, from: 240 })).toBe(true);
    expect(isGridRevealMessage({ type: MSG_GRID_REVEAL, from: null })).toBe(true);
    expect(isGridRevealMessage({ type: MSG_GRID_REVEAL, from: -1 })).toBe(false);
    expect(isGridRevealMessage({ type: MSG_GRID_REVEAL, from: 1601 })).toBe(false);
    expect(isGridRevealMessage({ type: MSG_GRID_REVEAL, from: "1px" })).toBe(false);
    expect(isGridRevealMessage({ type: MSG_GRID_REVEAL, from: Infinity })).toBe(false);
    expect(isPrefsMessage({ type: MSG_PREFS, theme: "dark", style: null, accent: "blue" })).toBe(true);
    expect(isPrefsMessage({ type: MSG_PREFS, theme: 1, style: null, accent: null })).toBe(false);
    expect(isPrefsMessage({ type: MSG_PREFS })).toBe(false);
  });

  test("clamps the frame height per viewer kind", () => {
    expect(clampFrameHeight(10)).toBe(FRAME_BOUNDS.primitive.min);
    expect(clampFrameHeight(5000)).toBe(FRAME_BOUNDS.primitive.max);
    expect(clampFrameHeight(500.2)).toBe(501);
    expect(clampFrameHeight(10, "block")).toBe(FRAME_BOUNDS.block.min);
    expect(clampFrameHeight(5000, "block")).toBe(FRAME_BOUNDS.block.max);
  });

  test("manual frame height is bounded and auto-fit resumes after overlay closes", () => {
    expect(clampManualFrameHeight(10)).toBe(FRAME_BOUNDS.primitive.min);
    expect(clampManualFrameHeight(5000)).toBe(MAX_MANUAL_FRAME_HEIGHT);
    expect(resolveFrameHeight(240, 0, null)).toBe(240);
    expect(resolveFrameHeight(240, 620, null)).toBe(620);
    expect(resolveFrameHeight(240, 620, 300)).toBe(620);
    expect(resolveFrameHeight(240, 0, 300)).toBe(300);
    expect(resolveFrameHeight(2000, 0, 320)).toBe(320);
    expect(resolveFrameHeight(240, 0, 1400)).toBe(1400);
    expect(resolveFrameHeight(240, 100000, null)).toBe(FRAME_BOUNDS.primitive.max);
  });

  test("computes stable centered overlay headroom independent of iframe viewport", () => {
    // The reproduced fixed combobox list was 256px high above a 240px frame.
    expect(anchoredOverlayHeight(168, 86, 134, 256)).toBe(556);
    // The multi-select panel extends below its normal flow.
    expect(centeredOverlayHeight(260, 214, 497)).toBe(782);
    // Already-contained overlays don't inflate the frame.
    expect(centeredOverlayHeight(300, 60, 160)).toBe(300);
    expect(anchoredOverlayHeight(600, 276, 324, 150)).toBe(600);
  });

  test("animates auto-fit from a safe live viewport and snaps manual/reduced motion", () => {
    expect(planFrameHeightTransition(240, 620, 590, false)).toEqual({ from: 590, to: 620, animate: true });
    expect(planFrameHeightTransition(620, 240, 240, false)).toEqual({ from: 620, to: 240, animate: true });
    expect(planFrameHeightTransition(320, 620, 240, false)).toEqual({ from: 320, to: 620, animate: true });
    expect(planFrameHeightTransition(400, 240, 240, false)).toEqual({ from: 400, to: 240, animate: true });
    expect(planFrameHeightTransition(240, 620, 590, true)).toEqual({ from: 620, to: 620, animate: false });
    expect(planFrameHeightTransition(620, 240, 240, true)).toEqual({ from: 240, to: 240, animate: false });
    expect(planFrameHeightTransition(620, 620, 590, false)).toEqual({ from: 620, to: 620, animate: false });
  });

  test("clamps the frame width to the row", () => {
    expect(clampFrameWidth(2000, 1000)).toBe(1000);
    expect(clampFrameWidth(10, 1000)).toBe(MIN_FRAME_WIDTH);
    expect(clampFrameWidth(10, 200)).toBe(200);
    expect(clampFrameWidth(500.4, 1000)).toBe(500);
  });

  test("maps presets to widths and back", () => {
    expect(presetTarget("desktop")).toBeNull();
    expect(presetTarget("tablet")).toBe(PRESET_WIDTHS.tablet);
    expect(presetTarget("mobile")).toBe(PRESET_WIDTHS.mobile);
    expect(presetFor(null)).toBe("desktop");
    expect(presetFor(768)).toBe("tablet");
    expect(presetFor(375)).toBe("mobile");
    expect(presetFor(512)).toBeNull();
  });

  test("preview pages stay out of the sitemap", () => {
    expect(previewPath("motion/button")).toBe("/preview/motion/button");
    expect(sitemap().some((entry) => entry.url.includes("/preview/"))).toBe(false);
  });
});

describe("block viewer code view", () => {
  test("builds a compact, sorted file tree", () => {
    const tree = buildFileTree([
      "components/previews/blocks/swap.preview.tsx",
      "components/motion/swap.tsx",
      "components/motion/swap/token.tsx",
      "lib/utils.ts",
      "lib/ease.ts",
    ]);
    expect(tree.map((node) => node.name)).toEqual(["components", "lib"]);
    const components = tree[0];
    if (components?.type !== "folder") throw new Error("expected a folder");
    expect(components.children.map((node) => node.name)).toEqual(["motion", "previews/blocks"]);
    const lib = tree[1];
    if (lib?.type !== "folder") throw new Error("expected a folder");
    expect(lib.children.map((node) => node.path)).toEqual(["lib/ease.ts", "lib/utils.ts"]);
  });

  test("resolves install slugs and entry files for variants", () => {
    const button = findComponent("motion", "button");
    const tilt = findComponent("motion", "tilt-card");
    if (!button?.examples?.[0] || !tilt) throw new Error("registry entries missing");
    const base = button.examples[0];
    expect(installSlugFor(button)).toBeNull();
    expect(installSlugFor(button, base)).toBe(base.installSlug ?? null);
    expect(entryFilesFor(button, base)).toEqual([base.file]);
    expect(installSlugFor(tilt)).toBe("tilt-card");
    expect(entryFilesFor(tilt)).toEqual([tilt.file]);
  });
});
