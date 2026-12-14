// ----------------------------------------------------------------------- //
//
// MODULE  : search-cache.test.ts
//
// PURPOSE : Tests for spotting cached autofind results in storage
//
// CREATED : 11/29/2026
//
// ----------------------------------------------------------------------- //

import { describe, expect, test } from "vitest";

import { isSearchCacheKey } from "./search-cache";

describe("isSearchCacheKey", () => {
	test("matches a cached search result's key", () => {
		const key = JSON.stringify([
			"spotify-search",
			[{ artist: "A", title: "B" }],
		]);
		expect(isSearchCacheKey(key)).toBe(true);
	});

	test("matches a versioned search cache's key", () => {
		for (const name of [
			"applemusic-search-v2",
			"deezer-search-v3",
			"tidal-search-v2",
		]) {
			const key = JSON.stringify([name, [{ artist: "A", title: "B" }]]);
			expect(isSearchCacheKey(key)).toBe(true);
		}
	});

	test("matches the Bandcamp links MusicBrainz lookups store", () => {
		const key = JSON.stringify(["bandcamp-musicbrainz-v1", "title", ["diiv"]]);
		expect(isSearchCacheKey(key)).toBe(true);
	});

	test("matches the note that Bandcamp's search is blocked", () => {
		expect(isSearchCacheKey("bandcamp-search-blocked")).toBe(true);
	});

	test("ignores other cached results", () => {
		const key = JSON.stringify(["bandcamp-resolve-v6", ["https://a.com"]]);
		expect(isSearchCacheKey(key)).toBe(false);
	});

	test("ignores settings and keys that aren't JSON", () => {
		expect(isSearchCacheKey("extensiveLogging")).toBe(false);
		expect(isSearchCacheKey("[not json")).toBe(false);
	});
});
