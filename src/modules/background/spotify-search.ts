// ----------------------------------------------------------------------- //
//
// MODULE  : spotify-search.ts
//
// PURPOSE : Background handler for Spotify search requests
//
// CREATED : 10/4/2026
//
// ----------------------------------------------------------------------- //

import browser from "webextension-polyfill";

import { searchHiddenSpotify } from "~/modules/spotify-search/hidden-search";
import {
	isSearchResult,
	type SearchDiagnostic,
	type SearchResult,
} from "~/modules/spotify-search/messages";
import {
	clearSpotifyFailures,
	getSpotifyFailures,
	spotifyFailuresKey,
} from "~/shared/spotify-diagnostics";
import type {
	SpotifySearchRequest,
	SpotifySearchResponse,
} from "~/shared/utils/messaging";
import { createSerialQueue } from "~/shared/utils/serial-queue";
import * as storage from "~/shared/utils/storage";
import { isExtensiveLoggingEnabled } from "./debug-settings";
import { readHiddenPage } from "./hidden-page";
import { searchSpotifyApi } from "./spotify-api-search";
import { spotifyNetworkDiagnostics } from "./spotify-network";

type SearchFailure = {
	requestId: string;
	timestamp: string;
	manifestVersion: number;
	status: SearchResult["status"];
	error?: string;
	diagnostics: SearchDiagnostic[];
};

const saveQueue = createSerialQueue();

export const clearSpotifySearchFailures = (): Promise<void> =>
	saveQueue(clearSpotifyFailures);

const saveFailure = async (
	requestId: string,
	result: SearchResult,
): Promise<void> => {
	if (
		result.status !== "error" &&
		!result.diagnostics?.some(
			(entry) =>
				entry.stage === "page-reader-failed" ||
				entry.stage === "page-runtime-errors",
		)
	)
		return;
	const failure: SearchFailure = {
		requestId,
		timestamp: new Date().toISOString(),
		manifestVersion: browser.runtime.getManifest().manifest_version,
		status: result.status,
		...(result.status === "error" ? { error: result.message } : {}),
		diagnostics: result.diagnostics ?? [],
	};
	try {
		await saveQueue(async () => {
			if (!(await isExtensiveLoggingEnabled())) return;
			const history = await getSpotifyFailures();
			await storage.set(spotifyFailuresKey, [...history, failure].slice(-20));
		});
	} catch (error) {
		console.error("[EvenBetterRYM Spotify] failed to save diagnostics", {
			requestId,
			error,
		});
	}
};

// Checks whether this is Safari, which refuses the hidden Spotify frame (frame-ancestors).
const isSafariExtension = (): boolean =>
	browser.runtime.getURL("").startsWith("safari-web-extension://");

type NetworkDiagnostics = ReturnType<typeof spotifyNetworkDiagnostics>;

// Searches Spotify's hidden search page, adding its network requests to errors.
const searchSpotifyPage = async (
	data: SpotifySearchRequest["data"],
	network: NetworkDiagnostics,
): Promise<SearchResult> => {
	const result = await readHiddenPage({
		name: "Spotify search",
		frameUrlPrefix: "https://open.spotify.com/search/",
		message: { type: "ebr-spotify-offscreen", data },
		readBackground: () => searchHiddenSpotify(data),
		isResult: isSearchResult,
		observe: network.start,
	});
	if (result.status !== "error") return result;
	return {
		...result,
		diagnostics: [...(result.diagnostics ?? []), network.diagnostic()],
	};
};

// Searches Spotify through the Web API on Safari, else through the hidden search page.
const searchSpotify = (
	data: SpotifySearchRequest["data"],
	network: NetworkDiagnostics,
): Promise<SearchResult> =>
	isSafariExtension()
		? searchSpotifyApi(data)
		: searchSpotifyPage(data, network);

// Logs a finished search, saving its diagnostics when extensive logging is on.
const reportResult = async (
	requestId: string,
	result: SearchResult,
): Promise<void> => {
	if (await isExtensiveLoggingEnabled()) {
		const log = result.status === "error" ? console.warn : console.info;
		log("[EvenBetterRYM Spotify] completed", { requestId, ...result });
		await saveFailure(requestId, result);
		return;
	}
	if (result.status === "error") {
		console.warn("[EvenBetterRYM Spotify] search failed", {
			requestId,
			error: result.message,
		});
	}
};

export const spotifySearch = (
	request: SpotifySearchRequest,
): Promise<SpotifySearchResponse> => {
	return (async (): Promise<SpotifySearchResponse> => {
		if (await isExtensiveLoggingEnabled())
			console.info("[EvenBetterRYM Spotify] started", {
				requestId: request.id,
				manifestVersion: browser.runtime.getManifest().manifest_version,
			});
		const network = spotifyNetworkDiagnostics();
		try {
			const result = await searchSpotify(request.data, network);
			await reportResult(request.id, result);
			const outcome = result.status === "found" ? { url: result.url } : {};
			return {
				id: request.id,
				type: "spotifySearch",
				data: {
					...(result.status === "error" ? { error: result.message } : outcome),
					...(result.diagnostics ? { diagnostics: result.diagnostics } : {}),
				},
			};
		} catch (error) {
			console.error("[EvenBetterRYM Spotify] background failure", {
				requestId: request.id,
				error,
			});
			const message = error instanceof Error ? error.message : String(error);
			const diagnostics = [network.diagnostic()];
			if (await isExtensiveLoggingEnabled())
				await saveFailure(request.id, {
					status: "error",
					message,
					diagnostics,
				});
			return {
				id: request.id,
				type: "spotifySearch",
				data: { error: message, diagnostics },
			};
		}
	})();
};
