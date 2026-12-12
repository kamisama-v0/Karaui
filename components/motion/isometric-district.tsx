"use client";

import { motion, useReducedMotion } from "motion/react";
import { type CSSProperties, type ReactNode, useState } from "react";
import { EASE_OUT } from "@/lib/ease";
import { useHoverCapable } from "@/lib/hooks/use-hover-capable";
import { cn } from "@/lib/utils";

export const buildingKinds = [
	"house",
	"hotel",
	"factory",
	"tower",
	"helipad",
	"building",
] as const;
export type BuildingKind = (typeof buildingKinds)[number];

const names: Record<BuildingKind, string> = {
	house: "House",
	hotel: "Hotel",
	factory: "Factory",
	tower: "Tower",
	helipad: "Helipad",
	building: "Office Building",
};
const details: Record<BuildingKind, string> = {
	house: "A pitched-roof home with a garden and front porch.",
	hotel: "Four guest floors over a recessed lobby and arrival canopy.",
	factory: "Sawtooth roof bays, loading doors, and a service chimney.",
	tower: "A narrow glass shaft with a stepped crown and antenna.",
	helipad: "An elevated landing deck with a clear H and perimeter lights.",
	building: "A mid-rise office with ribbon glazing and a rooftop plant room.",
};

type Ink =
	| "top"
	| "side"
	| "front"
	| "glass"
	| "accent"
	| "deep"
	| "plot"
	| "plant"
	| "shadow";
type Point = readonly [number, number, number];
type Shape = readonly [Ink, readonly Point[]];
const iso = ([x, y, z]: Point) => [
	112 + (x - y) * 0.86,
	126 + (x + y) * 0.43 - z,
];
const path = (pts: readonly Point[]) =>
	pts.map((p) => iso(p).join(",")).join(" ");

function poly(
	x: number,
	y: number,
	z: number,
	w: number,
	d: number,
	ink: Ink,
): Shape {
	return [
		ink,
		[
			[x, y, z],
			[x + w, y, z],
			[x + w, y + d, z],
			[x, y + d, z],
		],
	];
}
function box(
	x: number,
	y: number,
	z: number,
	w: number,
	d: number,
	h: number,
	top: Ink = "top",
	front: Ink = "front",
	side: Ink = "side",
): Shape[] {
	return [
		[
			front,
			[
				[x, y + d, z],
				[x + w, y + d, z],
				[x + w, y + d, z + h],
				[x, y + d, z + h],
			],
		],
		[
			side,
			[
				[x + w, y, z],
				[x + w, y + d, z],
				[x + w, y + d, z + h],
				[x + w, y, z + h],
			],
		],
		poly(x, y, z + h, w, d, top),
	];
}
function front(
	x: number,
	y: number,
	z: number,
	w: number,
	h: number,
	ink: Ink = "glass",
): Shape {
	return [
		ink,
		[
			[x, y, z],
			[x + w, y, z],
			[x + w, y, z + h],
			[x, y, z + h],
		],
	];
}
function side(
	x: number,
	y: number,
	z: number,
	d: number,
	h: number,
	ink: Ink = "glass",
): Shape {
	return [
		ink,
		[
			[x, y, z],
			[x, y + d, z],
			[x, y + d, z + h],
			[x, y, z + h],
		],
	];
}
function roof(
	x: number,
	y: number,
	z: number,
	w: number,
	d: number,
	r: number,
): Shape[] {
	const ridge = y + d * 0.46;
	return [
		[
			"side",
			[
				[x + w, y, z],
				[x + w, y + d, z],
				[x + w, ridge, z + r],
			],
		],
		[
			"accent",
			[
				[x, y, z],
				[x + w, y, z],
				[x + w, ridge, z + r],
				[x, ridge, z + r],
			],
		],
		[
			"deep",
			[
				[x, ridge, z + r],
				[x + w, ridge, z + r],
				[x + w, y + d, z],
				[x, y + d, z],
			],
		],
	];
}
function tree(x: number, y: number): Shape[] {
	const p: Point = [x, y, 29];
	return [
		...box(x - 1, y - 1, 0, 2, 2, 10),
		["plant", [[x - 7, y + 5, 12], [x + 7, y + 5, 12], p]],
		["side", [[x + 7, y + 5, 12], [x + 7, y - 5, 12], p]],
	];
}
const rows = (n: number, f: (i: number) => Shape[]) =>
	Array.from({ length: n }, (_, i) => f(i)).flat();
