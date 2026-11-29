// ----------------------------------------------------------------------- //
//
// MODULE  : autofind-verdict.ts
//
// PURPOSE : Judges an autofind result against a saved case's expectation
//
// CREATED : 11/29/2026
//
// ----------------------------------------------------------------------- //

import type { ExpectedLink } from "./autofind-cases";
import type { SearchResult } from "./search-check";

// "found" and "not-found" are results for a service nobody has checked yet.
export type AutofindVerdict =
	| "pass"
	| "wrong-link"
	| "missed"
	| "found"
	| "not-found";

// Host prefixes that don't change which page a link opens.
const IGNORED_HOST_PREFIX = /^(?:www|open|listen|music|itunes|m)\./;

// Services whose last path segment is only unique per uploader.
const FULL_PATH_HOSTS = new Set(["soundcloud.com"]);

// Returns the part of a link that identifies the release, ignoring region,
// locale and slug differences.
export function getLinkIdentity(link: string): string {
	const url = new URL(link);
	const host = url.hostname.toLowerCase().replace(IGNORED_HOST_PREFIX, "");
	if (FULL_PATH_HOSTS.has(host)) {
		return `${host}${url.pathname.replace(/\/$/, "").toLowerCase()}`;
	}
	const queryId = url.searchParams.get("v") ?? url.searchParams.get("list");
	const segments = url.pathname.split("/").filter(Boolean);
	const lastSegment = segments.at(-1) ?? "";
	return `${host} ${queryId ?? lastSegment}`;
}

// Returns how a search result compares with what the case expects.
export function judgeResult(
	expected: ExpectedLink | undefined,
	result: SearchResult,
): AutofindVerdict {
	const foundUrl = "url" in result ? result.url : undefined;
	if (expected === undefined) {
		return foundUrl === undefined ? "not-found" : "found";
	}
	if (expected === null) {
		return foundUrl === undefined ? "pass" : "wrong-link";
	}
	if (foundUrl === undefined) {
		return "missed";
	}
	const isSameRelease = getLinkIdentity(foundUrl) === getLinkIdentity(expected);
	return isSameRelease ? "pass" : "wrong-link";
}
