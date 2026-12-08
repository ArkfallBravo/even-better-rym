// ----------------------------------------------------------------------- //
//
// MODULE  : saved-case-runs.ts
//
// PURPOSE : Timing, declined-request counts, error tallies and re-runs for saved cases
//
// CREATED : 12/8/2026
//
// ----------------------------------------------------------------------- //

import { getDeclinedRequestCount } from "~/shared/services/bandcamp/musicbrainz-declines";
import type { Searchable, Service, ServiceId } from "~/shared/services/types";
import { parseError } from "~/shared/utils/error";
import type { OneShot } from "~/shared/utils/one-shot";

import {
	type SearchMetadata,
	type SearchResult,
	searchOne,
} from "./search-check";

// The error kind a service gets when it declines a request for coming too fast.
export const DECLINED_ERROR_KIND = "HTTP 503";
// The only service whose search sends requests to MusicBrainz.
const MUSICBRAINZ_CALLER_ID: ServiceId = "bandcamp";

// How long a search took, and how many of its requests MusicBrainz declined along the way.
export type SearchTiming = { durationMs: number; declinedRequests: number };

export type TimedSearchResult = SearchResult & SearchTiming;

export class TimedSearchError extends Error {
	constructor(
		cause: Error,
		readonly timing: SearchTiming,
	) {
		super(cause.message);
		this.name = cause.name;
	}
}

// Searches one service and records its timing, whether it succeeded or failed.
export async function searchTimed(
	service: Service & Searchable,
	metadata: SearchMetadata,
): Promise<TimedSearchResult> {
	const start = performance.now();
	const declinedBefore = getDeclinedRequestCount();
	// Services run side by side, so only the one that calls MusicBrainz owns the count's rise.
	const isMusicBrainzCaller = service.id === MUSICBRAINZ_CALLER_ID;
	const measure = (): SearchTiming => ({
		durationMs: performance.now() - start,
		declinedRequests: isMusicBrainzCaller
			? getDeclinedRequestCount() - declinedBefore
			: 0,
	});
	try {
		const result = await searchOne(service, metadata);
		return { ...result, ...measure() };
	} catch (error) {
		throw new TimedSearchError(parseError(error), measure());
	}
}

// Returns an error message's kind: the part before any ": detail".
export const getErrorKind = (message: string): string =>
	message.split(":")[0].trim() || message;

// Counts each error kind, most frequent first.
export const tallyErrorKinds = (kinds: string[]): [string, number][] => {
	const counts = new Map<string, number>();
	for (const kind of kinds) {
		counts.set(kind, (counts.get(kind) ?? 0) + 1);
	}
	return [...counts].sort((a, b) => b[1] - a[1]);
};

// Returns the keys of the results that failed because the service declined the request.
export const findDeclinedKeys = (
	results: Record<string, OneShot<Error, unknown>>,
): string[] =>
	Object.entries(results)
		.filter(
			([, status]) =>
				status.type === "failed" &&
				getErrorKind(status.error.message) === DECLINED_ERROR_KIND,
		)
		.map(([key]) => key);

// Returns a result's or error's timing, if it was timed.
const getTiming = (
	status: OneShot<Error, TimedSearchResult>,
): SearchTiming | undefined => {
	if (status.type === "complete") {
		return status.data;
	}
	if (status.type === "failed" && status.error instanceof TimedSearchError) {
		return status.error.timing;
	}
	return undefined;
};

// Formats a result's timing as " (1.23 s)" or " (1.23 s, 2 declined)", or "" if it wasn't timed.
export const formatTimingSuffix = (
	status: OneShot<Error, TimedSearchResult>,
): string => {
	const timing = getTiming(status);
	if (timing === undefined) {
		return "";
	}
	const seconds = `${(timing.durationMs / 1000).toFixed(2)} s`;
	const declined =
		timing.declinedRequests > 0 ? `, ${timing.declinedRequests} declined` : "";
	return ` (${seconds}${declined})`;
};

// Adds up the declined MusicBrainz requests across the given results.
export const sumDeclinedRequests = (
	statuses: OneShot<Error, TimedSearchResult>[],
): number =>
	statuses.reduce(
		(total, status) => total + (getTiming(status)?.declinedRequests ?? 0),
		0,
	);
