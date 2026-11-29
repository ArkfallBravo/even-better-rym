// ----------------------------------------------------------------------- //
//
// MODULE  : youtube-results-page.ts
//
// PURPOSE : Background handler that reads YouTube search pages through a frame
//
// CREATED : 11/29/2026
//
// ----------------------------------------------------------------------- //

import {
	getFrameTaskUrl,
	isFrameReply,
	YOUTUBE_ORIGIN,
} from "~/modules/youtube-search/messages";
import type {
	YouTubeResultsPageRequest,
	YouTubeResultsPageResponse,
} from "~/shared/utils/messaging";

const FRAME_TIMEOUT_MS = 15_000;

type PageResult = YouTubeResultsPageResponse["data"];

// Returns the YouTube results page for a query, fetched from a hidden frame.
export const youtubeResultsPage = async ({
	id,
	data,
}: YouTubeResultsPageRequest): Promise<YouTubeResultsPageResponse> => ({
	id,
	type: "youtubeResultsPage",
	data: await readThroughFrame(data.query),
});

// Loads a hidden youtube.com frame carrying the query, waits for its reply, then removes it.
function readThroughFrame(query: string): Promise<PageResult> {
	return new Promise((resolve) => {
		const frame = document.createElement("iframe");
		const taskId = crypto.randomUUID();
		frame.src = getFrameTaskUrl({ id: taskId, query });
		frame.style.cssText = "width:0;height:0;border:0";
		const finish = (result: PageResult) => {
			clearTimeout(timeout);
			window.removeEventListener("message", onMessage);
			frame.remove();
			resolve(result);
		};
		const onMessage = (event: MessageEvent<unknown>) => {
			if (
				event.origin !== YOUTUBE_ORIGIN ||
				!isFrameReply(event.data, taskId)
			) {
				return;
			}
			const { html, error } = event.data;
			finish(html === undefined ? { error: error ?? "No page" } : { html });
		};
		const timeout = setTimeout(
			() =>
				finish({
					error:
						"YouTube search frame did not respond; check that youtube.com is allowed for the extension in Safari's website settings",
				}),
			FRAME_TIMEOUT_MS,
		);
		window.addEventListener("message", onMessage);
		document.body.append(frame);
	});
}
