// ----------------------------------------------------------------------- //
//
// MODULE  : download-text.ts
//
// PURPOSE : Saves text from the popup as a downloaded file
//
// CREATED : 11/29/2026
//
// ----------------------------------------------------------------------- //

import browser from "webextension-polyfill";

// Saves text as a file, clicking a link in the page when the browser has no
// downloads API. Safari opens that link as a tab, which can be saved from there.
export async function downloadText(
	text: string,
	filename: string,
): Promise<void> {
	// Not a blob link: Safari's tab failed to load one (WebKitBlobResource
	// error 1), likely because the popup had already closed.
	const url = `data:text/plain;charset=utf-8,${encodeURIComponent(text)}`;
	if (typeof browser.downloads?.download === "function") {
		await browser.downloads.download({ url, filename });
		return;
	}
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	document.body.append(link);
	link.click();
	link.remove();
}
