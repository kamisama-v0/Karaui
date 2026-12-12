"use client";

import {
	type CSSProperties,
	type ReactNode,
	useEffect,
	useId,
	useRef,
	useState,
	useSyncExternalStore,
} from "react";
import {
	IsometricBuilding,
	type BuildingKind,
} from "@/components/motion/isometric-district";
import { EASE_OUT_CSS } from "@/lib/ease";
import { useHoverCapable } from "@/lib/hooks/use-hover-capable";
import { cn } from "@/lib/utils";

const zones = {
	office: {
		number: "01",
		name: "Headquarters",
		note: "Employees cross the plaza between the office and its visitor pavilion.",
	},
	works: {
		number: "02",
		name: "Production",
		note: "Service cars follow the access road past the factory and warehouse.",
	},
	harbor: {
		number: "03",
		name: "Cargo port",
		note: "A feeder ship passes the quay and its stacked shipping containers.",
	},
	airfield: {
		number: "04",
		name: "Air terminal",
		note: "A passenger jet taxis along the strip beside the terminal.",
	},
} as const;
type Zone = keyof typeof zones;
const zoneOrder: Zone[] = ["office", "works", "harbor", "airfield"];
const land = {
	office: "M36 145 228 47 365 118 171 218Z",
	works: "M172 225 369 125 500 195 305 298Z",
	harbor: "M311 303 505 203 624 264 428 365Z",
	airfield: "M500 146 684 50 803 113 619 209Z",
};
const outlines = {
	office: [92, 108],
	works: [256, 187],
	harbor: [474, 260],
	airfield: [600, 102],
} as const;
const scenePaint = {
	"--camp-paper": "color-mix(in srgb, var(--foreground) 4%, var(--background))",
	"--camp-land": "color-mix(in srgb, var(--foreground) 7%, var(--background))",
	"--camp-road": "color-mix(in srgb, var(--foreground) 17%, var(--background))",
	"--camp-side": "color-mix(in srgb, var(--foreground) 14%, var(--background))",
	"--camp-water": "color-mix(in srgb, #6a9ec0 24%, var(--background))",
	"--camp-signal": "var(--isometric-accent, #ab93e5)",
} as CSSProperties;

function MiniSite({
	kind,
	x,
	y,
	size,
}: {
	kind: BuildingKind;
	x: number;
	y: number;
	size: number;
}) {
	return (
		<svg
			x={x}
			y={y}
			viewBox="0 -14 224 194"
			width={size}
			height={(size * 194) / 224}
			aria-hidden="true"
		>
			<IsometricBuilding kind={kind} decorative />
		</svg>
	);
}

function Actor({
	name,
	zone,
	route,
	duration,
	at,
	angle = "auto",
	offset = 0,
	enabled,
	hover,
	onHover,
	children,
}: {
	name: string;
	zone: Zone;
	route: string;
	duration: number;
	at: readonly [number, number];
	angle?: number | "auto";
	offset?: number;
	enabled: boolean;
	hover: boolean;
	onHover: (zone: Zone, name?: string) => void;
	children: ReactNode;
}) {
	return (
		<g
			data-actor={name}
			transform={
				enabled
					? undefined
					: `translate(${at[0]} ${at[1]}) rotate(${typeof angle === "number" ? angle : -27})`
			}
			onPointerEnter={() => onHover(zone, name)}
			onPointerLeave={() => onHover(zone)}
			className="cursor-help"
		>
			{enabled && (
				<animateMotion
					path={route}
					rotate={angle}
					dur={`${duration}s`}
					begin={`${offset}s`}
					repeatCount="indefinite"
					calcMode="paced"
				/>
			)}
			<circle
				r={hover ? 17 : 13}
				fill={hover ? "var(--camp-signal)" : "transparent"}
				opacity={hover ? 0.27 : 1}
			/>
			<g pointerEvents="none">{children}</g>
		</g>
	);
}

const footFrames = [
	{ x: 3.4, lift: 0 },
	{ x: 1.7, lift: 0 },
	{ x: 0, lift: 0 },
	{ x: -1.7, lift: 0 },
	{ x: -3.4, lift: 0 },
	{ x: -2.1, lift: 1.75 },
	{ x: 0.6, lift: 2.7 },
	{ x: 2.8, lift: 1.2 },
];
const strideTimes = "0;.125;.25;.375;.5;.625;.75;.875;1";

