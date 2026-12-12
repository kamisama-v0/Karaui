"use client";

import { useState } from "react";
import { IsometricCampus } from "@/components/motion/isometric-campus";
import {
	type BuildingKind,
	IsometricBuilding,
	IsometricDistrict,
} from "@/components/motion/isometric-district";

export function IsometricDistrictPreview() {
	return (
		<div className="mx-auto w-full max-w-4xl px-2 py-4 sm:px-5">
			<IsometricDistrict />
		</div>
	);
}

function BuildingStudy({ kind, title }: { kind: BuildingKind; title: string }) {
	const [play, setPlay] = useState(0);
	return (
		<figure className="mx-auto w-full max-w-sm p-4">
			<div className="rounded-xl border border-border bg-muted/30 px-5 pt-2 text-foreground">
				<IsometricBuilding key={play} kind={kind} animate={play > 0} />
			</div>
			<figcaption className="mt-3 flex items-center justify-between gap-2">
				<span className="text-sm font-semibold">{title}</span>
				<button
					type="button"
					onClick={() => setPlay((n) => n + 1)}
					className="min-h-11 rounded-md border border-border px-3 text-xs font-medium hover:bg-muted focus-visible:outline-2"
				>
					Replay build
				</button>
			</figcaption>
		</figure>
	);
}

export const IsometricHousePreview = () => (
	<BuildingStudy kind="house" title="House" />
);
export const IsometricHotelPreview = () => (
	<BuildingStudy kind="hotel" title="Hotel" />
);
export const IsometricFactoryPreview = () => (
	<BuildingStudy kind="factory" title="Factory" />
);
export const IsometricTowerPreview = () => (
	<BuildingStudy kind="tower" title="Tower" />
);
export const IsometricHelipadPreview = () => (
	<BuildingStudy kind="helipad" title="Helipad" />
);
export const IsometricOfficePreview = () => (
	<BuildingStudy kind="building" title="Office Building" />
);

export function IsometricCampusPreview() {
	return (
		<div className="mx-auto w-full max-w-5xl px-2 py-4 sm:px-5">
			<IsometricCampus />
		</div>
	);
}
