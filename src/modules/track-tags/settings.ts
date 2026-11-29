// ----------------------------------------------------------------------- //
//
// MODULE  : settings.ts
//
// PURPOSE : Whether track tags load only when asked for
//
// CREATED : 11/28/2026
//
// ----------------------------------------------------------------------- //

const key = "track-tags.load-on-demand";

// Loaded on demand: stored-settings pulls in webextension-polyfill, which throws in vitest.
const loadStoredSettings = () => import("~/shared/utils/stored-settings");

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