// Keep the hip over the path. A planted shoe passes backwards at ground level;
// the other foot lifts and passes it. Both knees and opposite arms follow the stride.
function walkerPose(
	frame: number,
	opposite: boolean,
	limb: "leg" | "shoe" | "arm",
) {
	const { x, lift } = footFrames[(frame + (opposite ? 4 : 0)) % 8];
	const bias = opposite ? -0.75 : 0.65;
	const p = (n: number) => Number(n.toFixed(2));
	if (limb === "shoe") return `M${p(x + bias - 0.65)} ${p(-lift)} l1.65 0.18`;
	if (limb === "arm")
		return `M${bias} -9.8 Q${p(bias - x * 0.26)} -7.9 ${p(bias - x * 0.64)} ${p(-5.65 - lift * 0.21)}`;
	return `M${bias} -5.8 Q${p(bias + x * 0.57 + lift * 0.44)} ${p(-3.15 - lift * 0.25)} ${p(x + bias)} ${p(-lift)}`;
}

function WalkLimb({
	moving,
	opposite,
	limb,
	period,
	offset,
	ink,
}: {
	moving: boolean;
	opposite: boolean;
	limb: "leg" | "shoe" | "arm";
	period: number;
	offset: number;
	ink: string;
}) {
	return (
		<path
			data-limb={`${opposite ? "rear" : "front"}-${limb}`}
			d={
				moving
					? walkerPose(0, opposite, limb)
					: limb === "leg"
						? opposite
							? "M-.65-5.8Q-1-3-1.1-.2"
							: "M.65-5.8Q1.1-3 1.2-.1"
						: limb === "shoe"
							? opposite
								? "M-1.5-.2h1.3"
								: "M.6-.1h1.6"
							: walkerPose(2, opposite, limb)
			}
			fill="none"
			stroke={ink}
			strokeWidth={limb === "leg" ? 1.55 : limb === "shoe" ? 1.13 : 1.12}
			strokeLinecap="round"
		>
			{moving && (
				<animate
					attributeName="d"
					values={Array.from({ length: 9 }, (_, n) =>
						walkerPose(n, opposite, limb),
					).join(";")}
					keyTimes={strideTimes}
					dur={`${period}s`}
					begin={`${offset}s`}
					repeatCount="indefinite"
				/>
			)}
		</path>
	);
}

function Walker({
	moving,
	variant,
}: {
	moving: boolean;
	variant: "pedestrian" | "colleague";
}) {
	const colleague = variant === "colleague";
	const period = colleague ? 0.84 : 0.94,
		offset = colleague ? -0.29 : 0;
	const coat = colleague ? "#769592" : "#8063b1";
	const skin = colleague ? "#ac7656" : "#e0ac82";
	const pants = colleague ? "#293d41" : "#303044";
	const limb = (side: boolean, kind: "leg" | "shoe" | "arm") => (
		<WalkLimb
			moving={moving}
			opposite={side}
			limb={kind}
			period={period}
			offset={offset}
			ink={
				kind === "leg"
					? side
						? "#4a4b57"
						: pants
					: kind === "shoe"
						? "#22232b"
						: side
							? "#5e596c"
							: coat
			}
		/>
	);
	return (
		<g data-walker={variant}>
			<ellipse cy=".2" rx="5" ry="1.75" opacity=".34" fill="#171523" />
			<g transform={colleague ? "scale(.94)" : "scale(1.04)"}>
				<g data-walker-facing>
					{moving && (
						<animateTransform
							attributeName="transform"
							type="scale"
							values={colleague ? "1 1;-1 1;1 1" : "1 1;-1 1;1 1"}
							calcMode="discrete"
							keyTimes={colleague ? "0;.51;1" : "0;.52;1"}
							dur={colleague ? "11s" : "14s"}
							repeatCount="indefinite"
						/>
					)}
					{limb(true, "leg")}
					{limb(true, "shoe")}
					{limb(false, "leg")}
					{limb(false, "shoe")}
					<g data-walker-torso>
						{moving && (
							<animateTransform
								attributeName="transform"
								type="translate"
								values="0 0;0 -.54;0 0;0 -.54;0 0"
								dur={`${period}s`}
								begin={`${offset}s`}
								repeatCount="indefinite"
							/>
						)}
						{limb(true, "arm")}
						<path
							d="M-1.85-10.05Q-.3-11.1 1.05-10.55Q2.1-10.3 2.25-8.9L1.7-5.45Q.05-4.8-1.7-5.65l-.35-3.1Z"
							fill={coat}
							stroke="#252433"
							strokeWidth=".45"
						/>
						{colleague ? (
							<path
								d="M-1.95-9.7l-1.4 1.05-.56 3.1 1.85.61 1.1-4.4Z"
								fill="#3a4a50"
							/>
						) : (
							<path
								d="m1.05-10.35 1.28 1.38-.25 3.03-1.15-.05Z"
								fill="#a58cc9"
							/>
						)}
						{limb(false, "arm")}
						<path d="M-.5-10.35v-1.25h1.36v1.38Z" fill={skin} />
						<path
							d="M-1.14-13.9q.38-1.7 2.02-1.3 1.35.36 1.45 1.76l.5.63-.68.34-.27 1.04q-1.47.45-2.36-.46Z"
							fill={skin}
							stroke="#332d33"
							strokeWidth=".4"
						/>
						<path
							d="M-1.16-12.17Q-2.25-14-.99-15.05q1.9-1.1 3.14.5l.08 1.05q-1.6-.12-2.31-.89l-.42 2.15Z"
							fill={colleague ? "#342923" : "#403033"}
						/>
					</g>
				</g>
			</g>
		</g>
	);
}

