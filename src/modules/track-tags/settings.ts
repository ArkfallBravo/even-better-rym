// ----------------------------------------------------------------------- //
//
// MODULE  : settings.ts
//
// PURPOSE : Track tag settings: what they show and when they load
//
// CREATED : 11/28/2026
//
// ----------------------------------------------------------------------- //

import {
	getStoredSetting,
	setStoredSetting,
} from "~/shared/utils/stored-settings";

const key = "track-tags.load-on-demand";
const contentKey = "track-tags.content";
const scenesKey = "track-tags.display-scenes-and-movements";

export type TrackTagContent = "both" | "genres" | "descriptors";

export function isTrackTagContent(value: unknown): value is TrackTagContent {
	return value === "both" || value === "genres" || value === "descriptors";
}

// Returns which kinds of track tags to show.
export async function getTrackTagContent(): Promise<TrackTagContent> {
	const value = await getStoredSetting<unknown>(contentKey);
	return isTrackTagContent(value) ? value : "both";
}

// Saves which kinds of track tags to show.
export async function setTrackTagContent(
	value: TrackTagContent,
): Promise<void> {
	await setStoredSetting(contentKey, value);
}

// Returns whether track tags wait for the user to ask before loading.
export async function getLoadOnDemand(): Promise<boolean> {
	return (await getStoredSetting<unknown>(key)) === true;
}

// Saves whether track tags wait for the user to ask before loading.
export async function setLoadOnDemand(enabled: boolean): Promise<void> {
	await setStoredSetting(key, enabled);
}

// Returns whether track tags include scenes and movements.
export async function getDisplayScenesAndMovements(): Promise<boolean> {
	return (await getStoredSetting<unknown>(scenesKey)) === true;
}

// Saves whether track tags include scenes and movements.
export async function setDisplayScenesAndMovements(
	enabled: boolean,
): Promise<void> {
	await setStoredSetting(scenesKey, enabled);
}
