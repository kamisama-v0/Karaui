import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { useState } from "react";
import { MorphingModal } from "@/components/motion/morphing-modal";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/motion/popover";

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

    fireEvent.keyDown(document, { key: "Escape" });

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

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => {
      expect(document.activeElement).toBe(trigger);
    });
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });
    expect(document.activeElement).toBe(trigger);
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

  test("lets a portaled child hold focus", async () => {
    function ModalWithPopover() {
      const [view, setView] = useState<string | null>("wallet");
      return (
        <MorphingModal viewId={view} onClose={() => setView(null)}>
          <h2>Wallet</h2>
          <Popover>
            <PopoverTrigger>
              <button type="button">Open actions</button>
            </PopoverTrigger>
            <PopoverContent>
              <button type="button">Portaled action</button>
            </PopoverContent>
          </Popover>
        </MorphingModal>
      );
    }

    const { getByRole } = render(<ModalWithPopover />);
    const dialog = await waitFor(() => getByRole("dialog", { name: "Modal" }));
    const trigger = getByRole("button", { name: "Open actions" });

    await waitFor(() => {
      expect(document.querySelector("[data-popover-portal]")).toBeTruthy();
    });

    fireEvent.click(trigger);
    const action = await waitFor(() =>
      getByRole("button", { name: "Portaled action" }),
    );
    action.focus();
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });

    expect(document.activeElement).toBe(action);
    expect(dialog.contains(action)).toBe(false);
  });

  test("closes on Escape when an unrelated listbox or menu is on the page", async () => {
    const { getByRole, getByText, queryByText } = render(
      <>
        <div role="listbox" aria-label="Page list">
          <div role="option" tabIndex={0}>
            Page option
          </div>
        </div>
        <div role="menu" aria-label="Page menu">
          <button type="button" role="menuitem">
            Page item
          </button>
        </div>
        <TestModal />
      </>,
    );

    fireEvent.click(getByRole("button", { name: "Open wallet options" }));
    expect(getByText("Options")).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => {
      expect(queryByText("Options")).toBeNull();
    });
  });

  test("closes on Escape when the modal contains an inline listbox or menu", async () => {
    function ModalWithInlineLists() {
      const [view, setView] = useState<string | null>(null);
      return (
        <>
          <button type="button" onClick={() => setView("options")}>
            Open wallet options
          </button>
          <MorphingModal viewId={view} onClose={() => setView(null)}>
            <h2>Options</h2>
            <div role="listbox" aria-label="Inline list">
              <div role="option" tabIndex={0}>
                Inline option
              </div>
            </div>
            <div role="menu" aria-label="Inline menu">
              <button type="button" role="menuitem">
                Inline item
              </button>
            </div>
          </MorphingModal>
        </>
      );
    }

    const { getByRole, getByText, queryByText } = render(
      <ModalWithInlineLists />,
    );
    fireEvent.click(getByRole("button", { name: "Open wallet options" }));
    expect(getByText("Options")).toBeTruthy();

    getByRole("option", { name: "Inline option" }).focus();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => {
      expect(queryByText("Options")).toBeNull();
    });
  });
});
