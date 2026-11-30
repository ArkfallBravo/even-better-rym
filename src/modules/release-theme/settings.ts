// ----------------------------------------------------------------------- //
//
// MODULE  : settings.ts
//
// PURPOSE : The release theme's background mode setting
//
// CREATED : 11/29/2026
//
// ----------------------------------------------------------------------- //

import {
	getStoredSetting,
	setStoredSetting,
} from "~/shared/utils/stored-settings";

export type ReleaseBackgroundMode = "original" | "gradient" | "solid";

const backgroundModeKey = "release-theme.background-mode";

export const isReleaseBackgroundMode = (
	value: unknown,
): value is ReleaseBackgroundMode =>
	value === "original" || value === "gradient" || value === "solid";

// Returns the saved background mode, defaulting to a gradient.
export async function getBackgroundMode(): Promise<ReleaseBackgroundMode> {
	const storedMode = await getStoredSetting<unknown>(backgroundModeKey);
	if (isReleaseBackgroundMode(storedMode)) return storedMode;
	return "gradient";
}

// Saves the background mode.
export async function setBackgroundMode(
	mode: ReleaseBackgroundMode,
): Promise<void> {
	await setStoredSetting(backgroundModeKey, mode);
}