const catalog: Record<BuildingKind, Shape[][]> = {
	house: [
		[poly(-49, 29, 0.3, 91, 14, "plot"), ...box(-28, -24, 0, 58, 46, 4)],
		[
			...box(-25, -20, 4, 52, 37, 29),
			front(-17, 17, 15, 14, 9),
			front(4, 17, 4, 11, 19, "deep"),
			side(27, -15, 14, 22, 10),
		],
		roof(-29, -24, 33, 60, 45, 20),
		[
			...box(-3, 18, 4, 29, 11, 2, "plot"),
			...box(23, -12, 39, 7, 7, 15),
			...tree(-40, 16),
			...tree(34, 26),
		],
	],
	hotel: [
		[poly(-44, 18, 0.4, 88, 26, "plot"), ...box(-37, -29, 0, 73, 57, 4)],
		[
			...box(-28, -19, 4, 55, 43, 72),
			...box(-21, 23, 4, 41, 11, 14, "top", "glass"),
		],
		[
			...rows(4, (i) => [
				...rows(4, (j) => [front(-22 + j * 11, 24, 23 + i * 12, 8, 7)]),
				side(27, -13, 23 + i * 12, 30, 7),
			]),
			...box(-32, -23, 76, 63, 50, 4, "accent"),
		],
		[
			...box(-19, -13, 80, 19, 25, 9),
			...box(-23, 22, 18, 45, 13, 3, "accent"),
			...tree(39, 33),
		],
	],
	factory: [
		[poly(-46, 17, 0.3, 101, 26, "plot"), ...box(-40, -32, 0, 85, 61, 3)],
		[
			...box(-33, -27, 3, 74, 47, 30),
			...rows(3, (i) => [front(-23 + i * 19, 20, 3, 14, 19, "deep")]),
			side(41, -19, 24, 30, 6),
		],
		[
			...rows(3, (i) => roof(-36, -30 + i * 16, 33, 80, 16, 15)),
			...box(33, -28, 3, 9, 9, 59, "top", "side"),
			...box(31, -30, 62, 13, 13, 3, "accent"),
		],
		[
			...box(-33, 29, 0, 10, 12, 9, "accent"),
			...box(-20, 29, 0, 11, 12, 9, "top"),
		],
	],
	tower: [
		[
			...box(-36, -30, 0, 71, 60, 4),
			...box(-24, -21, 4, 48, 43, 15, "top", "glass"),
		],
		[...box(-16, -14, 19, 34, 30, 96, "top", "glass", "side")],
		[
			...rows(8, (i) => [
				front(-14, 16, 25 + i * 10, 29, 2, "front"),
				side(18, -12, 25 + i * 10, 25, 2, "front"),
			]),
			...box(-12, -10, 115, 26, 23, 7, "accent"),
		],
		[
			...box(-2, -1, 122, 3, 3, 15, "accent"),
			...tree(-32, 13),
			...tree(27, 19),
		],
	],
	helipad: [
		[poly(-37, -31, 0.3, 77, 66, "plot"), ...box(-27, -23, 0, 57, 48, 3)],
		[
			...box(-25, -21, 3, 4, 4, 22),
			...box(21, -21, 3, 4, 4, 22),
			...box(-25, 17, 3, 4, 4, 22),
			...box(21, 17, 3, 4, 4, 22),
			...box(-34, -28, 25, 68, 58, 6, "deep"),
		],
		[
			poly(-24, -19, 31.2, 48, 40, "accent"),
			poly(-18, -14, 31.4, 36, 30, "deep"),
			poly(-9, -11, 31.6, 3.5, 23, "top"),
			poly(6, -11, 31.6, 3.5, 23, "top"),
			poly(-7, -1.5, 31.6, 15, 3.5, "top"),
		],
		[
			...box(-31, -25, 31, 4, 4, 2, "top"),
			...box(26, -25, 31, 4, 4, 2, "top"),
			...box(-31, 22, 31, 4, 4, 2, "top"),
			...box(26, 22, 31, 4, 4, 2, "top"),
		],
	],
	building: [
		[poly(-42, 26, 0.3, 89, 14, "plot"), ...box(-37, -27, 0, 76, 57, 5)],
		[
			...box(-31, -22, 5, 64, 45, 58, "top", "front"),
			front(-20, 23, 5, 41, 13, "deep"),
		],
		[
			...rows(4, (i) => [
				front(-25, 23, 22 + i * 9, 50, 5),
				side(33, -17, 22 + i * 9, 35, 5),
			]),
			...box(-34, -25, 63, 69, 50, 4, "accent"),
		],
		[
			...box(-17, -14, 67, 19, 21, 7),
			...box(8, -14, 67, 12, 21, 5, "side"),
			...tree(-31, 34),
			...tree(30, 35),
		],
	],
};
const palette = {
	"--ib-top": "var(--isometric-top, var(--background, #fff))",
	"--ib-front":
		"var(--isometric-front, color-mix(in srgb, var(--foreground, #242336) 8%, var(--background, #fff)))",
	"--ib-side":
		"var(--isometric-side, color-mix(in srgb, var(--foreground, #242336) 16%, var(--background, #fff)))",
	"--ib-glass":
		"var(--isometric-glass, color-mix(in srgb, var(--isometric-accent, #8c75d8) 31%, var(--background, #fff)))",
	"--ib-accent": "var(--isometric-accent, #ad9ae7)",
	"--ib-deep": "var(--isometric-deep, #6852a3)",
	"--ib-plot":
		"var(--isometric-plot, color-mix(in srgb, var(--foreground, #242336) 6%, var(--background, #fff)))",
	"--ib-plant": "var(--isometric-plant, #839c82)",
	"--ib-shadow":
		"color-mix(in srgb, var(--foreground, #242336) 13%, transparent)",
} as CSSProperties;

