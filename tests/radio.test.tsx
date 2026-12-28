import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/motion/radio";

afterEach(cleanup);

function PlanGroup({
  defaultValue,
  value,
  onValueChange,
}: {
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
}) {
  return (
    <RadioGroup
      defaultValue={defaultValue}
      value={value}
      onValueChange={onValueChange}
    >
      <RadioGroupItem value="starter" label="Starter" />
      <RadioGroupItem value="pro" label="Pro" />
      <RadioGroupItem value="team" label="Team" />
      <RadioGroupItem value="legacy" label="Legacy" disabled />
    </RadioGroup>
  );
}

function tabStops(radios: HTMLElement[]) {
  return radios.filter((radio) => radio.tabIndex === 0);
}

describe("RadioGroup keyboard", () => {
  test("keeps a single tab stop on the checked radio", () => {
    const { getAllByRole } = render(<PlanGroup defaultValue="pro" />);
    const radios = getAllByRole("radio");

    expect(tabStops(radios)).toEqual([radios[1]]);
    expect(radios[0]?.tabIndex).toBe(-1);
    expect(radios[2]?.tabIndex).toBe(-1);
    expect(radios[3]?.tabIndex).toBe(-1);
  });

  test("uses the first enabled radio as the tab stop when none is checked", () => {
    const { getAllByRole } = render(<PlanGroup />);
    const radios = getAllByRole("radio");

    expect(tabStops(radios)).toEqual([radios[0]]);
    expect(radios[1]?.tabIndex).toBe(-1);
    expect(radios[2]?.tabIndex).toBe(-1);
  });

  test("ArrowDown and ArrowRight move focus and check the next enabled radio", () => {
    const { getAllByRole } = render(<PlanGroup defaultValue="pro" />);
    const radios = getAllByRole("radio") as HTMLButtonElement[];
    const pro = radios[1];
    const team = radios[2];
    if (!pro || !team) throw new Error("Expected plan radios");

    pro.focus();
    fireEvent.keyDown(pro, { key: "ArrowDown" });

    expect(document.activeElement).toBe(team);
    expect(team.getAttribute("aria-checked")).toBe("true");
    expect(pro.getAttribute("aria-checked")).toBe("false");
    expect(tabStops(radios)).toEqual([team]);

    fireEvent.keyDown(team, { key: "ArrowRight" });

    // Legacy is disabled, so the group wraps to the first enabled radio.
    expect(document.activeElement).toBe(radios[0]);
    expect(radios[0]?.getAttribute("aria-checked")).toBe("true");
    expect(team.getAttribute("aria-checked")).toBe("false");
  });

  test("ArrowUp and ArrowLeft move focus and check the previous enabled radio", () => {
    const { getAllByRole } = render(<PlanGroup defaultValue="starter" />);
    const radios = getAllByRole("radio") as HTMLButtonElement[];
    const starter = radios[0];
    if (!starter) throw new Error("Expected plan radios");

    starter.focus();
    fireEvent.keyDown(starter, { key: "ArrowUp" });

    // Wraps past the disabled Legacy item to Team.
    expect(document.activeElement).toBe(radios[2]);
    expect(radios[2]?.getAttribute("aria-checked")).toBe("true");

    fireEvent.keyDown(radios[2] as HTMLButtonElement, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(radios[1]);
    expect(radios[1]?.getAttribute("aria-checked")).toBe("true");
  });

  test("mouse selection still checks a radio and moves the tab stop", () => {
    const { getAllByRole } = render(<PlanGroup defaultValue="starter" />);
    const radios = getAllByRole("radio") as HTMLButtonElement[];
    const team = radios[2];
    if (!team) throw new Error("Expected plan radios");

    fireEvent.click(team);

    expect(team.getAttribute("aria-checked")).toBe("true");
    expect(tabStops(radios)).toEqual([team]);
  });

  test("keeps a tab stop when items are wrapped in a caller component", () => {
    function Option({
      value,
      label,
      disabled,
    }: {
      value: string;
      label: string;
      disabled?: boolean;
    }) {
      return <RadioGroupItem value={value} label={label} disabled={disabled} />;
    }

    const { getAllByRole } = render(
      <RadioGroup defaultValue="pro">
        <Option value="starter" label="Starter" />
        <Option value="pro" label="Pro" />
        <Option value="team" label="Team" />
        <Option value="legacy" label="Legacy" disabled />
      </RadioGroup>,
    );
    const radios = getAllByRole("radio") as HTMLButtonElement[];
    const pro = radios[1];
    const team = radios[2];
    if (!pro || !team) throw new Error("Expected wrapped plan radios");

    expect(tabStops(radios)).toEqual([pro]);
    expect(radios[0]?.tabIndex).toBe(-1);
    expect(radios[2]?.tabIndex).toBe(-1);
    expect(radios[3]?.tabIndex).toBe(-1);

    pro.focus();
    fireEvent.keyDown(pro, { key: "ArrowDown" });
    expect(document.activeElement).toBe(team);
    expect(team.getAttribute("aria-checked")).toBe("true");
    expect(tabStops(radios)).toEqual([team]);
  });

  test("wrapped items still expose the first enabled radio when none is checked", () => {
    function Option({ value, label }: { value: string; label: string }) {
      return <RadioGroupItem value={value} label={label} />;
    }

    const { getAllByRole } = render(
      <RadioGroup>
        <Option value="starter" label="Starter" />
        <Option value="pro" label="Pro" />
      </RadioGroup>,
    );
    const radios = getAllByRole("radio");

    expect(tabStops(radios)).toEqual([radios[0]]);
    expect(radios[1]?.tabIndex).toBe(-1);
  });

  test("keeps one tab stop when a child swaps radios without re-rendering the group", async () => {
    function SwappableRadios() {
      const [value, setValue] = useState("alpha");
      return (
        <>
          <RadioGroupItem value={value} label={value} />
          <button type="button" onClick={() => setValue("beta")}>
            Swap radio
          </button>
        </>
      );
    }

    const { getByRole, getAllByRole } = render(
      <RadioGroup>
        <SwappableRadios />
      </RadioGroup>,
    );

    expect(tabStops(getAllByRole("radio"))).toEqual([
      getByRole("radio", { name: "alpha" }),
    ]);

    fireEvent.click(getByRole("button", { name: "Swap radio" }));

    await waitFor(() => {
      const radios = getAllByRole("radio");
      expect(radios).toHaveLength(1);
      expect(tabStops(radios)).toEqual([getByRole("radio", { name: "beta" })]);
    });
  });
});