function Car({ van = false }: { van?: boolean }) {
	const upper = van ? "#d8ddd9" : "#ae94e0";
	const flank = van ? "#8a9496" : "#695090";
	const glass = "#344653";
	return (
		<g
			data-vehicle-art={van ? "van" : "car"}
			stroke="#252735"
			strokeWidth=".6"
			strokeLinejoin="round"
		>
			<ellipse
				rx={van ? 14 : 12.7}
				ry="5.9"
				cy="1.9"
				fill="#171622"
				opacity=".26"
				stroke="none"
			/>
			<path
				data-vehicle-detail="wheels"
				d={
					van
						? "M-9-4h4v2h-4Zm16 0h4v2H7ZM-9 3h4v3h-4ZM7 3h4v3H7Z"
						: "M-8-3.8h3v2h-3Zm14.5 0h3v2h-3ZM-8 3h3v2.7h-3Zm14.5 0h3v2.7h-3Z"
				}
				fill="#272a35"
			/>
			<path
				d={
					van
						? "M-13-3 10-4 14-1.8v4.5L11 4.3-12 4.8-14 2.7v-4Z"
						: "M-11-2.2 8.8-4 12.6-2v3.8L9.5 4.7h-18L-12 2.5Z"
				}
				fill={flank}
			/>
			<path
				data-vehicle-detail="body"
				d={
					van
						? "M-13-5.6H7.5l5.5 2.3 1 2.6L10.2 2h-22.8l-1.2-1.5v-4.6Z"
						: "M-10.5-3.8-5.8-5.1l11 .1 5.9 1.8 1.3 2.5-3 2.8-14.6.54-5.6-1.65-1-2.18Z"
				}
				fill={upper}
			/>
			{van ? (
				<>
					<path d="M-12-5.5H3.4v6.6L-12 1.7Z" fill="#f2f1eb" />
					<path
						data-vehicle-detail="windshield"
						d="M5.9-4.8 10.6-3.4 11.7-1l-5.8.5Z"
						fill={glass}
					/>
					<path
						d="M4.1 1.5v2.1m4.9-2.3v2.1m-20-1.8v2.5m2.9-7.9v3.1"
						fill="none"
						strokeOpacity=".65"
					/>
				</>
			) : (
				<>
					<path
						d="M-6.9-2.35-4.3-4 3.2-4.05 7.3-1.3 4.6.65h-9.5Z"
						fill={glass}
					/>
					<path
						data-vehicle-detail="windshield"
						d="M2.1-3.5 3.3-3.5 6.7-1.42 4.24.12 3.27-.26Z"
						fill="#839aa8"
					/>
					<path d="M-4.8-3.25h6.3l1.28 3.05-7.5.38-1.12-1.33Z" fill="#8c75bb" />
					<path
						d="M-5.1 2.7v1.49m8.43-1.57v1.4m-2.03-1.28h1.1"
						fill="none"
						strokeOpacity=".62"
					/>
				</>
			)}
			<path
				data-vehicle-detail="lights"
				d={
					van
						? "M11.4 1.8l1.6-.75m-.48-3.62.76.42"
						: "M9.8 1.89l1.5-1.05m-.75-3.25 1 .27"
				}
				fill="none"
				stroke="#fff1b8"
				strokeWidth="1.2"
				strokeLinecap="round"
			/>
			<path
				d={van ? "M-13.4-.5v1.5" : "M-11.2.04l.28 1.28"}
				fill="none"
				stroke="#e5867c"
				strokeWidth="1.06"
				strokeLinecap="round"
			/>
		</g>
	);
}

