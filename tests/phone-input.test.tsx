import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { useState } from "react";
import { PhoneInput } from "@/components/motion/phone-input";

afterEach(cleanup);

function countryButton(getByRole: (role: string, options?: { name?: RegExp | string }) => HTMLElement) {
  return getByRole("button", { name: /^Country:/ });
}

describe("PhoneInput", () => {
  test("follows a controlled E.164 value when it switches country", () => {
    const { getByRole, getByLabelText, rerender } = render(
      <PhoneInput
        label="Phone number"
        value="+6281234567890"
        defaultCountry="ID"
      />,
    );

    expect(countryButton(getByRole).getAttribute("aria-label")).toBe(
      "Country: Indonesia (+62)",
    );
    expect(getByLabelText("Phone number")).toHaveProperty(
      "value",
      "812 3456 7890",
    );

    rerender(
      <PhoneInput
        label="Phone number"
        value="+14155552671"
        defaultCountry="ID"
      />,
    );

    expect(countryButton(getByRole).getAttribute("aria-label")).toBe(
      "Country: United States (+1)",
    );
    expect(getByLabelText("Phone number")).toHaveProperty(
      "value",
      "(415) 555-2671",
    );
  });

  test("keeps the typed country while the national number changes", () => {
    function Harness() {
      const [value, setValue] = useState("+6281234567890");
      return (
        <PhoneInput
          label="Phone number"
          value={value}
          defaultCountry="ID"
          onChange={setValue}
        />
      );
    }

    const { getByLabelText, getByRole } = render(<Harness />);
    const input = getByLabelText("Phone number") as HTMLInputElement;

    fireEvent.change(input, { target: { value: "812 3456 7891" } });

    expect(countryButton(getByRole).getAttribute("aria-label")).toBe(
      "Country: Indonesia (+62)",
    );
    expect(input.value).toBe("812 3456 7891");
  });

  test("lets the user pick a country by hand", () => {
    function Harness() {
      const [value, setValue] = useState("+6281234567890");
      return (
        <PhoneInput
          label="Phone number"
          value={value}
          defaultCountry="ID"
          onChange={setValue}
        />
      );
    }

    const { getByRole, getByLabelText } = render(<Harness />);

    fireEvent.click(countryButton(getByRole));
    fireEvent.click(getByRole("option", { name: /United States/ }));

    expect(countryButton(getByRole).getAttribute("aria-label")).toBe(
      "Country: United States (+1)",
    );
    expect(getByLabelText("Phone number")).toBeTruthy();
  });

  test("keeps a hand-picked country that shares a dial code", () => {
    function Harness() {
      const [value, setValue] = useState("+14155552671");
      return (
        <PhoneInput
          label="Phone number"
          value={value}
          defaultCountry="US"
          onChange={setValue}
        />
      );
    }

    const { getByRole } = render(<Harness />);

    fireEvent.click(countryButton(getByRole));
    fireEvent.click(getByRole("option", { name: /Canada/ }));

    expect(countryButton(getByRole).getAttribute("aria-label")).toBe(
      "Country: Canada (+1)",
    );

    fireEvent.click(countryButton(getByRole));
    expect(countryButton(getByRole).getAttribute("aria-label")).toBe(
      "Country: Canada (+1)",
    );
  });
});
