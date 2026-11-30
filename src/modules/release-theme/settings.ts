// ----------------------------------------------------------------------- //
//
// MODULE  : settings.ts
//
// PURPOSE : The release theme's background mode setting
//
// CREATED : 11/29/2026
//
// ----------------------------------------------------------------------- //

// Loaded on demand: stored-settings pulls in webextension-polyfill, which throws in vitest.
const loadStoredSettings = () => import("~/shared/utils/stored-settings");

export type ReleaseBackgroundMode = "original" | "gradient" | "solid";

const backgroundModeKey = "release-theme.background-mode";

export const isReleaseBackgroundMode = (
	value: unknown,
): value is ReleaseBackgroundMode =>
	value === "original" || value === "gradient" || value === "solid";

// Returns the saved background mode, defaulting to a gradient.
export async function getBackgroundMode(): Promise<ReleaseBackgroundMode> {
	const { getStoredSetting } = await loadStoredSettings();
	const storedMode = await getStoredSetting<unknown>(backgroundModeKey);
	if (isReleaseBackgroundMode(storedMode)) return storedMode;
	return "gradient";
}

// Saves the background mode.
export async function setBackgroundMode(
	mode: ReleaseBackgroundMode,
): Promise<void> {
	const { setStoredSetting } = await loadStoredSettings();
	await setStoredSetting(backgroundModeKey, mode);
}
