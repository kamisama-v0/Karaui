import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import {
	buildingKinds,
	IsometricBuilding,
	IsometricDistrict,
} from "@/components/motion/isometric-district";
import { buildShadcnItem } from "@/lib/registry-server";

afterEach(cleanup);

test("six reusable building silhouettes and an accessible selection guide", () => {
	const draw = render(
		<div>
			{buildingKinds.map((kind) => (
				<IsometricBuilding key={kind} kind={kind} />
			))}
		</div>,
	);
	const drawings = draw.getAllByRole("img");
	expect(drawings.map((el) => el.getAttribute("aria-label"))).toEqual([
		"House",
		"Hotel",
		"Factory",
		"Tower",
		"Helipad",
		"Office Building",
	]);
	expect(new Set(drawings.map((el) => el.innerHTML)).size).toBe(6);
	draw.unmount();

	const view = render(<IsometricDistrict defaultValue="house" />);
	const region = within(
		view.getByRole("region", { name: "Isometric district" }),
	);
	expect(region.getAllByRole("button")).toHaveLength(7);
	expect(
		region.getByRole("button", { name: "House" }).getAttribute("aria-pressed"),
	).toBe("true");
	fireEvent.click(region.getByRole("button", { name: "Helipad" }));
	expect(
		region
			.getByRole("button", { name: "Helipad" })
			.getAttribute("aria-pressed"),
	).toBe("true");
	expect(
		region.getByText(
			"An elevated landing deck with a clear H and perimeter lights.",
		),
	).toBeTruthy();
	fireEvent.click(region.getByRole("button", { name: "Replay build" }));
	expect(
		region
			.getByRole("button", { name: "Helipad" })
			.getAttribute("aria-pressed"),
	).toBe("true");
});

test("controlled selection and focused subset can be composed", () => {
	const changes: string[] = [];
	const view = render(
		<IsometricDistrict
			buildings={["factory", "helipad", "factory"]}
			value="factory"
			onChange={(kind) => changes.push(kind)}
			renderDetails={(kind) => <span>Selected: {kind}</span>}
		/>,
	);
	fireEvent.click(view.getByRole("button", { name: "Helipad" }));
	expect(view.getAllByRole("button")).toHaveLength(3);
	expect(changes).toEqual(["helipad"]);
	expect(view.getByText("Selected: factory")).toBeTruthy();
});

test("shadcn registry emits an installable block and its motion helpers", async () => {
	const item = await buildShadcnItem("blocks", "isometric-district");
	expect(item?.type).toBe("registry:block");
	expect(item?.dependencies).toContain("motion");
	expect(
		item?.files.some((f) => f.path.endsWith("isometric-district.tsx")),
	).toBe(true);
});

test("the district install includes the campus scene", async () => {
	const item = await buildShadcnItem("blocks", "isometric-district");
	expect(item?.files.some((f) => f.path.endsWith("isometric-campus.tsx"))).toBe(
		true,
	);
});
