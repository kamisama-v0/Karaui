import { afterEach, expect, test } from "bun:test";
import { cleanup, render } from "@testing-library/react";
import { InfiniteMasonryPreview } from "@/components/previews/blocks/infinite-masonry.preview";

const originalHtmlRect = HTMLElement.prototype.getBoundingClientRect;
const originalElementRect = Element.prototype.getBoundingClientRect;
const originalResizeObserver = globalThis.ResizeObserver;
const sizeProps = [
  "clientWidth",
  "offsetWidth",
  "scrollWidth",
  "clientHeight",
  "offsetHeight",
  "scrollHeight",
] as const;
const originalSizeDescriptors = Object.fromEntries(
  sizeProps.map((prop) => [
    prop,
    Object.getOwnPropertyDescriptor(HTMLElement.prototype, prop),
  ]),
);

afterEach(() => {
  cleanup();
  HTMLElement.prototype.getBoundingClientRect = originalHtmlRect;
  Element.prototype.getBoundingClientRect = originalElementRect;
  globalThis.ResizeObserver = originalResizeObserver;
  for (const prop of sizeProps) {
    const descriptor = originalSizeDescriptors[prop];
    if (descriptor) {
      Object.defineProperty(HTMLElement.prototype, prop, descriptor);
    } else {
      delete (HTMLElement.prototype as unknown as Record<string, unknown>)[prop];
    }
  }
});

function mockMasonryLayout() {
  const rect = () => new DOMRect(0, 0, 960, 544);
  HTMLElement.prototype.getBoundingClientRect = rect;
  Element.prototype.getBoundingClientRect = rect;

  for (const prop of ["clientWidth", "offsetWidth", "scrollWidth"] as const) {
    Object.defineProperty(HTMLElement.prototype, prop, {
      configurable: true,
      get: () => 960,
    });
  }
  for (const prop of ["clientHeight", "offsetHeight", "scrollHeight"] as const) {
    Object.defineProperty(HTMLElement.prototype, prop, {
      configurable: true,
      get: () => 544,
    });
  }

  class FiringResizeObserver {
    callback: ResizeObserverCallback;
    constructor(callback: ResizeObserverCallback) {
      this.callback = callback;
    }
    observe(target: Element) {
      this.callback(
        [{ target, contentRect: rect() } as ResizeObserverEntry],
        this as unknown as ResizeObserver,
      );
    }
    unobserve() {}
    disconnect() {}
  }

  globalThis.ResizeObserver =
    FiringResizeObserver as unknown as typeof ResizeObserver;
}

test("infinite masonry preview loads gallery photos without the Next image optimizer", () => {
  mockMasonryLayout();

  const { getAllByRole } = render(<InfiniteMasonryPreview />);
  const images = getAllByRole("img");

  expect(images.length).toBeGreaterThan(0);

  for (const image of images) {
    const src = image.getAttribute("src") ?? "";
    expect(src.startsWith("https://images.unsplash.com/")).toBe(true);
    expect(src.includes("/_next/image")).toBe(false);
  }
});
