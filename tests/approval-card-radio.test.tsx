import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import {
  ApprovalCard,
  type ApprovalCardQuestion,
} from "@/components/agents/approval-card";

afterEach(cleanup);

const QUESTIONS: ApprovalCardQuestion[] = [
  {
    id: "scope",
    title: "How focused should the first release be?",
    options: [
      { value: "focused", label: "A focused starter set" },
      { value: "broad", label: "A broader collection" },
      { value: "flagship", label: "One flagship experience" },
    ],
  },
  {
    id: "checks",
    title: "Which checks should block publishing?",
    multiple: true,
    options: [{ value: "types", label: "Type safety" }],
  },
];

function renderQuestions() {
  return render(<ApprovalCard questions={QUESTIONS} />);
}

describe("ApprovalCard radio selection", () => {
  test("arrow keys change the radio without auto-advancing", async () => {
    const { getByRole } = renderQuestions();
    const first = getByRole("radio", { name: "A focused starter set" });

    first.focus();
    fireEvent.keyDown(first, { key: "ArrowDown" });

    expect(
      getByRole("radio", { name: "A broader collection" }).getAttribute(
        "aria-checked",
      ),
    ).toBe("true");
    expect(getByRole("button", { name: "Next question" })).toBeTruthy();

    await new Promise((resolve) => setTimeout(resolve, 320));
    expect(getByRole("button", { name: "Next question" })).toBeTruthy();
    expect(
      getByRole("radio", { name: "A broader collection" }),
    ).toBeTruthy();
  });

  test("clicking a radio still auto-advances", async () => {
    const { getByRole } = renderQuestions();

    fireEvent.click(getByRole("radio", { name: "A focused starter set" }));

    await waitFor(() => {
      expect(getByRole("button", { name: "Submit response" })).toBeTruthy();
    });
  });

  test("Space confirms the focused radio and auto-advances", async () => {
    const { getByRole } = renderQuestions();
    const first = getByRole("radio", { name: "A focused starter set" });

    first.focus();
    fireEvent.keyDown(first, { key: " " });
    fireEvent.keyUp(first, { key: " " });
    fireEvent.click(first);

    await waitFor(() => {
      expect(getByRole("button", { name: "Submit response" })).toBeTruthy();
    });
  });
});