export interface IsometricBuildingProps {
	kind: BuildingKind;
	/** When true, floors and details assemble on mount. Change key to replay. */
	animate?: boolean;
	decorative?: boolean;
	label?: string;
	className?: string;
}
export function IsometricBuilding({
	kind,
	animate = false,
	decorative = false,
	label,
	className,
}: IsometricBuildingProps) {
	const reduced = useReducedMotion();
	const layers = catalog[kind];
	return (
		<svg
			viewBox="0 -14 224 194"
			fill="none"
			role={decorative ? undefined : "img"}
			aria-hidden={decorative || undefined}
			aria-label={decorative ? undefined : (label ?? names[kind])}
			className={cn("block h-auto w-full overflow-visible", className)}
			style={palette}
		>
			<polygon
				points={path([
					[-50, -32, -8],
					[57, -32, -8],
					[57, 44, -8],
					[-50, 44, -8],
				])}
				fill="var(--ib-shadow)"
			/>
			{box(-52, -39, -6, 104, 82, 6, "plot").map(([fill, pts]) => (
				<polygon
					key={path(pts)}
					points={path(pts)}
					fill={`var(--ib-${fill})`}
					stroke="currentColor"
					strokeOpacity=".47"
					strokeWidth=".75"
					strokeLinejoin="round"
				/>
			))}
			{layers.map((shapes, i) => (
				<motion.g
					key={path(shapes[0][1])}
					data-build-layer={i}
					initial={animate && !reduced ? { opacity: 0, y: 13 + 3 * i } : false}
					animate={{ opacity: 1, y: 0 }}
					transition={{
						duration: animate && !reduced ? 0.34 : 0,
						delay: animate && !reduced ? i * 0.095 : 0,
						ease: EASE_OUT,
					}}
				>
					{shapes.map(([fill, pts]) => (
						<polygon
							key={path(pts)}
							points={path(pts)}
							fill={`var(--ib-${fill})`}
							stroke="currentColor"
							strokeOpacity=".53"
							strokeWidth=".75"
							strokeLinejoin="round"
						/>
					))}
				</motion.g>
			))}
		</svg>
	);
}

