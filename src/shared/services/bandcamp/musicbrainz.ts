// ----------------------------------------------------------------------- //
//
// MODULE  : musicbrainz.ts
//
// PURPOSE : Bandcamp album links found through MusicBrainz releases
//
// CREATED : 12/8/2026
//
// ----------------------------------------------------------------------- //

import { fetch } from "~/shared/utils/fetch";
import { createSerialQueue } from "~/shared/utils/serial-queue";
import { sleep } from "~/shared/utils/sleep";

import {
	getSearchArtists,
	isEpTitle,
	isExpandedTitle,
	isSoundtrackTitle,
	normalizeSearchArtist,
	normalizeSearchText,
	normalizeSearchTitle,
} from "../search-matching";
import type { SearchFunction } from "../types";

const API_ROOT = "https://musicbrainz.org/ws/2";
const CONTACT_URL = "https://github.com/ArkfallBravo/even-better-rym/issues";
// MusicBrainz declines (HTTP 503) clients averaging over one request a second.
const REQUEST_INTERVAL_MS = 1100;
const RETRY_DELAY_MS = 3000;
const MAX_ATTEMPTS = 3;
const SEARCH_LIMIT = 25;
const MAX_RELEASE_LOOKUPS = 5;
const BANDCAMP_ALBUM_REGEX = /^https?:\/\/[^/]+\.bandcamp\.com\/album\/[^/?#]+/;

export type MusicBrainzRelease = {
	id: string;
	title: string;
	"artist-credit"?: { name: string; artist?: { name: string } }[];
};

type ReleaseSearchResponse = { releases?: MusicBrainzRelease[] };
type ReleaseLookupResponse = { relations?: { url?: { resource: string } }[] };

const queue = createSerialQueue();
let lastRequestAt = 0;

// Quotes text as a Lucene phrase, escaping the characters a phrase can't hold.
const quotePhrase = (text: string): string =>
	`"${text.replace(/["\\]/g, "\\$&")}"`;

const isVariousArtists = (artist: string): boolean =>
	normalizeSearchText(artist) === "various artists";

// Builds the release search query for an artist and title.
export const getReleaseQuery = (artist: string, title: string): string =>
	isVariousArtists(artist)
		? `release:${quotePhrase(title)}`
		: `release:${quotePhrase(title)} AND artist:${quotePhrase(artist)}`;

// Lists the normalized names a release credits, both as credited and as the artist's own name.
const getCreditedNames = (release: MusicBrainzRelease): Set<string> =>
	new Set(
		(release["artist-credit"] ?? []).flatMap((credit) =>
			[credit.name, credit.artist?.name ?? ""]
				.filter(Boolean)
				.map(normalizeSearchArtist),
		),
	);

// Checks whether a release credits the RYM artist or its alias, as one name or as each " & " part.
const hasMatchingArtists = (
	release: MusicBrainzRelease,
	artist: string,
	artistAlias?: string,
): boolean => {
	const credited = getCreditedNames(release);
	return getSearchArtists(artist, artistAlias).some(
		(name) =>
			credited.has(normalizeSearchArtist(name)) ||
			normalizeSearchText(name)
				.split(" & ")
				.map(normalizeSearchArtist)
				.every((part) => credited.has(part)),
	);
};

// Returns the releases by the RYM artist with the same title, then its EP, expanded and soundtrack forms.
export const findMatchingReleases = (
	releases: MusicBrainzRelease[],
	metadata: Parameters<SearchFunction>[0],
): MusicBrainzRelease[] => {
	const { title, releaseType } = metadata;
	const normalizedTitle = normalizeSearchTitle(title);
	const artist = isVariousArtists(metadata.artist)
		? "Various Artists"
		: metadata.artist;
	const byArtist = releases.filter((release) =>
		hasMatchingArtists(release, artist, metadata.artistAlias),
	);
	const titleMatchers = [
		(candidate: string) => normalizeSearchTitle(candidate) === normalizedTitle,
		(candidate: string) => isEpTitle(candidate, title, releaseType),
		(candidate: string) => isExpandedTitle(candidate, title),
		(candidate: string) => isSoundtrackTitle(candidate, title),
	];
	const matches = titleMatchers.flatMap((matches) =>
		byArtist.filter((release) => matches(release.title)),
	);
	return [...new Set(matches)];
};

// Returns the Bandcamp album pages among a release's links.
export const findBandcampAlbumUrls = (
	lookup: ReleaseLookupResponse,
): string[] =>
	(lookup.relations ?? [])
		.map((relation) => relation.url?.resource ?? "")
		.filter((url) => BANDCAMP_ALBUM_REGEX.test(url));

// Checks that a Bandcamp page still exists; MusicBrainz keeps some links after Bandcamp removes the page.
const isLiveBandcampPage = async (url: string): Promise<boolean> => {
	try {
		await fetch({ url, method: "GET" });
		return true;
	} catch (error) {
		// Only a 404 proves the page is gone; any other failure keeps the link.
		return !(error instanceof Error && error.message.startsWith("HTTP 404"));
	}
};

// Imported on first use, since loading the polyfill outside an extension throws.
const getUserAgent = async (): Promise<string> => {
	const { default: browser } = await import("webextension-polyfill");
	return `EvenBetterRYM/${browser.runtime.getManifest().version} ( ${CONTACT_URL} )`;
};

// Waits until a request now would keep to MusicBrainz's rate, then claims that slot.
const waitForRequestSlot = async (): Promise<void> => {
	await sleep(Math.max(0, lastRequestAt + REQUEST_INTERVAL_MS - Date.now()));
	lastRequestAt = Date.now();
};

const isDeclined = (error: unknown): boolean =>
	error instanceof Error && error.message.startsWith("HTTP 503");

// Fetches one MusicBrainz response, one request at a time, retrying when it declines.
const getJson = <T>(path: string, parameters: Record<string, string>) =>
	queue(async () => {
		for (let attempt = 1; ; attempt++) {
			await waitForRequestSlot();
			try {
				const response = await fetch({
					url: `${API_ROOT}${path}`,
					method: "GET",
					urlParameters: { ...parameters, fmt: "json" },
					headers: { "User-Agent": await getUserAgent() },
				});
				return JSON.parse(response) as T;
			} catch (error) {
				if (!isDeclined(error) || attempt >= MAX_ATTEMPTS) throw error;
				await sleep(RETRY_DELAY_MS);
			}
		}
	});

// Returns the first of a release's Bandcamp album pages that still exists.
const findLiveBandcampAlbumUrl = async (
	lookup: ReleaseLookupResponse,
): Promise<string | undefined> => {
	for (const url of findBandcampAlbumUrls(lookup)) {
		if (await isLiveBandcampPage(url)) return url;
	}
	return undefined;
};

// Finds a release's Bandcamp album page through the links MusicBrainz lists for it.
export const searchMusicBrainz: SearchFunction = async (metadata) => {
	const results = await getJson<ReleaseSearchResponse>("/release", {
		query: getReleaseQuery(metadata.artist, metadata.title),
		limit: String(SEARCH_LIMIT),
	});
	const releases = findMatchingReleases(results.releases ?? [], metadata);
	for (const release of releases.slice(0, MAX_RELEASE_LOOKUPS)) {
		const lookup = await getJson<ReleaseLookupResponse>(
			`/release/${release.id}`,
			{ inc: "url-rels" },
		);
		const url = await findLiveBandcampAlbumUrl(lookup);
		if (url) return url;
	}
	return undefined;
};