const shipCargo = [
	{ slot: "stern-port", x: -9, y: -4.7, top: "#ab94d8", side: "#655286" },
	{ slot: "stern-starboard", x: -9, y: 0.1, top: "#d6aa80", side: "#9b6749" },
	{ slot: "mid-port", x: -2.1, y: -4.7, top: "#91aeba", side: "#597785" },
	{ slot: "mid-starboard", x: -2.1, y: 0.1, top: "#bc9bdc", side: "#795d97" },
	{ slot: "bow-port", x: 4.9, y: -4.7, top: "#a4b897", side: "#59765c" },
	{ slot: "bow-starboard", x: 4.9, y: 0.1, top: "#d6aa80", side: "#9b6749" },
];
function Ship({ moving }: { moving: boolean }) {
	return (
		<g
			data-vehicle-art="ship"
			stroke="#232c38"
			strokeWidth=".66"
			strokeLinejoin="round"
		>
			<g
				data-vehicle-detail="wake"
				stroke="color-mix(in srgb, #e9f9ff 84%, var(--camp-water))"
				fill="none"
				strokeLinecap="round"
				strokeWidth="1.05"
				transform="translate(-22 0)"
			>
				<path
					d="M0-3Q-11-4-20-8m20 11Q-11 4-20 8m13-8h-13"
					strokeDasharray="5 4"
					opacity=".68"
				>
					{moving && (
						<animate
							attributeName="stroke-dashoffset"
							from="0"
							to="-18"
							dur="1.55s"
							repeatCount="indefinite"
						/>
					)}
				</path>
				<path d="M-8-2q-11-1-17-3m17 7q-11 1-17 3" opacity=".35" />
			</g>
			<path d="M-21-5h26l12 3 6 3-12 5-7 4h-24l-5-4v-6Z" fill="#223142" />
			<path
				data-vehicle-detail="hull"
				d="M-20 4H5l8-2 10-3-2 4L7 9H-21l-3-2Z"
				fill="#8a594f"
			/>
			<path
				d="M-21-6.9H6l9 2.2 8 3.7-10 3.7-8 2.6h-24l-4-2.1v-7.8Z"
				fill="#b6b7ad"
			/>
			<path d="M-19-5.1H6L18-1.3 6.7 3.4h-26.5l-1.6-1.6v-5.6Z" fill="#5d6b72" />
			<g data-vehicle-detail="cargo">
				{shipCargo.map(({ slot, x, y, top, side }) => (
					<g key={slot} transform={`translate(${x} ${y})`}>
						<path d="M0 1h5.4l1 .85v2.5l-1 .65H0Z" fill={side} />
						<path d="M0 0h5.4l1 .84v2.2L5.4 4H0Z" fill={top} />
						<path
							d="M1.25 1.15v1.8m1.3-1.8v1.8m1.3-1.8v1.8"
							fill="none"
							strokeOpacity=".53"
						/>
					</g>
				))}
			</g>
			<g data-vehicle-detail="bridge">
				<path d="M-18.6-4.1h6.7l1.5 1.45v4.9l-1.5 1.25h-6.7Z" fill="#e2ded3" />
				<path d="M-19-5.1h6.4l1.35 1.1v2.62l-1.39 1.05H-19Z" fill="#f2eee4" />
				<path
					d="m-12.3-3.46.61.52v1.18l-.61.53m-5.8 1.86h4.15"
					stroke="#456271"
					strokeWidth=".93"
					fill="none"
				/>
				<path d="M-17.9-5.6h1.53v2.15h-1.53Z" fill="#a66c55" />
				<path d="M-14.3-4.9v-2.75m-1.15.82h2.4" fill="none" strokeWidth=".68" />
			</g>
			<path
				d="M16.5-1.4h2.1m-33 7.8h10.4"
				stroke="#e9e3cf"
				strokeLinecap="round"
				fill="none"
			/>
		</g>
	);
}

