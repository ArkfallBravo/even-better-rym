// ----------------------------------------------------------------------- //
//
// MODULE  : musicbrainz.test.ts
//
// PURPOSE : Tests for finding Bandcamp album links through MusicBrainz
//
// CREATED : 12/8/2026
//
// ----------------------------------------------------------------------- //

import { beforeEach, expect, test, vi } from "vitest";

import { fetch } from "~/shared/utils/fetch";
import type { MusicBrainzRelease } from "./musicbrainz";
import {
	findBandcampAlbumUrls,
	findMatchingReleases,
	getReleaseQuery,
	searchMusicBrainz,
} from "./musicbrainz";

vi.mock("~/shared/utils/fetch", () => ({ fetch: vi.fn() }));
vi.mock("~/shared/utils/sleep", () => ({
	sleep: vi.fn(() => Promise.resolve()),
}));
vi.mock("webextension-polyfill", () => ({
	default: { runtime: { getManifest: () => ({ version: "3.4.2" }) } },
}));

beforeEach(() => vi.mocked(fetch).mockReset());

const release = (
	id: string,
	title: string,
	artists: string[],
): MusicBrainzRelease => ({
	id,
	title,
	"artist-credit": artists.map((name) => ({ name, artist: { name } })),
});

test("quotes the title and artist, and leaves out Various Artists", () => {
	expect(getReleaseQuery("DIIV", "ZIRP!")).toBe(
		'release:"ZIRP!" AND artist:"DIIV"',
	);
	expect(getReleaseQuery("Various Artists", 'The "Best" Of')).toBe(
		'release:"The \\"Best\\" Of"',
	);
});

test("keeps only releases with the same title, not later volumes", () => {
	const releases = [
		release("2", "The World of Monnom Black II", ["Various Artists"]),
		release("1", "The World of Monnom Black", ["Various Artists"]),
	];
	expect(
		findMatchingReleases(releases, {
			artist: "Various Artists",
			title: "The World of Monnom Black",
		}).map(({ id }) => id),
	).toEqual(["1"]);
});

test("accepts a soundtrack title, after any exact title", () => {
	const releases = [
		release("ost", "The Dog and the Fountain (Original Soundtrack)", [
			"Avith Ortega",
		]),
		release("exact", "The Dog and the Fountain", ["Avith Ortega"]),
	];
	expect(
		findMatchingReleases(releases, {
			artist: "Avith Ortega",
			title: "The Dog and the Fountain",
		}).map(({ id }) => id),
	).toEqual(["exact", "ost"]);
});

test("accepts an EP's title without the EP label", () => {
	const releases = [release("1", "Pass Down", ["[KRTM]"])];
	expect(
		findMatchingReleases(releases, {
			artist: "[KRTM]",
			title: "Pass Down EP",
			releaseType: "ep",
		}),
	).toHaveLength(1);
});

test("rejects a same-title release by another artist", () => {
	const releases = [release("1", "Separate Ways", ["Journey"])];
	expect(
		findMatchingReleases(releases, {
			artist: "MJ Lenderman",
			title: "Separate Ways",
		}),
	).toEqual([]);
});

test("matches a collaboration credited as separate artists", () => {
	const releases = [
		release("1", "Sing More Songs Together...", ["King Dude", "Chelsea Wolfe"]),
	];
	expect(
		findMatchingReleases(releases, {
			artist: "King Dude & Chelsea Wolfe",
			title: "Sing More Songs Together...",
		}),
	).toHaveLength(1);
});

test("matches a band whose own name contains an ampersand", () => {
	const releases = [release("1", "Sigh No More", ["Mumford & Sons"])];
	expect(
		findMatchingReleases(releases, {
			artist: "Mumford & Sons",
			title: "Sigh No More",
		}),
	).toHaveLength(1);
});

test("matches the artist's alias and ignores accents and Ø", () => {
	const releases = [release("1", "音楽図鑑", ["坂本龍一"])];
	expect(
		findMatchingReleases(releases, {
			artist: "Ryuichi Sakamoto",
			artistAlias: "坂本龍一",
			title: "音楽図鑑",
		}),
	).toHaveLength(1);
	expect(
		findMatchingReleases([release("2", "Balls", ["No Man"])], {
			artist: "NØ MAN",
			title: "Balls",
		}),
	).toHaveLength(1);
});

test("keeps only Bandcamp album links, not tracks or other sites", () => {
	expect(
		findBandcampAlbumUrls({
			relations: [
				{ url: { resource: "https://www.discogs.com/release/1" } },
				{ url: { resource: "https://someone.bandcamp.com/track/a-cover" } },
				{ url: { resource: "https://diiv.bandcamp.com/album/zirp" } },
			],
		}),
	).toEqual(["https://diiv.bandcamp.com/album/zirp"]);
	expect(
		findBandcampAlbumUrls({
			relations: [
				{ url: { resource: "https://someone.bandcamp.com/track/a-cover" } },
			],
		}),
	).toEqual([]);
});

