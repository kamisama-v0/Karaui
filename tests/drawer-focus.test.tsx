import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { useState } from "react";
import { Drawer } from "@/components/motion/drawer";

afterEach(cleanup);

function TestDrawer({ withActions = true }: { withActions?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open right
      </button>
      <button type="button">Behind scrim</button>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        side="right"
        ariaLabel="Demo drawer"
      >
        <h2>Drawer</h2>
        {withActions ? (
          <>
            <button type="button">First action</button>
            <button type="button">Last action</button>
            <button type="button" onClick={() => setOpen(false)}>
              Done
            </button>
          </>
        ) : (
          <p>Slides in from the right.</p>
        )}
      </Drawer>
    </>
  );
}

async function openDrawer(getByRole: ReturnType<typeof render>["getByRole"]) {
  const trigger = getByRole("button", { name: "Open right" });
  trigger.focus();
  fireEvent.click(trigger);
  const dialog = await waitFor(() => getByRole("dialog", { name: "Demo drawer" }));
  return { trigger, dialog };
}

describe("Drawer focus", () => {
  test("moves focus into the drawer on open", async () => {
    const { getByRole } = render(<TestDrawer />);
    const { dialog } = await openDrawer(getByRole);

    await waitFor(() => {
      expect(dialog.contains(document.activeElement)).toBe(true);
    });
    expect(document.activeElement).toBe(
      getByRole("button", { name: "First action" }),
    );
  });

  test("keeps Tab and Shift+Tab inside the open drawer", async () => {
    const { getByRole } = render(<TestDrawer />);
    const { dialog } = await openDrawer(getByRole);
    const first = getByRole("button", { name: "First action" });
    const last = getByRole("button", { name: "Done" });
    const behind = getByRole("button", { name: "Behind scrim" });

    await waitFor(() => {
      expect(dialog.contains(document.activeElement)).toBe(true);
    });

    last.focus();
    fireEvent.keyDown(window, { key: "Tab" });
    expect(document.activeElement).toBe(first);
    expect(dialog.contains(document.activeElement)).toBe(true);

    first.focus();
    fireEvent.keyDown(window, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(last);

    behind.focus();
    fireEvent.keyDown(window, { key: "Tab" });
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).not.toBe(behind);
  });

  test("keeps Tab inside when the drawer has no focusable children", async () => {
    const { getByRole } = render(<TestDrawer withActions={false} />);
    const { dialog } = await openDrawer(getByRole);

    await waitFor(() => {
      expect(dialog.contains(document.activeElement)).toBe(true);
    });

    fireEvent.keyDown(window, { key: "Tab" });
    expect(dialog.contains(document.activeElement)).toBe(true);

    fireEvent.keyDown(window, { key: "Tab", shiftKey: true });
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  test("returns focus to the trigger on close", async () => {
    const { getByRole } = render(<TestDrawer />);
    const { trigger } = await openDrawer(getByRole);

    await waitFor(() => {
      expect(getByRole("dialog", { name: "Demo drawer" }).contains(document.activeElement)).toBe(
        true,
      );
    });

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(document.activeElement).toBe(trigger);
    });
  });
});