function Plane() {
	return (
		<g stroke="currentColor" strokeWidth=".74" strokeLinejoin="round">
			<path
				d="m-20-2 7-1-5-8h4l9 8h7l-6-16 4 1L15-3h7q7 3 0 6h-7L0 18l-4 1L2 3h-7l-9 8h-4l5-8-7-1Z"
				fill="var(--background)"
			/>
			<path d="M15-2H4v4h11" fill="var(--camp-signal)" />
			<path d="M21-.8h3m-4 2h3" fill="none" />
		</g>
	);
}

const routes = {
	pedestrian:
		"M129 179L150 194Q153 195 157 193L188 177Q192 175 188 173L169 165Q166 164 162 166L129 179Q125 181 129 179Z",
	colleague:
		"M207 185L230 174Q233 173 236 175L243 178Q246 180 242 182L218 195Q215 196 212 194L205 189Q204 187 207 185Z",
	car: "M138 221 230 268 Q247 276 263 268 L405 194 Q418 187 405 181 L366 162 Q356 157 346 162 L227 222 Q215 228 206 223 L158 199 Q148 194 140 205 Q129 216 138 221Z",
	ship: "M540 350 665 286 Q701 270 727 283 Q755 299 719 321 L593 384 Q566 397 545 386 Q518 371 540 350Z",
	plane:
		"M543 154 702 72 Q722 63 741 73 L757 81 Q771 89 751 98 L599 177 Q576 188 555 177 L541 169 Q530 161 543 154Z",
};
const actorNames = [
	"Pedestrian",
	"Colleague",
	"Service car",
	"Delivery van",
	"Cargo ship",
	"Passenger jet",
] as const;

const reduceQuery = "(prefers-reduced-motion: reduce)";
function subscribeToMotion(update: () => void) {
	const media = matchMedia(reduceQuery);
	media.addEventListener("change", update);
	return () => media.removeEventListener("change", update);
}
const getReducedMotion = () => matchMedia(reduceQuery).matches;
const getServerReducedMotion = () => null;
export interface IsometricCampusProps {
	className?: string;
	defaultZone?: Zone;
	title?: string;
}

