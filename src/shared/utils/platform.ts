// ----------------------------------------------------------------------- //
//
// MODULE  : platform.ts
//
// PURPOSE : Detects which browser the extension is running in
//
// CREATED : 11/30/2026
//
// ----------------------------------------------------------------------- //

import browser from "webextension-polyfill";

// Checks whether the extension is running in Safari.
export const isSafariExtension = (): boolean =>
	browser.runtime.getURL("").startsWith("safari-web-extension://");
