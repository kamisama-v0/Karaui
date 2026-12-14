import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { CardFan } from "@/components/motion/motion-kit/card-fan";
import { SharedCard } from "@/components/motion/motion-kit/shared-card";
import { InstallABlock } from "@/components/motion/motion-kit/install-a-block";
import { findComponent, installSlugFor } from "@/lib/registry";

afterEach(cleanup);

const items = ["Gate", "Pier"].map((label) => ({
  value: label,
  label,
  cover: label,
  details: <a href="#detail">Read about {label}</a>,
}));

describe("Motion Kit", () => {
  test("returns focus to the opening card, including Escape from a nested link", () => {
    const { getByRole, queryByRole } = render(
      <SharedCard items={items} renderCards={(cards) => <CardFan>{cards}</CardFan>} />,
    );
    fireEvent.click(getByRole("button", { name: "Pier" }));
    expect(document.activeElement).toBe(getByRole("button", { name: "Back" }));
    fireEvent.keyDown(getByRole("link"), { key: "Escape" });
    expect(queryByRole("link")).toBeNull();
    expect(document.activeElement).toBe(getByRole("button", { name: "Pier" }));
  });

  test("controlled state stays with its caller", () => {
    const requested: (string | null)[] = [];
    const { getByRole, queryByRole } = render(
      <SharedCard items={items} value={null} onValueChange={(value) => { requested.push(value); }} />,
    );
    fireEvent.click(getByRole("button", { name: "Gate" }));
    expect(requested).toEqual(["Gate"]);
    expect(queryByRole("link")).toBeNull();
  });

  test("the campus is interactive and the initial detail is not a success state", () => {
    const { getByRole, queryByText } = render(<InstallABlock />);
    fireEvent.click(getByRole("button", { name: "Try it" }));
    expect(getByRole("button", { name: "Copy command" })).toBeTruthy();
    expect(queryByText("Copied")).toBeNull();
    fireEvent.click(getByRole("button", { name: "Cargo port" }));
    expect(getByRole("button", { name: "Cargo port" }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(getByRole("button", { name: "All cards" }));
    expect(document.activeElement).toBe(getByRole("button", { name: "Company Campus" }));
  });

  test("each example has its own independent install target", () => {
    const kit = findComponent("motion", "motion-kit");
    if (!kit?.examples) throw new Error("No Motion Kit examples");
    expect(kit.examples.map((example) => installSlugFor(kit, example))).toEqual([
      "install-a-block", "shared-card", "card-fan", "radial-reveal", "success-stamp",
    ]);
  });
});