export function IsometricCampus({
	className,
	defaultZone = "office",
	title = "Company Campus",
}: IsometricCampusProps) {
	const id = useId();
	const svg = useRef<SVGSVGElement>(null);
	const reduced = useSyncExternalStore<boolean | null>(
		subscribeToMotion,
		getReducedMotion,
		getServerReducedMotion,
	);
	const canHover = useHoverCapable();
	const [selected, setSelected] = useState<Zone>(defaultZone);
	const [spotlight, setSpotlight] = useState<{ zone: Zone; actor?: string }>();
	const [playing, setPlaying] = useState(true);
	const zone = spotlight?.zone ?? selected;
	const motionEnabled = reduced === false;
	useEffect(() => {
		const scene = svg.current;
		if (motionEnabled && playing) scene?.unpauseAnimations?.();
		else scene?.pauseAnimations?.();
	}, [motionEnabled, playing]);
	const hover = (zoneId: Zone, actor?: string) => {
		if (canHover) setSpotlight({ zone: zoneId, actor });
	};
	const glow = (zoneId: Zone) => ({
		fill:
			zone === zoneId
				? "color-mix(in srgb, var(--camp-signal) 24%, var(--camp-land))"
				: "var(--camp-land)",
		transition: `fill .2s ${EASE_OUT_CSS}`,
	});
	const actor = (index: number, zoneId: Zone) => ({
		name: actorNames[index],
		zone: zoneId,
		enabled: motionEnabled,
		hover: spotlight?.actor === actorNames[index],
		onHover: hover,
	});

	return (
		<section
			aria-label={title}
			className={cn(
				"@container overflow-hidden rounded-xl border border-border bg-background text-foreground",
				className,
			)}
		>
			<div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 @md:px-5">
				<div>
					<p className="text-[10px] font-medium tracking-[.17em] text-muted-foreground uppercase">
						Isometric field guide
					</p>
					<p className="font-semibold tracking-tight">{title}</p>
				</div>
				<button
					type="button"
					disabled={reduced !== false}
					onClick={() => setPlaying((v) => !v)}
					className="min-h-11 rounded-md border border-border px-3 text-xs font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60"
				>
					{reduced
						? "Motion reduced"
						: playing
							? "Pause motion"
							: "Play motion"}
				</button>
			</div>
			<div
				className="relative overflow-hidden bg-muted/30"
				onPointerLeave={() => setSpotlight(undefined)}
			>
				<svg
					ref={svg}
					viewBox="0 0 840 425"
					className="block h-auto w-full"
					role="img"
					aria-labelledby={id}
					style={scenePaint}
				>
					<title id={id}>
						Company campus with four connected districts, two pedestrians,
						service traffic, a cargo ship and a passenger jet
					</title>
					<defs>
						<pattern
							id={`${id}-grid`}
							width="13"
							height="13"
							patternUnits="userSpaceOnUse"
						>
							<circle cx="1" cy="1" r=".6" fill="currentColor" opacity=".19" />
						</pattern>
					</defs>
					<path
						d="M0 0H840V425H0Z"
						fill="var(--camp-paper)"
						onPointerEnter={() => setSpotlight(undefined)}
					/>
					<path d="M0 0H840V425H0Z" fill={`url(#${id}-grid)`} />
					<path
						d="M485 305 698 195 828 264V425H541L428 365Z"
						fill="var(--camp-water)"
						stroke="currentColor"
						strokeOpacity=".22"
					/>
					<g
						fill="none"
						stroke="currentColor"
						strokeOpacity=".24"
						strokeWidth="1"
					>
						<path d="m674 242 10 5m20-18 10 5m56 43 10 5m-54 90 10 5m-38 15 10 5m-44-4 10 5m-114-2 10 5" />
						<path d="M74 65v18m-9-9h18m685 142v18m-9-9h18m-404 148v18m-9-9h18" />
					</g>
					{zoneOrder.map((zoneId) => (
						<g
							key={zoneId}
							data-zone={zoneId}
							data-active={zone === zoneId}
							onPointerEnter={() => hover(zoneId)}
						>
							<path
								d={land[zoneId]}
								transform="translate(0 8)"
								fill="var(--camp-side)"
								stroke="currentColor"
								strokeOpacity=".28"
							/>
							<path
								d={land[zoneId]}
								style={glow(zoneId)}
								stroke="currentColor"
								strokeOpacity=".44"
							/>
						</g>
					))}
					<path
						d="M460 184 515 156l13 7-55 28Z"
						fill="var(--camp-road)"
						stroke="currentColor"
						strokeOpacity=".32"
					/>
					<path
						d={routes.car}
						fill="none"
						stroke="var(--camp-road)"
						strokeWidth="20"
						strokeLinejoin="round"
					/>
					<path
						d={routes.car}
						fill="none"
						stroke="currentColor"
						strokeOpacity=".35"
						strokeDasharray="5 5"
					/>
					<path
						d="M527 156 708 64 770 87 586 185Z"
						fill="var(--camp-road)"
						stroke="currentColor"
						strokeOpacity=".4"
					/>
					<path
						d="M549 157 726 73m-150 99 178-90"
						fill="none"
						stroke="currentColor"
						strokeOpacity=".46"
						strokeDasharray="8 6"
					/>
					<path
						d="M125 181 153 195 192 175 166 164Zm79 6 29-14 13 7-31 16Z"
						fill="none"
						stroke="currentColor"
						strokeOpacity=".19"
						strokeWidth="10"
					/>
					<g onPointerEnter={() => hover("office")} data-site="office">
						<MiniSite kind="tower" x={142} y={9} size={152} />
						<MiniSite kind="building" x={205} y={57} size={134} />
						<MiniSite kind="house" x={66} y={80} size={107} />
					</g>
					<g onPointerEnter={() => hover("works")} data-site="works">
						<MiniSite kind="factory" x={252} y={96} size={133} />
					</g>
					<g onPointerEnter={() => hover("airfield")} data-site="terminal">
						<MiniSite kind="hotel" x={600} y={0} size={89} />
						<MiniSite kind="helipad" x={722} y={86} size={95} />
					</g>
					<g onPointerEnter={() => hover("harbor")} data-site="port">
						<path
							d="m398 308 124-64 43 22-123 65Z"
							fill="var(--camp-road)"
							stroke="currentColor"
							strokeOpacity=".42"
						/>
						{[0, 1, 2, 3].map((n) => (
							<g
								key={n}
								transform={`translate(${424 + n * 27} ${291 - n * 14})`}
								stroke="currentColor"
								strokeOpacity=".65"
								strokeWidth=".65"
							>
								<path d="m0 0 14 7 13-7-14-7Z" fill="var(--camp-signal)" />
								<path
									d="M0 0v8l14 7V7m0 8 13-7V0L14 7"
									fill="var(--camp-side)"
								/>
							</g>
						))}
						<path
							d="m481 282 0-43 24-12v9m-24 3 12 7v44m9-57v15m-20 29 13-7"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeOpacity=".67"
						/>
					</g>
					<Actor
						{...actor(0, "office")}
						route={routes.pedestrian}
						duration={14}
						at={[129, 179]}
						angle={0}
					>
						<Walker moving={motionEnabled} variant="pedestrian" />
					</Actor>
					<Actor
						{...actor(1, "office")}
						route={routes.colleague}
						duration={11}
						at={[207, 185]}
						angle={0}
					>
						<Walker moving={motionEnabled} variant="colleague" />
					</Actor>
					<Actor
						{...actor(2, "works")}
						route={routes.car}
						duration={18}
						at={[138, 221]}
					>
						<Car />
					</Actor>
					<Actor
						{...actor(3, "works")}
						route={routes.car}
						duration={18}
						offset={-9}
						at={[405, 194]}
					>
						<Car van />
					</Actor>
					<Actor
						{...actor(4, "harbor")}
						route={routes.ship}
						duration={24}
						at={[540, 350]}
					>
						<Ship moving={motionEnabled} />
					</Actor>
					<Actor
						{...actor(5, "airfield")}
						route={routes.plane}
						duration={21}
						at={[543, 154]}
					>
						<Plane />
					</Actor>
					{zoneOrder.map((zoneId) => {
						const [x, y] = outlines[zoneId];
						const active = zone === zoneId;
						return (
							<g
								key={zoneId}
								transform={`translate(${x} ${y})`}
								onPointerEnter={() => hover(zoneId)}
								data-pin={zoneId}
							>
								<rect
									x="-7"
									y="-16"
									width={zones[zoneId].name.length * 6.4 + 31}
									height="23"
									rx="5"
									fill={active ? "var(--foreground)" : "var(--background)"}
									stroke="currentColor"
									strokeOpacity=".38"
								/>
								<text
									pointerEvents="none"
									y="-.5"
									fill={active ? "var(--background)" : "var(--foreground)"}
									fontSize="11"
									fontWeight="650"
								>
									{zones[zoneId].number} / {zones[zoneId].name}
								</text>
							</g>
						);
					})}
				</svg>
			</div>
			<fieldset
				className="grid grid-cols-2 gap-1 border-t border-border p-2 @md:flex @md:flex-wrap @md:px-4"
				aria-label="Campus districts"
			>
				{zoneOrder.map((zoneId) => (
					<button
						type="button"
						key={zoneId}
						aria-pressed={selected === zoneId}
						onClick={() => {
							setSpotlight(undefined);
							setSelected(zoneId);
						}}
						onPointerEnter={() => hover(zoneId)}
						onPointerLeave={() => setSpotlight(undefined)}
						className="min-h-11 rounded-md px-2 text-left text-xs font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-1 aria-pressed:bg-foreground aria-pressed:text-background @md:px-3"
					>
						<span
							className="mr-1.5 font-mono text-[10px] opacity-65"
							aria-hidden="true"
						>
							{zones[zoneId].number}
						</span>
						{zones[zoneId].name}
					</button>
				))}
			</fieldset>
			<div className="min-h-21 border-t border-border px-4 py-3 @md:px-5">
				<p className="font-semibold tracking-tight">
					{spotlight?.actor ?? zones[zone].name}
				</p>
				<p className="mt-0.5 text-sm text-muted-foreground">
					{zones[zone].note}
				</p>
				<span className="sr-only" aria-live="polite">
					{zones[selected].name}: {zones[selected].note}
				</span>
			</div>
		</section>
	);
}