export interface IsometricDistrictProps {
	buildings?: readonly BuildingKind[];
	value?: BuildingKind;
	defaultValue?: BuildingKind;
	onChange?: (kind: BuildingKind) => void;
	renderDetails?: (kind: BuildingKind) => ReactNode;
	className?: string;
}
export function IsometricDistrict({
	buildings = buildingKinds,
	value,
	defaultValue,
	onChange,
	renderDetails,
	className,
}: IsometricDistrictProps) {
	const kinds = [...new Set(buildings)];
	const [choice, setChoice] = useState(defaultValue ?? buildings[0]);
	const [play, setPlay] = useState(0);
	const [hover, setHover] = useState<BuildingKind>();
	const reduced = useReducedMotion();
	const canHover = useHoverCapable();
	const requested = value ?? choice;
	const active = kinds.includes(requested) ? requested : kinds[0];
	if (!active) return null;
	function select(kind: BuildingKind) {
		if (value === undefined) setChoice(kind);
		if (kind !== active) onChange?.(kind);
		setPlay((n) => n + 1);
	}

	return (
		<section
			aria-label="Isometric district"
			className={cn(
				"@container overflow-hidden rounded-xl border border-border bg-background text-foreground",
				className,
			)}
		>
			<div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 @md:px-5">
				<div>
					<p className="text-[10px] font-medium tracking-[.17em] text-muted-foreground uppercase">
						Architectural collection
					</p>
					<p className="font-semibold tracking-tight">Isometric District</p>
				</div>
				<button
					type="button"
					onClick={() => setPlay((n) => n + 1)}
					className="min-h-11 rounded-md border border-border px-3 text-xs font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2"
				>
					Replay build
				</button>
			</div>
			<div
				className="grid grid-cols-2 gap-x-1 gap-y-2 bg-muted/30 px-2 py-4 @md:grid-cols-3 @md:gap-x-2 @md:px-5"
				style={{
					backgroundImage:
						"radial-gradient(color-mix(in srgb, currentColor 17%, transparent) 0.65px, transparent 0.65px)",
					backgroundSize: "14px 14px",
				}}
			>
				{kinds.map((kind, i) => (
					<button
						type="button"
						key={kind}
						aria-pressed={kind === active}
						onPointerEnter={() => {
							if (canHover) setHover(kind);
						}}
						onPointerLeave={() => setHover(undefined)}
						onClick={() => select(kind)}
						className="group flex min-w-0 flex-col items-center rounded-md border border-transparent p-1.5 outline-none hover:border-border focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring @md:p-2"
					>
						<motion.div
							className="w-full max-w-[205px]"
							animate={{ y: !reduced && canHover && hover === kind ? -5 : 0 }}
							initial={false}
							transition={{ duration: 0.2, ease: EASE_OUT }}
						>
							<IsometricBuilding
								key={kind === active ? play : 0}
								kind={kind}
								decorative
								animate={kind === active && play > 0}
							/>
						</motion.div>
						<span className="inline-flex min-h-8 items-center justify-center gap-1.5 rounded-full border border-border bg-background px-2 py-0.5 text-center text-[11px] leading-tight font-medium group-aria-pressed:border-foreground group-aria-pressed:bg-foreground group-aria-pressed:text-background @md:px-3 @md:text-xs">
							<span
								className="font-mono text-[9px] opacity-65"
								aria-hidden="true"
							>
								{String(i + 1).padStart(2, "0")}
							</span>
							{names[kind]}
						</span>
					</button>
				))}
			</div>
			<div
				aria-live="polite"
				aria-atomic="true"
				className="min-h-22 border-t border-border px-4 py-3 @md:px-5"
			>
				{renderDetails ? (
					renderDetails(active)
				) : (
					<>
						<p className="font-semibold tracking-tight">{names[active]}</p>
						<p className="mt-0.5 text-sm text-muted-foreground">
							{details[active]}
						</p>
					</>
				)}
			</div>
		</section>
	);
}
