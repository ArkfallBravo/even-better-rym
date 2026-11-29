// ----------------------------------------------------------------------- //
//
// MODULE  : autofind-verdict.test.ts
//
// PURPOSE : Tests for judging autofind results against saved cases
//
// CREATED : 11/29/2026
//
// ----------------------------------------------------------------------- //

import { describe, expect, test } from "vitest";

import { getLinkIdentity, judgeResult } from "./autofind-verdict";

const found = (url: string) => ({ url });
const notFound = { notFound: true } as const;

describe("getLinkIdentity", () => {
	test("ignores Apple Music's region", () => {
		expect(
			getLinkIdentity("https://music.apple.com/ca/album/name/1445493902"),
		).toBe(getLinkIdentity("https://music.apple.com/us/album/name/1445493902"));
	});

	test("treats iTunes and Apple Music links to one album as the same", () => {
		expect(
			getLinkIdentity("https://itunes.apple.com/us/album/name/1445493902?uo=4"),
		).toBe(getLinkIdentity("https://music.apple.com/ca/album/name/1445493902"));
	});

	test("ignores Qobuz's host, locale and slug", () => {
		expect(getLinkIdentity("https://open.qobuz.com/album/wz5fvooarvnaa")).toBe(
			getLinkIdentity(
				"https://www.qobuz.com/us-en/album/some-slug/wz5fvooarvnaa",
			),
		);
	});

	test("ignores Tidal's listen host and browse path", () => {
		expect(getLinkIdentity("https://tidal.com/browse/album/123")).toBe(
			getLinkIdentity("https://listen.tidal.com/album/123"),
		);
	});

	test("keeps the Bandcamp artist subdomain", () => {
		expect(getLinkIdentity("https://one.bandcamp.com/album/same")).not.toBe(
			getLinkIdentity("https://two.bandcamp.com/album/same"),
		);
	});

	test("keeps the SoundCloud uploader", () => {
		expect(getLinkIdentity("https://soundcloud.com/one/sets/same")).not.toBe(
			getLinkIdentity("https://soundcloud.com/two/sets/same"),
		);
	});

	test("uses YouTube's video id, not the watch path", () => {
		expect(getLinkIdentity("https://www.youtube.com/watch?v=abc")).not.toBe(
			getLinkIdentity("https://www.youtube.com/watch?v=xyz"),
		);
		expect(getLinkIdentity("https://youtube.com/watch?v=abc")).toBe(
			getLinkIdentity("https://www.youtube.com/watch?v=abc"),
		);
	});
});

describe("judgeResult", () => {
	test("reports unchecked services without a pass or fail", () => {
		expect(judgeResult(undefined, found("https://a.com/x"))).toBe("found");
		expect(judgeResult(undefined, notFound)).toBe("not-found");
	});

	test("passes a miss when the release isn't on the service", () => {
		expect(judgeResult(null, notFound)).toBe("pass");
	});

	test("flags any link when the release isn't on the service", () => {
		expect(judgeResult(null, found("https://a.com/x"))).toBe("wrong-link");
	});

	test("flags a miss when a link was expected", () => {
		expect(judgeResult("https://a.com/x", notFound)).toBe("missed");
	});

	test("passes the same release and flags a different one", () => {
		const expected = "https://open.spotify.com/album/5Y7uhVhOPytsv5WxwzzUah";
		expect(judgeResult(expected, found(expected))).toBe("pass");
		expect(
			judgeResult(expected, found("https://open.spotify.com/album/other")),
		).toBe("wrong-link");
	});
});
