import { afterEach, describe, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { useState } from "react";
import { BottomSheet } from "@/components/motion/bottom-sheet";

afterEach(cleanup);

function TestSheet() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open sheet
      </button>
      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        title="Quick actions"
        description="Drag the handle to dismiss."
      >
        <p>Sheet body</p>
      </BottomSheet>
    </>
  );
}

describe("BottomSheet", () => {
  test("names the dialog from the visible title", () => {
    const { getByRole } = render(<TestSheet />);
    const dialog = getByRole("dialog", { name: "Quick actions" });
    expect(dialog.getAttribute("aria-labelledby")).toBeTruthy();
    const descriptionId = dialog.getAttribute("aria-describedby");
    expect(descriptionId).toBeTruthy();
    expect(document.getElementById(descriptionId ?? "")?.textContent).toBe(
      "Drag the handle to dismiss.",
    );
    expect(dialog.getAttribute("aria-label")).toBeNull();
  });

  test("falls back to a label when the sheet has no title", () => {
    const { getByRole } = render(
      <BottomSheet open onOpenChange={() => {}}>
        <p>Sheet body</p>
      </BottomSheet>,
    );

    const dialog = getByRole("dialog", { name: "Bottom sheet" });
    expect(dialog.getAttribute("aria-labelledby")).toBeNull();
  });

  test("closes on Escape", () => {
    const onOpenChange = mock((_: boolean) => {});
    const { getByRole } = render(
      <BottomSheet
        open
        onOpenChange={onOpenChange}
        title="Quick actions"
        description="Drag the handle to dismiss."
      >
        <p>Sheet body</p>
      </BottomSheet>,
    );
    expect(getByRole("dialog", { name: "Quick actions" })).toBeTruthy();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  test("keeps the title outside the drag handle", () => {
    const { getByRole } = render(<TestSheet />);
    const dialog = getByRole("dialog", { name: "Quick actions" });
    const title = getByRole("heading", { name: "Quick actions" });
    const handle = dialog.querySelector(".touch-none");
    expect(handle).toBeTruthy();
    expect(handle?.className).toContain("[-webkit-touch-callout:none]");
    expect(title.closest(".touch-none")).toBeNull();
  });

  test("moves focus into the sheet, traps Tab, and restores the trigger", async () => {
    const { getByRole } = render(<FocusSheet />);
    const trigger = getByRole("button", { name: "Open bottom sheet" });
    trigger.focus();
    fireEvent.click(trigger);

    const dialog = getByRole("dialog", { name: "Quick actions" });
    const share = getByRole("button", { name: "Share" });
    const archive = getByRole("button", { name: "Archive" });

    await waitFor(() => {
      expect(dialog.contains(document.activeElement)).toBe(true);
    });
    expect(document.activeElement).toBe(share);

    archive.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).toBe(share);
    expect(document.activeElement).not.toBe(trigger);

    share.focus();
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).toBe(archive);

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(document.activeElement).toBe(trigger);
    });
  });
});

function FocusSheet() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open bottom sheet
      </button>
      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        title="Quick actions"
        description="Drag the handle to dismiss."
      >
        <button type="button">Share</button>
        <button type="button">Archive</button>
      </BottomSheet>
    </>
  );
}
