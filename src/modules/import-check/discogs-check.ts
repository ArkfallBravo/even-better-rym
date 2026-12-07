// ----------------------------------------------------------------------- //
//
// MODULE  : discogs-check.ts
//
// PURPOSE : Runs the Discogs release searches for the debug page
//
// CREATED : 12/7/2026
//
// ----------------------------------------------------------------------- //

import type { ReleaseIssue } from "~/shared/release-data";
import { Discogs } from "~/shared/services/discogs";
import type { createDiscogsSearch } from "~/shared/services/discogs/search";

import type { SearchResult } from "./search-check";

export const DISCOGS_IMPORT_URL =
	"https://www.discogs.com/master/1537555-Various-Artists-The-World-Of-Monnom-Black?srsltid=AfmBOoqjtXH5Zo59uIDBc5UoNflH_FzUyXm4oE1Tgbv8H5-GbVh9yEcA";

export type DiscogsFields = {
	artist: string;
	title: string;
	catalogNumber: string;
	label: string;
};

type DiscogsSearch = ReturnType<typeof createDiscogsSearch>;

export type DiscogsCheck = {
	name: string;
	run: (search: DiscogsSearch, fields: DiscogsFields) => Promise<SearchResult>;
};

// Builds the release issue the carousel and reference button search with.
const toReleaseIssue = (fields: DiscogsFields): ReleaseIssue => ({
	...fields,
	country: "",
	format: "",
	year: undefined,
});

const toSearchResult = (url: string | undefined): SearchResult =>
	url === undefined ? { notFound: true } : { url };

// Imports the saved Discogs release the way the add-release page's Import does.
export const importDiscogsRelease = async (): Promise<SearchResult> => {
	await Discogs.resolve(DISCOGS_IMPORT_URL);
	return { url: DISCOGS_IMPORT_URL };
};

export const discogsChecks: readonly DiscogsCheck[] = [
	{
		name: "Release images (carousel)",
		run: async (search, fields) =>
			toSearchResult(
				(await search.findRelease(toReleaseIssue(fields)))?.sourceUrl,
			),
	},
	{
		name: "Search on Discogs (reference link)",
		run: async (search, fields) =>
			toSearchResult(
				await search.findDestination(
					{ artistName: fields.artist, albumTitle: fields.title },
					toReleaseIssue(fields),
				),
			),
	},
];
