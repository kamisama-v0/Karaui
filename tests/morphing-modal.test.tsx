import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { useState } from "react";
import { MorphingModal } from "@/components/motion/morphing-modal";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/motion/popover";

const originalGetClientRects = HTMLElement.prototype.getClientRects;

afterEach(() => {
  HTMLElement.prototype.getClientRects = originalGetClientRects;
  cleanup();
});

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
    const { getByRole, getByText, queryByRole } = render(<TestModal />);

    fireEvent.click(getByRole("button", { name: "Open wallet options" }));
    expect(getByText("Options")).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() => {
      expect(queryByRole("dialog")).toBeNull();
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
    });
    const nextView = dialog.querySelector(
      '[data-morphing-modal-view="private-key"]',
    );
    expect(nextView).toBeTruthy();
    await waitFor(() => {
      expect(nextView?.contains(document.activeElement)).toBe(true);
    });
    expect(
      dialog
        .querySelector('[data-morphing-modal-view="options"]')
        ?.contains(document.activeElement) ?? false,
    ).toBe(false);
  });

  test("lets Tab move through actions in a portaled child and wrap inside the modal", async () => {
    function ModalWithPopover() {
      const [view, setView] = useState<string | null>("wallet");
      return (
        <MorphingModal viewId={view} onClose={() => setView(null)} ariaLabel="Wallet">
          <h2>Wallet</h2>
          <Popover>
            <PopoverTrigger>
              <button type="button">Open actions</button>
            </PopoverTrigger>
            <PopoverContent>
              <button type="button">Portaled action</button>
              <button type="button">Second portaled action</button>
            </PopoverContent>
          </Popover>
        </MorphingModal>
      );
    }

    const { getByRole } = render(<ModalWithPopover />);
    const dialog = await waitFor(() => getByRole("dialog", { name: "Wallet" }));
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

    expect(document.activeElement === action).toBe(true);
    expect(dialog.contains(action)).toBe(false);

    const second = getByRole("button", { name: "Second portaled action" });
    fireEvent.keyDown(action, { key: "Tab" });
    expect(document.activeElement === second).toBe(true);
    fireEvent.keyDown(second, { key: "Tab" });
    expect(document.activeElement === trigger).toBe(true);
    fireEvent.keyDown(trigger, { key: "Tab", shiftKey: true });
    expect(document.activeElement === second).toBe(true);
    fireEvent.keyDown(second, { key: "Tab", shiftKey: true });
    expect(document.activeElement === action).toBe(true);
  });

  test("closes on Escape when an unrelated listbox or menu is on the page", async () => {
    const { getByRole, getByText, queryByRole } = render(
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
      expect(queryByRole("dialog")).toBeNull();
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

    const { getByRole, getByText, queryByRole } = render(
      <ModalWithInlineLists />,
    );
    fireEvent.click(getByRole("button", { name: "Open wallet options" }));
    expect(getByText("Options")).toBeTruthy();

    getByRole("option", { name: "Inline option" }).focus();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => {
      expect(queryByRole("dialog")).toBeNull();
    });
  });

  test("skips hidden controls when moving focus and trapping Tab", async () => {
    function ModalWithHiddenControls() {
      const [view, setView] = useState<string | null>(null);
      return (
        <>
          <button type="button" onClick={() => setView("options")}>
            Open wallet options
          </button>
          <MorphingModal viewId={view} onClose={() => setView(null)}>
            <h2>Options</h2>
            <button type="button" data-hidden-control="">
              Hidden first
            </button>
            <button type="button">Visible first</button>
            <button type="button">Visible last</button>
            <button type="button" data-hidden-control="">
              Hidden last
            </button>
          </MorphingModal>
        </>
      );
    }

    HTMLElement.prototype.getClientRects = function getClientRects() {
      if (this.hasAttribute("data-hidden-control")) {
        return [] as unknown as DOMRectList;
      }
      return originalGetClientRects.call(this);
    };

    const { getByRole } = render(<ModalWithHiddenControls />);
    fireEvent.click(getByRole("button", { name: "Open wallet options" }));
    await waitFor(() => getByRole("dialog"));

    await waitFor(() => {
      expect(document.activeElement).toBe(
        getByRole("button", { name: "Visible first" }),
      );
    });

    const last = getByRole("button", { name: "Visible last" });
    last.focus();
    fireEvent.keyDown(last, { key: "Tab" });
    expect(document.activeElement).toBe(
      getByRole("button", { name: "Visible first" }),
    );
    expect(document.activeElement).not.toBe(
      getByRole("button", { name: "Hidden last" }),
    );
  });

  test("skips invisible, disabled and unfocusable controls in both Tab directions", async () => {
    const { getByText } = render(
      <MorphingModal viewId="test" onClose={() => {}}>
        <button type="button">Visible first</button>
        <button type="button" style={{ visibility: "hidden" }}>Invisible middle</button>
        <fieldset disabled>
          <button type="button">Disabled middle</button>
        </fieldset>
        <button type="button">Refuses focus</button>
        <button type="button">Visible last</button>
      </MorphingModal>,
    );
    const first = getByText("Visible first");
    const last = getByText("Visible last");
    for (const label of ["Invisible middle", "Disabled middle", "Refuses focus"]) {
      const button = getByText(label);
      Object.defineProperty(button, "focus", { value: () => {}, configurable: true });
      expect(button.getClientRects().length > 0).toBe(true);
    }
    await waitFor(() => expect(document.activeElement === first).toBe(true));
    fireEvent.keyDown(first, { key: "Tab" });
    expect(document.activeElement === last).toBe(true);
    fireEvent.keyDown(last, { key: "Tab", shiftKey: true });
    expect(document.activeElement === first).toBe(true);
  });

  test("does not assign ids to caller headings during a morph", () => {
    const { getByRole, rerender } = render(
      <MorphingModal viewId="options" onClose={() => {}}>
        <h2>Options</h2>
      </MorphingModal>,
    );
    const heading = getByRole("heading", { name: "Options" });
    expect(heading.id).toBe("");

    rerender(
      <MorphingModal viewId="private-key" onClose={() => {}} ariaLabel="Private Key">
        <h2>Private Key</h2>
      </MorphingModal>,
    );
    expect(getByRole("dialog", { name: "Private Key" })).toBeTruthy();
    expect(heading.id).toBe("");
    expect(getByRole("heading", { name: "Private Key" }).id).toBe("");
  });

  test("names the dialog from ariaLabel, with Modal as fallback", async () => {
    const { getByRole, rerender } = render(
      <MorphingModal viewId="named" onClose={() => {}} ariaLabel="Wallet options">
        <h2>Options</h2>
        <button type="button">Close</button>
      </MorphingModal>,
    );
    expect(getByRole("dialog", { name: "Wallet options" })).toBeTruthy();

    rerender(
      <MorphingModal viewId="named" onClose={() => {}}>
        <h2>Options</h2>
        <button type="button">Close</button>
      </MorphingModal>,
    );
    await waitFor(() => {
      expect(getByRole("dialog", { name: "Modal" })).toBeTruthy();
    });

    rerender(
      <MorphingModal viewId="named" onClose={() => {}}>
        <button type="button">Close</button>
      </MorphingModal>,
    );
    await waitFor(() => {
      expect(getByRole("dialog", { name: "Modal" })).toBeTruthy();
    });
  });
});
