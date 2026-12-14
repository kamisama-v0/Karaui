import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { ScratchCard } from "@/components/motion/scratch-card";

afterEach(cleanup);

test("long scratches leave the remaining foil until explicitly revealed", () => {
  const { container, getByRole, getByText } = render(
    <ScratchCard>
      <a href="#details">Card details</a>
    </ScratchCard>,
  );
  const surface = container.querySelector<HTMLDivElement>("div.touch-none");
  if (!surface) throw new Error("Missing scratch surface");
  surface.getBoundingClientRect = () => new DOMRect(0, 0, 320, 200);
  surface.setPointerCapture = () => {};

  // Six 36px-wide horizontal strokes used to trip the 46% shortcut.
  for (const clientY of [12, 39, 66, 93, 120, 147]) {
    const pointer = { pointerId: 1, pointerType: "mouse", clientY, button: 0 };
    fireEvent.pointerDown(surface, { ...pointer, clientX: 12 });
    fireEvent.pointerMove(surface, { ...pointer, clientX: 308 });
    fireEvent.pointerUp(surface, { ...pointer, clientX: 308 });
  }

  const maskPath = () => container.querySelector("mask path");
  expect(maskPath()?.getAttribute("d")?.match(/M/g)?.length).toBe(6);
  expect(
    getByText("Card details")
      .closest("[aria-hidden]")
      ?.getAttribute("aria-hidden"),
  ).toBe("true");
  fireEvent.click(getByRole("button", { name: "Reset card" }));
  expect(maskPath()?.getAttribute("d")).toBe("");
  const action = getByRole("button", { name: "Reveal all" });
  expect(document.activeElement).toBe(action);
  fireEvent.click(action);
  expect(maskPath()).toBeNull();
  expect(getByRole("link", { name: "Card details" })).toBeTruthy();
  expect(getByRole("button", { name: "Reset card" })).toBe(action);
  fireEvent.click(action);
  expect(maskPath()?.getAttribute("d")).toBe("");
});
