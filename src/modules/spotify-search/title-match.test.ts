// ----------------------------------------------------------------------- //
//
// MODULE  : title-match.test.ts
//
// PURPOSE : Tests for the Spotify title-matching rules
//
// CREATED : 11/10/2026
//
// ----------------------------------------------------------------------- //

import { describe, expect, test } from "vitest";

import { normalizeSearchText } from "~/shared/services/search-matching";

import { matchTitle } from "./title-match";

describe("normalizeSearchText", () => {
	test("folds case, repeated whitespace and compatibility characters", () => {
		expect(normalizeSearchText("  Ｄｅａｔｈ   RAVE ")).toBe("death rave");
	});
});

describe("matchTitle", () => {
	test("matches the same title exactly, ignoring case and spacing", () => {
		expect(matchTitle("Death  Rave", { title: "death rave" })).toBe("exact");
	});

	test("matches reissues as editions", () => {
		expect(matchTitle("Death Rave (Reissue)", { title: "Death Rave" })).toBe(
			"edition",
		);
	});

	test("matches remastered and deluxe editions as editions", () => {
		expect(
			matchTitle("Death Rave (2020 Remaster)", { title: "Death Rave" }),
		).toBe("edition");
		expect(
			matchTitle("Death Rave - Deluxe Edition", { title: "Death Rave" }),
		).toBe("edition");
	});

	test("rejects titles that only start with the searched title", () => {
		expect(
			matchTitle("Death Rave II", { title: "Death Rave" }),
		).toBeUndefined();
	});

	test("accepts a video suffix only for music videos", () => {
		const title = "Death Rave (Official Music Video)";
		expect(matchTitle(title, { title: "Death Rave" })).toBeUndefined();
		expect(
			matchTitle(title, { title: "Death Rave", releaseType: "music video" }),
		).toBe("edition");
	});

	test("matches an EP with or without its EP label only for EPs", () => {
		expect(
			matchTitle("Death Rave - EP", { title: "Death Rave", releaseType: "ep" }),
		).toBe("edition");
		expect(matchTitle("Death Rave - EP", { title: "Death Rave" })).toBe(
			undefined,
		);
	});

	test("matches expanded editions as editions", () => {
		expect(
			matchTitle("Death Rave (Expanded Edition)", { title: "Death Rave" }),
		).toBe("edition");
	});

	test("ignores trailing punctuation and volume spellings", () => {
		expect(matchTitle("Death Rave!", { title: "Death Rave" })).toBe("exact");
		expect(
			matchTitle("Death Rave, Vol. 2", { title: "Death Rave Volume 2" }),
		).toBe("exact");
	});

	test("matches a title without RYM's translation as an alternate", () => {
		expect(
			matchTitle("土着 (Dotyaku)", { title: "土着:Dotyaku (Native)" }),
		).toBe("alternate");
	});

	test("doesn't treat an edition label as a translation", () => {
		expect(
			matchTitle("土着 (Dotyaku)", { title: "土着:Dotyaku (Live)" }),
		).toBeUndefined();
	});
});
