import { expect, test } from "bun:test";
import { getCatalogGroups } from "@/lib/catalog-groups";
import { findCategory } from "@/lib/registry";

for (const slug of ["motion", "blocks"]) {
  test(`${slug} groups include every registry entry once, without defaulting to Other`, () => {
    const category = findCategory(slug);
    if (!category) throw new Error(`Missing category: ${slug}`);
    const groups = getCatalogGroups(category);
    expect(groups.some((group) => group.id === "other")).toBe(false);
    expect(new Set(groups.map((group) => group.id)).size).toBe(groups.length);
    expect(
      groups
        .flatMap((group) => group.components.map((entry) => entry.slug))
        .sort(),
    ).toEqual(category.components.map((entry) => entry.slug).sort());
  });
}

test("new entries are never hidden from the docs", () => {
  const category = findCategory("motion");
  const item = category?.components[0];
  if (!category || !item) throw new Error("Motion registry is empty");
  const future = { ...item, slug: "new-unclassified-component" };
  expect(
    getCatalogGroups({
      ...category,
      components: [...category.components, future],
    }).at(-1),
  ).toEqual({ id: "other", title: "Other", components: [future] });
});
