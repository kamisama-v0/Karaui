import { afterEach, describe, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { useState } from "react";
import { CommandPalette } from "@/components/motion/command-palette";

afterEach(cleanup);

const ITEMS = [
  { id: "home", label: "Go to Home", onSelect: () => {} },
  { id: "settings", label: "Settings", onSelect: () => {} },
  { id: "new", label: "Create document", onSelect: () => {} },
];

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Open command palette
      </button>
      <button type="button">Page action</button>
      <CommandPalette open={open} onOpenChange={setOpen} items={ITEMS} />
    </div>
  );
}

function tabbables() {
  return Array.from(
    document.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter(
    (el) =>
      el.tabIndex >= 0 &&
      !el.closest("[inert]") &&
      el.getClientRects().length > 0,
  );
}

/** Native Tab does not run under fireEvent; move focus unless the trap cancels it. */
function pressTab(shiftKey = false) {
  const active =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : document.body;
  const event = new KeyboardEvent("keydown", {
    key: "Tab",
    shiftKey,
    bubbles: true,
    cancelable: true,
  });
  active.dispatchEvent(event);
  if (event.defaultPrevented) return;
  const list = tabbables();
  if (list.length === 0) return;
  const index = list.indexOf(active);
  const next = shiftKey
    ? list[(index - 1 + list.length) % list.length]
    : list[(index + 1) % list.length];
  next?.focus();
}

async function openPalette() {
  const { getByRole } = render(<Harness />);
  const trigger = getByRole("button", { name: "Open command palette" });
  trigger.focus();
  fireEvent.click(trigger);
  const dialog = await waitFor(() =>
    getByRole("dialog", { name: "Command palette" }),
  );
  const input = getByRole("combobox");
  await waitFor(() => expect(document.activeElement).toBe(input));
  return { trigger, dialog, input, getByRole };
}

describe("CommandPalette focus", () => {
  test("keeps Tab and Shift+Tab inside the open palette", async () => {
    const { dialog, getByRole } = await openPalette();
    const pageAction = getByRole("button", { name: "Page action" });
    const trigger = getByRole("button", { name: "Open command palette" });

    for (let i = 0; i < 12; i++) {
      pressTab();
      expect(dialog.contains(document.activeElement)).toBe(true);
      expect(document.activeElement).not.toBe(pageAction);
      expect(document.activeElement).not.toBe(trigger);
    }

    for (let i = 0; i < 12; i++) {
      pressTab(true);
      expect(dialog.contains(document.activeElement)).toBe(true);
      expect(document.activeElement).not.toBe(pageAction);
      expect(document.activeElement).not.toBe(trigger);
    }
  });

  test("returns focus to the opener on close", async () => {
    const { trigger, getByRole } = await openPalette();

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() =>
      expect(
        getByRole("combobox", { hidden: true }).getAttribute("aria-expanded"),
      ).toBe("false"),
    );
    expect(document.activeElement).toBe(trigger);
  });

  test("still filters results and moves the active row with arrows", async () => {
    const { input, getByRole } = await openPalette();

    fireEvent.change(input, { target: { value: "set" } });
    expect(getByRole("option", { name: "Settings" })).toBeTruthy();
    expect(() => getByRole("option", { name: "Go to Home" })).toThrow();

    fireEvent.change(input, { target: { value: "" } });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(
      getByRole("option", { name: "Settings" }).getAttribute("aria-selected"),
    ).toBe("true");
  });

  for (const focusResult of [false, true]) {
    test(`runs the rendered command in an interleaved group (${focusResult ? "result focus" : "input focus"})`, async () => {
      const onA1 = mock(() => {});
      const onB1 = mock(() => {});
      const onA2 = mock(() => {});
      const { getByRole } = render(
        <CommandPalette
          open
          items={[
            { id: "a1", label: "A1", group: "A", onSelect: onA1 },
            { id: "b1", label: "B1", group: "B", onSelect: onB1 },
            { id: "a2", label: "A2", group: "A", onSelect: onA2 },
          ]}
        />,
      );
      const input = getByRole("combobox");
      const a2 = getByRole("option", { name: "A2" });
      await waitFor(() => expect(document.activeElement === input).toBe(true));
      fireEvent.keyDown(input, { key: "ArrowDown" });
      expect(a2.getAttribute("aria-selected")).toBe("true");
      expect(input.getAttribute("aria-activedescendant")).toBe(a2.id);

      if (focusResult) a2.focus();
      fireEvent.keyDown(focusResult ? a2 : input, { key: "Enter" });
      expect(onA2).toHaveBeenCalledTimes(1);
      expect(onA1).not.toHaveBeenCalled();
      expect(onB1).not.toHaveBeenCalled();
    });
  }

  test("runs the command the user is on when Enter follows Tab", async () => {
    const onHome = mock(() => {});
    const onSettings = mock(() => {});
    const onNew = mock(() => {});

    function SelectHarness() {
      const [open, setOpen] = useState(false);
      return (
        <div>
          <button type="button" onClick={() => setOpen(true)}>
            Open command palette
          </button>
          <CommandPalette
            open={open}
            onOpenChange={setOpen}
            items={[
              { id: "home", label: "Go to Home", onSelect: onHome },
              { id: "settings", label: "Settings", onSelect: onSettings },
              { id: "new", label: "Create document", onSelect: onNew },
            ]}
          />
        </div>
      );
    }

    const { getByRole } = render(<SelectHarness />);
    const trigger = getByRole("button", { name: "Open command palette" });
    trigger.focus();
    fireEvent.click(trigger);
    const input = await waitFor(() => getByRole("combobox"));
    await waitFor(() => expect(document.activeElement).toBe(input));

    pressTab();
    expect(document.activeElement).toBe(input);

    const settings = getByRole("option", { name: "Settings" });
    settings.focus();
    fireEvent.keyDown(settings, { key: "Enter" });

    expect(onSettings).toHaveBeenCalledTimes(1);
    expect(onHome).not.toHaveBeenCalled();
    expect(onNew).not.toHaveBeenCalled();
  });
});
