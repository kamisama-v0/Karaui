import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { PasswordInput } from "@/components/motion/password-input";

afterEach(cleanup);

function describedText(input: HTMLElement) {
  const describedBy = input.getAttribute("aria-describedby");
  if (!describedBy) return "";
  return describedBy
    .split(/\s+/)
    .map((id) => document.getElementById(id)?.textContent ?? "")
    .join(" ");
}

describe("PasswordInput descriptions", () => {
  test("includes the error in aria-describedby when the strength meter is off", () => {
    const { getByLabelText, getByText } = render(
      <PasswordInput
        label="Password"
        error="Required"
        strengthMeter={false}
      />,
    );

    const input = getByLabelText("Password");
    expect(getByText("Required")).toBeTruthy();
    expect(input.getAttribute("aria-describedby")).not.toBeNull();
    expect(describedText(input)).toContain("Required");
  });

  test("includes the error in aria-describedby when the strength meter is on", () => {
    const { getByLabelText, getByText } = render(
      <PasswordInput
        label="Password"
        error="Required"
        defaultValue="secret"
      />,
    );

    const input = getByLabelText("Password");
    expect(getByText("Required")).toBeTruthy();
    expect(describedText(input)).toContain("Required");
    expect(describedText(input)).toContain("Password strength:");
  });

  test("keeps the strength meter description when it is shown", () => {
    const { getByLabelText } = render(
      <PasswordInput label="Password" defaultValue="secret" />,
    );

    const input = getByLabelText("Password");
    fireEvent.change(input, { target: { value: "secret" } });
    expect(input.getAttribute("aria-describedby")).not.toBeNull();
    expect(describedText(input)).toContain("Password strength:");
  });
});
