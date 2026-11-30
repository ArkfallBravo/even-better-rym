// ----------------------------------------------------------------------- //
//
// MODULE  : debug-settings.ts
//
// PURPOSE : The popup's debug options, such as extensive logging
//
// CREATED : 11/28/2026
//
// ----------------------------------------------------------------------- //

import { getStoredSetting, setStoredSetting } from "./utils/stored-settings";

export const extensiveLoggingKey = "extensiveLogging";

// Returns whether extensive logging is on, throwing if it can't be read.
export const getExtensiveLogging = async (): Promise<boolean> => {
	return (await getStoredSetting<boolean>(extensiveLoggingKey)) === true;
};

// Saves whether extensive logging is on.
export const setExtensiveLogging = async (enabled: boolean): Promise<void> => {
	await setStoredSetting(extensiveLoggingKey, enabled);
};

// Returns whether extensive logging is on, treating a failed read as off.
export const isExtensiveLoggingEnabled = async (): Promise<boolean> => {
	try {
		return await getExtensiveLogging();
	} catch (error) {
		console.error("EvenBetterRYM: could not read debug settings", error);
		return false;
	}
};
