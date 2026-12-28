import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { BloomMenu } from "@/components/motion/bloom-menu";

afterEach(cleanup);

const waitForUi = { timeout: 2500 };

describe("BloomMenu", () => {
  test("Escape returns focus to the trigger after a keyboard open", async () => {
    const { getByRole } = render(<BloomMenu />);
    const trigger = getByRole("button", { name: /Create/i });
    trigger.focus();
    fireEvent.click(trigger);
    await waitFor(() => getByRole("button", { name: "Close menu" }), waitForUi);

    // Opening unmounts the trigger, which drops keyboard focus onto the page.
    (document.activeElement as HTMLElement | null)?.blur();
    expect(document.activeElement).toBe(document.body);

    fireEvent.keyDown(document, { key: "Escape" });

    const restored = await waitFor(
      () => getByRole("button", { name: /Create/i }),
      waitForUi,
    );
    await waitFor(
      () => expect(document.activeElement).toBe(restored),
      waitForUi,
    );
  });

  test("Escape from a focused menu item returns focus to the trigger", async () => {
    const { getByRole } = render(<BloomMenu />);
    fireEvent.click(getByRole("button", { name: /Create/i }));

    const item = await waitFor(
      () => getByRole("button", { name: "Doc" }),
      waitForUi,
    );
    item.focus();
    expect(document.activeElement).toBe(item);

    fireEvent.keyDown(item, { key: "Escape" });

    const restored = await waitFor(
      () => getByRole("button", { name: /Create/i }),
      waitForUi,
    );
    await waitFor(
      () => expect(document.activeElement).toBe(restored),
      waitForUi,
    );
  });

  test("an outside click does not pull focus back to the trigger", async () => {
    const { getByRole, queryByRole } = render(
      <>
        <BloomMenu />
        <button type="button">Elsewhere</button>
      </>,
    );

    fireEvent.click(getByRole("button", { name: /Create/i }));
    await waitFor(() => getByRole("button", { name: "Close menu" }), waitForUi);

    const elsewhere = getByRole("button", { name: "Elsewhere" });
    elsewhere.focus();
    fireEvent.pointerDown(elsewhere);
    fireEvent.click(elsewhere);

    await waitFor(() => getByRole("button", { name: /Create/i }), waitForUi);
    expect(document.activeElement).toBe(elsewhere);
    expect(queryByRole("button", { name: /Create/i })).toBeTruthy();
  });
});
