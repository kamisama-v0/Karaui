import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/motion/tabs";

afterEach(cleanup);

function ExampleTabs() {
  return (
    <Tabs defaultValue="overview">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="activity">Activity</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">High-level summary.</TabsContent>
      <TabsContent value="activity">Recent events.</TabsContent>
      <TabsContent value="settings">Preferences.</TabsContent>
    </Tabs>
  );
}

describe("Tabs keyboard pattern", () => {
  test("arrow keys move selection, only one tab is tabbable, and panels are linked", () => {
    const { getAllByRole, getByRole } = render(<ExampleTabs />);

    const tabs = getAllByRole("tab");
    expect(tabs).toHaveLength(3);
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([0, -1, -1]);

    const overview = getByRole("tab", { name: "Overview" });
    overview.focus();
    fireEvent.keyDown(overview, { key: "ArrowRight" });

    const activity = getByRole("tab", { name: "Activity" });
    expect(activity.getAttribute("aria-selected")).toBe("true");
    expect(overview.getAttribute("aria-selected")).toBe("false");
    expect(document.activeElement).toBe(activity);
    expect(getAllByRole("tab").map((tab) => tab.tabIndex)).toEqual([-1, 0, -1]);

    const panels = getAllByRole("tabpanel");
    expect(panels).toHaveLength(1);
    const panel = panels[0];
    expect(panel.textContent).toBe("Recent events.");
    expect(activity.getAttribute("aria-controls")).toBe(panel.id);
    expect(panel.getAttribute("aria-labelledby")).toBe(activity.id);
    expect(activity.id).toBeTruthy();
    expect(panel.id).toBeTruthy();
  });

  test("click still selects a tab and keeps panels linked", () => {
    const { getByRole, getAllByRole } = render(<ExampleTabs />);
    fireEvent.click(getByRole("tab", { name: "Settings" }));

    const settings = getByRole("tab", { name: "Settings" });
    expect(settings.getAttribute("aria-selected")).toBe("true");
    expect(getAllByRole("tab").map((tab) => tab.tabIndex)).toEqual([-1, -1, 0]);

    const panel = getByRole("tabpanel");
    expect(panel.textContent).toBe("Preferences.");
    expect(settings.getAttribute("aria-controls")).toBe(panel.id);
    expect(panel.getAttribute("aria-labelledby")).toBe(settings.id);
  });

  test("tabs without panels keep arrow-key selection and omit aria-controls", () => {
    const { getAllByRole, getByRole } = render(
      <Tabs defaultValue="preview">
        <TabsList>
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="code">Code</TabsTrigger>
        </TabsList>
      </Tabs>,
    );

    const preview = getByRole("tab", { name: "Preview" });
    preview.focus();
    fireEvent.keyDown(preview, { key: "ArrowRight" });

    const code = getByRole("tab", { name: "Code" });
    expect(code.getAttribute("aria-selected")).toBe("true");
    expect(getAllByRole("tab").map((tab) => tab.tabIndex)).toEqual([-1, 0]);
    expect(preview.hasAttribute("aria-controls")).toBe(false);
    expect(code.hasAttribute("aria-controls")).toBe(false);
  });
});
