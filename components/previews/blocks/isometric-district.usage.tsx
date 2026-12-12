import {
	IsometricBuilding,
	IsometricDistrict,
} from "@/components/motion/isometric-district";

export function DistrictExample() {
	return (
		<IsometricDistrict
			buildings={["house", "hotel", "factory", "tower", "helipad", "building"]}
			defaultValue="house"
		/>
	);
}

export function StandaloneBuildingExample() {
	return <IsometricBuilding kind="hotel" className="max-w-56" />;
}

import { IsometricCampus } from "@/components/motion/isometric-campus";

export function CampusExample() {
	return <IsometricCampus title="Company Campus" defaultZone="office" />;
}
