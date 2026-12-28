import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { useState } from "react";
import { MorphingModal } from "@/components/motion/morphing-modal";

afterEach(cleanup);

function TestModal() {
  const [view, setView] = useState<string | null>(null);
  return (
    <>
      <button type="button" onClick={() => setView("options")}>
        Open wallet options
      </button>
      <button type="button">Outside action</button>
      <MorphingModal viewId={view} onClose={() => setView(null)}>
        {view === "private-key" ? (
          <>
            <h2>Private Key</h2>
            <button type="button" onClick={() => setView("options")}>
              Back
            </button>
          </>
        ) : (
          <>
            <h2>Options</h2>
            <button type="button" onClick={() => setView("private-key")}>
              View Private Key
            </button>
            <button type="button" onClick={() => setView(null)}>
              Close
            </button>
          </>
        )}
      </MorphingModal>
    </>
  );
}

describe("MorphingModal", () => {
  test("exposes an open modal dialog", () => {
    const { getByRole, queryByRole } = render(<TestModal />);

    expect(queryByRole("dialog")).toBeNull();
    fireEvent.click(getByRole("button", { name: "Open wallet options" }));

    const dialog = getByRole("dialog");
    expect(dialog.getAttribute("aria-modal")).toBe("true");
  });

  test("closes on Escape", async () => {
    const { getByRole, getByText, queryByText } = render(<TestModal />);

    fireEvent.click(getByRole("button", { name: "Open wallet options" }));
    expect(getByText("Options")).toBeTruthy();

    fireEvent.keyDown(window, { key: "Escape" });

    await waitFor(() => {
      expect(queryByText("Options")).toBeNull();
    });
  });

  test("moves focus into the dialog on open and returns it to the trigger on close", async () => {
    const { getByRole, getByText } = render(<TestModal />);
    const trigger = getByRole("button", { name: "Open wallet options" });
    trigger.focus();
    fireEvent.click(trigger);

    await waitFor(() => {
      expect(getByText("Options").closest("[role='dialog']")).toBeTruthy();
    });
    const dialog = getByRole("dialog");
    await waitFor(() => {
      expect(dialog.contains(document.activeElement)).toBe(true);
    });

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(document.activeElement).toBe(trigger);
    });
  });

  test("keeps Tab focus inside the open dialog", async () => {
    const { getByRole } = render(<TestModal />);
    fireEvent.click(getByRole("button", { name: "Open wallet options" }));

    const dialog = await waitFor(() => getByRole("dialog"));
    await waitFor(() => {
      expect(dialog.contains(document.activeElement)).toBe(true);
    });

    const close = getByRole("button", { name: "Close" });
    close.focus();
    fireEvent.keyDown(close, { key: "Tab" });

    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).not.toBe(close);
    expect(document.activeElement).not.toBe(
      getByRole("button", { name: "Outside action" }),
    );
  });

  test("keeps focus inside the dialog after the view morphs", async () => {
    const { getByRole } = render(<TestModal />);
    fireEvent.click(getByRole("button", { name: "Open wallet options" }));

    const dialog = await waitFor(() => getByRole("dialog"));
    const row = getByRole("button", { name: "View Private Key" });
    row.focus();
    fireEvent.click(row);

    await waitFor(() => {
      expect(getByRole("heading", { name: "Private Key" })).toBeTruthy();
      expect(dialog.contains(document.activeElement)).toBe(true);
    });
  });
});
