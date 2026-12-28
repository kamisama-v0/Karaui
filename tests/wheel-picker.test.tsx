import { afterEach, describe, expect, mock, test } from "bun:test";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { WheelPicker } from "@/components/motion/wheel-picker";

const originalMatchMedia = window.matchMedia;

afterEach(() => {
  cleanup();
  window.matchMedia = originalMatchMedia;
});

/** Drum path (keyboard / pointer / wheel) only mounts when motion is allowed. */
function allowMotion() {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

const settle = (ms: number) =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms));
  });

describe("WheelPicker empty options", () => {
  test("keyboard, pointer and wheel input do not throw or emit a missing option", async () => {
    allowMotion();
    const onValueChange = mock(() => {});
    const { getByRole } = render(
      <WheelPicker
        options={[]}
        onValueChange={onValueChange}
        aria-label="Empty wheel"
      />,
    );
    const wheel = getByRole("listbox", { name: "Empty wheel" });

    expect(() => {
      fireEvent.keyDown(wheel, { key: "ArrowDown" });
      fireEvent.keyDown(wheel, { key: "ArrowUp" });
      fireEvent.keyDown(wheel, { key: "Home" });
      fireEvent.keyDown(wheel, { key: "End" });
    }).not.toThrow();

    expect(() => {
      fireEvent.pointerDown(wheel, {
        pointerType: "mouse",
        pointerId: 1,
        clientY: 40,
      });
      fireEvent.pointerMove(wheel, {
        pointerType: "mouse",
        pointerId: 1,
        clientY: 10,
      });
    }).not.toThrow();
    await settle(32);
    expect(() => {
      fireEvent.pointerUp(wheel, {
        pointerType: "mouse",
        pointerId: 1,
        clientY: 10,
      });
    }).not.toThrow();
    await settle(280);

    expect(() => {
      wheel.dispatchEvent(
        new WheelEvent("wheel", {
          deltaY: 80,
          bubbles: true,
          cancelable: true,
        }),
      );
    }).not.toThrow();
    await settle(160);

    expect(onValueChange).not.toHaveBeenCalled();
  });

  test("still reports a real option when the list is populated", async () => {
    allowMotion();
    const onValueChange = mock(() => {});
    const { getByRole } = render(
      <WheelPicker
        options={["Alpha", "Beta", "Gamma"]}
        defaultValue="Alpha"
        onValueChange={onValueChange}
        aria-label="Letters"
      />,
    );
    const wheel = getByRole("listbox", { name: "Letters" });

    fireEvent.keyDown(wheel, { key: "ArrowDown" });
    await waitFor(() => expect(onValueChange).toHaveBeenCalledWith("Beta"));
  });
});