const kingDudeLinks = JSON.stringify({
	relations: [
		{
			url: {
				resource:
					"https://notjustreligiousmusic.bandcamp.com/album/njrm-002-king-dude-chelsea-wolfe-sing-more-songs-together",
			},
		},
		{
			url: {
				resource:
					"https://kingdude.bandcamp.com/album/king-dude-chelsea-wolfe-sing-more-songs-together",
			},
		},
	],
});

const kingDudeSearch = JSON.stringify({
	releases: [
		release("1", "Sing More Songs Together...", ["King Dude", "Chelsea Wolfe"]),
	],
});

test("skips a Bandcamp page that no longer exists", async () => {
	vi.mocked(fetch)
		.mockResolvedValueOnce(kingDudeSearch)
		.mockResolvedValueOnce(kingDudeLinks)
		.mockRejectedValueOnce(new Error("HTTP 404"))
		.mockResolvedValueOnce("<html>album page</html>");
	await expect(
		searchMusicBrainz({
			artist: "King Dude & Chelsea Wolfe",
			title: "Sing More Songs Together...",
		}),
	).resolves.toBe(
		"https://kingdude.bandcamp.com/album/king-dude-chelsea-wolfe-sing-more-songs-together",
	);
});

test("keeps a Bandcamp link when checking its page fails for another reason", async () => {
	vi.mocked(fetch)
		.mockResolvedValueOnce(kingDudeSearch)
		.mockResolvedValueOnce(kingDudeLinks)
		.mockRejectedValueOnce(new Error("Load failed"));
	await expect(
		searchMusicBrainz({
			artist: "King Dude & Chelsea Wolfe",
			title: "Sing More Songs Together...",
		}),
	).resolves.toBe(
		"https://notjustreligiousmusic.bandcamp.com/album/njrm-002-king-dude-chelsea-wolfe-sing-more-songs-together",
	);
});

test("looks up the matching release's links with an identifying User-Agent", async () => {
	vi.mocked(fetch)
		.mockResolvedValueOnce(
			JSON.stringify({ releases: [release("abc", "ZIRP!", ["DIIV"])] }),
		)
		.mockResolvedValueOnce(
			JSON.stringify({
				relations: [
					{ url: { resource: "https://diiv.bandcamp.com/album/zirp" } },
				],
			}),
		)
		.mockResolvedValueOnce("<html>album page</html>");
	await expect(
		searchMusicBrainz({ artist: "DIIV", title: "ZIRP!" }),
	).resolves.toBe("https://diiv.bandcamp.com/album/zirp");
	expect(vi.mocked(fetch).mock.calls[1][0]).toMatchObject({
		url: "https://musicbrainz.org/ws/2/release/abc",
		urlParameters: { inc: "url-rels", fmt: "json" },
		headers: {
			"User-Agent":
				"EvenBetterRYM/3.4.2 ( https://github.com/ArkfallBravo/even-better-rym/issues )",
		},
	});
});

test("skips the link lookup when no release matches", async () => {
	vi.mocked(fetch).mockResolvedValueOnce(
		JSON.stringify({ releases: [release("abc", "Other", ["DIIV"])] }),
	);
	await expect(
		searchMusicBrainz({ artist: "DIIV", title: "ZIRP!" }),
	).resolves.toBeUndefined();
	expect(fetch).toHaveBeenCalledTimes(1);
});

test("retries when MusicBrainz declines a request", async () => {
	vi.mocked(fetch)
		.mockRejectedValueOnce(new Error("HTTP 503: Service Unavailable"))
		.mockResolvedValueOnce(JSON.stringify({ releases: [] }));
	await expect(
		searchMusicBrainz({ artist: "DIIV", title: "ZIRP!" }),
	).resolves.toBeUndefined();
	expect(fetch).toHaveBeenCalledTimes(2);
});

test("gives up after MusicBrainz declines three times", async () => {
	vi.mocked(fetch)
		.mockRejectedValueOnce(new Error("HTTP 503"))
		.mockRejectedValueOnce(new Error("HTTP 503"))
		.mockRejectedValueOnce(new Error("HTTP 503"));
	await expect(
		searchMusicBrainz({ artist: "DIIV", title: "ZIRP!" }),
	).rejects.toThrow("HTTP 503");
	expect(fetch).toHaveBeenCalledTimes(3);
});

test("doesn't retry other errors", async () => {
	vi.mocked(fetch).mockRejectedValueOnce(new Error("HTTP 400"));
	await expect(
		searchMusicBrainz({ artist: "DIIV", title: "ZIRP!" }),
	).rejects.toThrow("HTTP 400");
	expect(fetch).toHaveBeenCalledTimes(1);
});
