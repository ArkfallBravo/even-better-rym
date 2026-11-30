// ----------------------------------------------------------------------- //
//
// MODULE  : main.ts
//
// PURPOSE : Fetches a YouTube search page from inside a hidden youtube.com frame
//
// CREATED : 11/29/2026
//
// ----------------------------------------------------------------------- //

import browser from "webextension-polyfill";

import { parseError } from "~/shared/utils/error";

import { type FrameReply, type FrameTask, parseFrameTask } from "./messages";

// YouTube returns no results to requests Safari marks as cross-site, so the
// search runs from a youtube.com frame, where the request is same-origin. The
// reply is posted only to the extension's own origin.
const task =
	window.parent === window ? undefined : parseFrameTask(location.hash);
if (task) {
	void replyWithResultsPage(task);
}

// Fetches the results page for the task and posts it back to the extension.
async function replyWithResultsPage({ id, query }: FrameTask): Promise<void> {
	const extensionOrigin = browser.runtime.getURL("").replace(/\/$/, "");
	const reply: FrameReply = {
		type: "ebr-youtube-result",
		id,
		...(await fetchResultsHtml(query)),
	};
	window.parent.postMessage(reply, extensionOrigin);
}

// Returns the HTML of YouTube's results page for a query, or why it failed.
async function fetchResultsHtml(
	query: string,
): Promise<Pick<FrameReply, "html" | "error">> {
	try {
		const url = `/results?${new URLSearchParams({ search_query: query })}`;
		// Keep YouTube's cookies: after a few cookieless searches YouTube
		// answers with a cookie-setting redirect loop ("Load failed").
		const response = await fetch(url, { credentials: "include" });
		return response.ok
			? { html: await response.text() }
			: { error: `HTTP ${response.status}` };
	} catch (error: unknown) {
		return { error: parseError(error).message };
	}
}
