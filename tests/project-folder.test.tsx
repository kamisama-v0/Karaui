import { afterEach, describe, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { ProjectFolder } from "@/components/motion/project-folder";

afterEach(cleanup);

const preview = {
  id: "one",
  content: <span>Preview one</span>,
};

describe("ProjectFolder empty expanded close", () => {
  test("does not call expanded callbacks while rendering an empty expanded folder", () => {
    const onExpandedChange = mock((_: boolean) => {});
    render(
      <ProjectFolder
        title="Empty project"
        previews={[]}
        expanded
        onExpandedChange={onExpandedChange}
      />,
    );

    expect(onExpandedChange).not.toHaveBeenCalled();
  });

  test("Escape calls onExpandedChange(false) when expanded with no previews", () => {
    const onExpandedChange = mock((_: boolean) => {});
    const { getByRole } = render(
      <ProjectFolder
        title="Empty project"
        previews={[]}
        expanded
        onExpandedChange={onExpandedChange}
      />,
    );

    expect(getByRole("dialog", { name: "Empty project" })).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onExpandedChange).toHaveBeenCalledWith(false);
  });

  test("the close button and backdrop call onExpandedChange(false) when expanded with no previews", () => {
    const onCloseButton = mock((_: boolean) => {});
    const closeButtonView = render(
      <ProjectFolder
        title="Empty project"
        previews={[]}
        expanded
        onExpandedChange={onCloseButton}
      />,
    );

    fireEvent.click(closeButtonView.getByRole("button", { name: "Close Empty project" }));
    expect(onCloseButton).toHaveBeenCalledWith(false);
    closeButtonView.unmount();

    const onBackdrop = mock((_: boolean) => {});
    const backdropView = render(
      <ProjectFolder
        title="Empty project"
        previews={[]}
        expanded
        onExpandedChange={onBackdrop}
      />,
    );

    fireEvent.click(backdropView.getByRole("button", { name: "Close file overlay" }));
    expect(onBackdrop).toHaveBeenCalledWith(false);
  });

  test("an uncontrolled empty folder opened with defaultExpanded closes on Escape", () => {
    const { getByRole, queryByRole } = render(
      <ProjectFolder title="Empty project" previews={[]} defaultExpanded />,
    );

    expect(getByRole("dialog", { name: "Empty project" })).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(queryByRole("dialog", { name: "Empty project" })).toBeNull();
  });

  test("an empty folder still cannot be opened by clicking it", () => {
    const onExpandedChange = mock((_: boolean) => {});
    const { getByRole, queryByRole } = render(
      <ProjectFolder
        title="Empty project"
        ariaLabel="Empty project folder"
        previews={[]}
        onExpandedChange={onExpandedChange}
      />,
    );

    fireEvent.click(getByRole("button", { name: "Empty project folder" }));
    expect(queryByRole("dialog")).toBeNull();
    expect(onExpandedChange).not.toHaveBeenCalled();
  });

  test("Escape still closes an expanded folder that has previews", () => {
    const onExpandedChange = mock((_: boolean) => {});
    const { getByRole } = render(
      <ProjectFolder
        title="Brand direction"
        previews={[preview]}
        expanded
        onExpandedChange={onExpandedChange}
      />,
    );

    expect(getByRole("dialog", { name: "Brand direction" })).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onExpandedChange).toHaveBeenCalledWith(false);
  });
});
