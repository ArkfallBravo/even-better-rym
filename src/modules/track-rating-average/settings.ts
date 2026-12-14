// ----------------------------------------------------------------------- //
//
// MODULE  : settings.ts
//
// PURPOSE : How the track rating average treats unrated tracks
//
// CREATED : 12/14/2026
//
// ----------------------------------------------------------------------- //

export type UnratedTrackMode = "zero" | "ignore";

const unratedTrackModeKey = "track-rating-average.unrated-tracks";

export const isUnratedTrackMode = (value: unknown): value is UnratedTrackMode =>
	value === "zero" || value === "ignore";

export async function getUnratedTrackMode(): Promise<UnratedTrackMode> {
	const { getStoredSetting } = await import("~/shared/utils/stored-settings");
	const value = await getStoredSetting<unknown>(unratedTrackModeKey);
	return isUnratedTrackMode(value) ? value : "zero";
}

export async function setUnratedTrackMode(
	mode: UnratedTrackMode,
): Promise<void> {
	const { setStoredSetting } = await import("~/shared/utils/stored-settings");
	await setStoredSetting(unratedTrackModeKey, mode);
}
