// ----------------------------------------------------------------------- //
//
// MODULE  : results-page.ts
//
// PURPOSE : Fetches a YouTube search results page by the route each browser allows
//
// CREATED : 11/29/2026
//
// ----------------------------------------------------------------------- //

import { fetch } from "~/shared/utils/fetch";
import type {
	YouTubeResultsPageRequest,
	YouTubeResultsPageResponse,
} from "~/shared/utils/messaging";
import { sendBackgroundMessage } from "~/shared/utils/messaging";
import { isSafariExtension } from "~/shared/utils/platform";

// Returns the HTML of YouTube's search results page for a query.
export async function fetchResultsPage(query: string): Promise<string> {
	// Safari sends Sec-Fetch-Site: cross-site, which YouTube answers with no results.
	if (!isSafariExtension()) {
		return fetch({
			url: "https://youtube.com/results",
			urlParameters: { search_query: query },
			credentials: "omit",
		});
	}
	const response = await sendBackgroundMessage<
		YouTubeResultsPageRequest,
		YouTubeResultsPageResponse
	>({ type: "youtubeResultsPage", data: { query } });
	if (response.data.html === undefined) {
		throw new Error(response.data.error ?? "YouTube search page failed");
	}
	return response.data.html;
}
