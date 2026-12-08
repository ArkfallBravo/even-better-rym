// ----------------------------------------------------------------------- //
//
// MODULE  : saved-case-runs.test.ts
//
// PURPOSE : Tests for saved-case timing, error tallies and declined re-runs
//
// CREATED : 12/8/2026
//
// ----------------------------------------------------------------------- //

import { expect, test } from "vitest";

import { recordDeclinedRequest } from "~/shared/services/bandcamp/musicbrainz-declines";
import type { Searchable, Service } from "~/shared/services/types";
import { complete, failed, loading } from "~/shared/utils/one-shot";

import {
	findDeclinedKeys,
	formatTimingSuffix,
	getErrorKind,
	searchTimed,
	sumDeclinedRequests,
	TimedSearchError,
	tallyErrorKinds,
} from "./saved-case-runs";

const service = (search: Searchable["search"]): Service & Searchable =>
	({ id: "bandcamp", search }) as unknown as Service & Searchable;

test("names an error by the part before its detail", () => {
	expect(getErrorKind("HTTP 503: Service Unavailable")).toBe("HTTP 503");
	expect(getErrorKind("HTTP 503")).toBe("HTTP 503");
	expect(getErrorKind("Load failed")).toBe("Load failed");
	expect(getErrorKind(": odd")).toBe(": odd");
});

test("counts each error kind, most frequent first", () => {
	expect(
		tallyErrorKinds(["HTTP 503", "Load failed", "HTTP 503", "HTTP 503"]),
	).toEqual([
		["HTTP 503", 3],
		["Load failed", 1],
	]);
	expect(tallyErrorKinds([])).toEqual([]);
});

test("finds only the services that declined with a 503", () => {
	expect(
		findDeclinedKeys({
			bandcamp: failed(new Error("HTTP 503: Service Unavailable")),
			spotify: failed(new Error("HTTP 500")),
			qobuz: complete({ notFound: true }),
			tidal: loading,
		}),
	).toEqual(["bandcamp"]);
});

test("times a found link, a miss and an error", async () => {
	const found = await searchTimed(
		service(() => Promise.resolve("https://a.bandcamp.com/album/b")),
		{ artist: "A", title: "B" },
	);
	expect(found).toMatchObject({ url: "https://a.bandcamp.com/album/b" });
	expect(found.durationMs).toBeGreaterThanOrEqual(0);

	const missed = await searchTimed(
		service(() => Promise.resolve(undefined)),
		{ artist: "A", title: "B" },
	);
	expect(missed).toMatchObject({ notFound: true });

	const error = await searchTimed(
		service(() => Promise.reject(new Error("HTTP 503"))),
		{ artist: "A", title: "B" },
	).catch((caught: unknown) => caught);
	expect(error).toBeInstanceOf(TimedSearchError);
	expect((error as TimedSearchError).message).toBe("HTTP 503");
	expect((error as TimedSearchError).timing.durationMs).toBeGreaterThanOrEqual(
		0,
	);
});

test("counts only the requests MusicBrainz declined during that search", async () => {
	recordDeclinedRequest();
	const declined = await searchTimed(
		service(() => {
			recordDeclinedRequest();
			recordDeclinedRequest();
			return Promise.resolve(undefined);
		}),
		{ artist: "A", title: "B" },
	);
	expect(declined.declinedRequests).toBe(2);

	const error = await searchTimed(
		service(() => {
			recordDeclinedRequest();
			return Promise.reject(new Error("HTTP 503"));
		}),
		{ artist: "A", title: "B" },
	).catch((caught: unknown) => caught);
	expect((error as TimedSearchError).timing.declinedRequests).toBe(1);
});

test("leaves declines out of services that don't call MusicBrainz, even while Bandcamp's search runs", async () => {
	const spotify = {
		id: "spotify",
		search: () => {
			recordDeclinedRequest();
			return Promise.resolve(undefined);
		},
	} as unknown as Service & Searchable;
	const result = await searchTimed(spotify, { artist: "A", title: "B" });
	expect(result.declinedRequests).toBe(0);
});

test("shows the time, and declined requests when there were any, for timed results only", () => {
	expect(
		formatTimingSuffix(
			complete({ notFound: true, durationMs: 1234, declinedRequests: 0 }),
		),
	).toBe(" (1.23 s)");
	expect(
		formatTimingSuffix(
			failed(
				new TimedSearchError(new Error("x"), {
					durationMs: 50,
					declinedRequests: 2,
				}),
			),
		),
	).toBe(" (0.05 s, 2 declined)");
	expect(formatTimingSuffix(failed(new Error("x")))).toBe("");
	expect(formatTimingSuffix(loading)).toBe("");
});

test("adds up declined requests across results and timed errors", () => {
	expect(
		sumDeclinedRequests([
			complete({ notFound: true, durationMs: 1, declinedRequests: 2 }),
			failed(
				new TimedSearchError(new Error("HTTP 503"), {
					durationMs: 1,
					declinedRequests: 3,
				}),
			),
			failed(new Error("untimed")),
			loading,
		]),
	).toBe(5);
});
