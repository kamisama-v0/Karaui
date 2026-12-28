import { afterEach, describe, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { AISidebar, type SidebarResource } from "@/components/agents/ai-sidebar";

afterEach(cleanup);

const items: SidebarResource[] = [
  { id: "readme.md", label: "readme.md", kind: "file" },
  { id: "notes.md", label: "notes.md", kind: "file" },
];

function treeitem(label: string) {
  const row = document
    .querySelector(`[role="tree"]`)
    ?.querySelectorAll("[role=treeitem]");
  const match = Array.from(row ?? []).find((node) =>
    node.textContent?.includes(label),
  );
  if (!match) throw new Error(`Missing treeitem for ${label}`);
  return match;
}

describe("AISidebar selection", () => {
  test("clears the selected row when controlled activeId becomes null", () => {
    const { rerender } = render(<AISidebar defaultItems={items} />);

    fireEvent.click(treeitem("readme.md"));
    expect(treeitem("readme.md").getAttribute("aria-selected")).toBe("true");

    rerender(<AISidebar defaultItems={items} activeId={null} />);

    expect(treeitem("readme.md").getAttribute("aria-selected")).toBe("false");
    expect(treeitem("notes.md").getAttribute("aria-selected")).toBe("false");
  });

  test("treats a controlled null activeId as no selection", () => {
    render(
      <AISidebar
        defaultItems={items}
        defaultActiveId="readme.md"
        activeId={null}
      />,
    );

    expect(treeitem("readme.md").getAttribute("aria-selected")).toBe("false");
    expect(treeitem("notes.md").getAttribute("aria-selected")).toBe("false");
  });

  test("keeps uncontrolled selection when activeId is omitted", () => {
    const onActiveChange = mock(() => {});
    render(
      <AISidebar defaultItems={items} onActiveChange={onActiveChange} />,
    );

    fireEvent.click(treeitem("readme.md"));

    expect(treeitem("readme.md").getAttribute("aria-selected")).toBe("true");
    expect(treeitem("notes.md").getAttribute("aria-selected")).toBe("false");
    expect(onActiveChange).toHaveBeenCalledWith("readme.md");
  });
});
