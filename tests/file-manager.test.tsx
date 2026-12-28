import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { useState } from "react";
import { FileManager, type FileNode } from "@/components/motion/file-manager";

afterEach(cleanup);

const EMPTY_ROOT: FileNode = {
  id: "root",
  name: "My Drive",
  kind: "folder",
  children: [],
};

const NOTES_ROOT: FileNode = {
  id: "root",
  name: "My Drive",
  kind: "folder",
  children: [
    {
      id: "notes",
      name: "notes.txt",
      kind: "document",
      size: 12,
    },
  ],
};

const NESTED_ROOT: FileNode = {
  id: "root",
  name: "My Drive",
  kind: "folder",
  children: [
    {
      id: "docs",
      name: "Docs",
      kind: "folder",
      children: [
        {
          id: "readme",
          name: "readme.md",
          kind: "document",
          size: 40,
        },
      ],
    },
  ],
};

function dropFile(target: Element, name: string) {
  const file = new File(["dropped"], name, { type: "text/plain" });
  const dataTransfer = {
    types: ["Files"],
    files: [file],
    dropEffect: "copy",
  };
  fireEvent.dragEnter(target, { dataTransfer });
  fireEvent.dragOver(target, { dataTransfer });
  fireEvent.drop(target, { dataTransfer });
}

describe("FileManager root updates", () => {
  test("shows files from a new root after mounting with an empty folder", () => {
    const view = render(<FileManager root={EMPTY_ROOT} />);

    expect(view.queryByText("notes.txt")).toBeNull();
    expect(view.getByText("This folder is empty — drop files here")).toBeTruthy();

    view.rerender(<FileManager root={NOTES_ROOT} />);

    expect(view.getByText("notes.txt")).toBeTruthy();
    expect(view.queryByText("This folder is empty — drop files here")).toBeNull();
  });

  test("keeps dropped files across rerenders when root is unchanged", () => {
    const view = render(<FileManager root={EMPTY_ROOT} />);
    const surface = view.container.firstElementChild;
    if (!surface) throw new Error("Expected FileManager surface");

    dropFile(surface, "upload.txt");
    expect(view.getByText("upload.txt")).toBeTruthy();

    view.rerender(<FileManager root={EMPTY_ROOT} />);

    expect(view.getByText("upload.txt")).toBeTruthy();
  });

  test("falls back to a valid folder when the open path disappears", async () => {
    const view = render(<FileManager root={NESTED_ROOT} />);

    fireEvent.doubleClick(view.getByRole("button", { name: /Docs, folder/ }));
    expect(view.getByText("readme.md")).toBeTruthy();

    view.rerender(<FileManager root={NOTES_ROOT} />);

    await waitFor(() => {
      expect(view.getByText("notes.txt")).toBeTruthy();
      expect(view.queryByText("readme.md") === null).toBe(true);
    });
    expect(view.getByText("My Drive")).toBeTruthy();
    expect(view.queryByText("Docs")).toBeNull();
  });

  test("drops a selection that is missing from the new root", () => {
    const view = render(<FileManager root={NOTES_ROOT} />);

    fireEvent.click(view.getByRole("button", { name: /notes\.txt/ }));
    expect(view.getByText("1 of 1 selected")).toBeTruthy();

    view.rerender(<FileManager root={EMPTY_ROOT} />);

    expect(view.queryByText("notes.txt")).toBeNull();
    expect(view.getByText("0 items")).toBeTruthy();
    expect(view.queryByText(/selected/)).toBeNull();
  });

  test("does not update caller path state while FileManager is rendering", async () => {
    const errors: string[] = [];
    const originalError = console.error;
    console.error = (...args: unknown[]) => {
      errors.push(args.map(String).join(" "));
      originalError(...args);
    };

    function PathOwner({ root }: { root: FileNode }) {
      const [path, setPath] = useState<string[]>([]);
      return <FileManager root={root} path={path} onPathChange={setPath} />;
    }

    try {
      const view = render(<PathOwner root={NESTED_ROOT} />);
      fireEvent.doubleClick(view.getByRole("button", { name: /Docs, folder/ }));
      expect(view.getByText("readme.md")).toBeTruthy();

      view.rerender(<PathOwner root={NOTES_ROOT} />);

      await waitFor(() => {
        expect(view.getByText("notes.txt")).toBeTruthy();
        expect(view.queryByText("readme.md") === null).toBe(true);
      });
      expect(
        errors.some((message) =>
          message.includes("Cannot update a component") ||
          message.includes("while rendering a different component"),
        ),
      ).toBe(false);
    } finally {
      console.error = originalError;
    }
  });
});
