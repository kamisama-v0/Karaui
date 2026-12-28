import { afterEach, describe, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/motion/select";

afterEach(cleanup);

function FrameworkSelect({
  onValueChange,
}: {
  onValueChange?: (value: string) => void;
}) {
  return (
    <Select defaultValue="next" onValueChange={onValueChange}>
      <SelectTrigger>
        <SelectValue placeholder="Pick a framework" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="next">Next.js</SelectItem>
        <SelectItem value="remix">Remix</SelectItem>
        <SelectItem value="astro" disabled>
          Astro
        </SelectItem>
        <SelectItem value="vite">Vite</SelectItem>
      </SelectContent>
    </Select>
  );
}

describe("Select keyboard", () => {
  test("arrow keys move between enabled options", () => {
    const { getByRole } = render(<FrameworkSelect />);
    const trigger = getByRole("button", { name: "Next.js" });

    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    expect(document.activeElement).toBe(
      getByRole("option", { name: "Next.js" }),
    );

    fireEvent.keyDown(document.activeElement as Element, { key: "ArrowDown" });
    expect(document.activeElement).toBe(getByRole("option", { name: "Remix" }));

    fireEvent.keyDown(document.activeElement as Element, { key: "ArrowDown" });
    expect(document.activeElement).toBe(getByRole("option", { name: "Vite" }));

    fireEvent.keyDown(document.activeElement as Element, { key: "ArrowUp" });
    expect(document.activeElement).toBe(getByRole("option", { name: "Remix" }));
  });

  test("Enter or Space picks the focused option and returns focus to the trigger", () => {
    const onValueChange = mock(() => {});
    const { getByRole } = render(
      <FrameworkSelect onValueChange={onValueChange} />,
    );
    const trigger = getByRole("button", { name: "Next.js" });

    fireEvent.click(trigger);
    const remix = getByRole("option", { name: "Remix" });
    remix.focus();
    fireEvent.keyDown(remix, { key: "Enter" });

    expect(onValueChange).toHaveBeenCalledWith("remix");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);

    fireEvent.click(trigger);
    const vite = getByRole("option", { name: "Vite" });
    vite.focus();
    fireEvent.keyDown(vite, { key: " " });

    expect(onValueChange).toHaveBeenCalledWith("vite");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);
  });

  test("Escape from a focused option closes the menu and returns focus to the trigger", () => {
    const { getByRole } = render(<FrameworkSelect />);
    const trigger = getByRole("button", { name: "Next.js" });

    fireEvent.click(trigger);
    const remix = getByRole("option", { name: "Remix" });
    remix.focus();
    expect(document.activeElement).toBe(remix);

    fireEvent.keyDown(remix, { key: "Escape" });

    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);
  });
});
