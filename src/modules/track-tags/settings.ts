// ----------------------------------------------------------------------- //
//
// MODULE  : settings.ts
//
// PURPOSE : Track tag settings: what they show and when they load
//
// CREATED : 11/28/2026
//
// ----------------------------------------------------------------------- //

const key = "track-tags.load-on-demand";
const contentKey = "track-tags.content";

// Loaded on demand: stored-settings pulls in webextension-polyfill, which throws in vitest.
const loadStoredSettings = () => import("~/shared/utils/stored-settings");

export type TrackTagContent = "both" | "genres" | "descriptors";

export function isTrackTagContent(value: unknown): value is TrackTagContent {
	return value === "both" || value === "genres" || value === "descriptors";
}

// Returns which kinds of track tags to show.
export async function getTrackTagContent(): Promise<TrackTagContent> {
	const { getStoredSetting } = await loadStoredSettings();
	const value = await getStoredSetting<unknown>(contentKey);
	return isTrackTagContent(value) ? value : "both";
}

// Saves which kinds of track tags to show.
export async function setTrackTagContent(
	value: TrackTagContent,
): Promise<void> {
	const { setStoredSetting } = await loadStoredSettings();
	await setStoredSetting(contentKey, value);
}

// Returns whether track tags wait for the user to ask before loading.
export async function getLoadOnDemand(): Promise<boolean> {
	const { getStoredSetting } = await loadStoredSettings();
	return (await getStoredSetting<unknown>(key)) === true;
}

// Saves whether track tags wait for the user to ask before loading.
export async function setLoadOnDemand(enabled: boolean): Promise<void> {
	const { setStoredSetting } = await loadStoredSettings();
	await setStoredSetting(key, enabled);
}
