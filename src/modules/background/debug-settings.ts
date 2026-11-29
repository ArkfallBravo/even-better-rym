// ----------------------------------------------------------------------- //
//
// MODULE  : debug-settings.ts
//
// PURPOSE : The background script's read of the debug options
//
// CREATED : 11/28/2026
//
// ----------------------------------------------------------------------- //

import { extensiveLoggingKey } from "~/shared/debug-settings";
import { createMirroredSettings } from "~/shared/utils/mirrored-setting";
import {
	nativeGetJsonSetting,
	nativeSetJsonSetting,
} from "~/shared/utils/native-settings";
import * as storage from "~/shared/utils/storage";

// The background can't message itself, so it reads native settings directly.
const settings = createMirroredSettings({
	readNative: nativeGetJsonSetting,
	writeNative: nativeSetJsonSetting,
	readLocal: (key) => storage.get(key),
	writeLocal: (key, value) => storage.set(key, value),
});

// Returns whether extensive logging is on, treating a failed read as off.
export const isExtensiveLoggingEnabled = async (): Promise<boolean> => {
	try {
		return (await settings.read(extensiveLoggingKey)) === true;
	} catch (error) {
		console.error("EvenBetterRYM: could not read debug settings", error);
		return false;
	}
};
