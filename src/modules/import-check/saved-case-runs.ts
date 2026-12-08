// ----------------------------------------------------------------------- //
//
// MODULE  : saved-case-runs.ts
//
// PURPOSE : Timing, error tallies and declined-request re-runs for saved cases
//
// CREATED : 12/8/2026
//
// ----------------------------------------------------------------------- //

import type { Searchable, Service } from "~/shared/services/types";
import { parseError } from "~/shared/utils/error";
import type { OneShot } from "~/shared/utils/one-shot";

import {
	type SearchMetadata,
	type SearchResult,
	searchOne,
} from "./search-check";

// The error kind a service gets when it declines a request for coming too fast.
export const DECLINED_ERROR_KIND = "HTTP 503";

export type TimedSearchResult = SearchResult & { durationMs: number };

export class TimedSearchError extends Error {
	constructor(
		cause: Error,
		readonly durationMs: number,
	) {
		super(cause.message);
		this.name = cause.name;
	}
}

// Searches one service and records how long the answer took, whether it succeeded or failed.
export async function searchTimed(
	service: Service & Searchable,
	metadata: SearchMetadata,
): Promise<TimedSearchResult> {
	const start = performance.now();
	try {
		const result = await searchOne(service, metadata);
		return { ...result, durationMs: performance.now() - start };
	} catch (error) {
		throw new TimedSearchError(parseError(error), performance.now() - start);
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

// Returns how long a result or error took, if it was timed.
const getDuration = (
	status: OneShot<Error, TimedSearchResult>,
): number | undefined => {
	if (status.type === "complete") {
		return status.data.durationMs;
	}
	if (status.type === "failed" && status.error instanceof TimedSearchError) {
		return status.error.durationMs;
	}
	return undefined;
};

// Formats how long a result took as " (1.23 s)", or "" if it wasn't timed.
export const formatDurationSuffix = (
	status: OneShot<Error, TimedSearchResult>,
): string => {
	const durationMs = getDuration(status);
	return durationMs === undefined
		? ""
		: ` (${(durationMs / 1000).toFixed(2)} s)`;
};
