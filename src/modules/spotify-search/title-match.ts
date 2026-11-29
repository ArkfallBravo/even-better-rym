// ----------------------------------------------------------------------- //
//
// MODULE  : title-match.ts
//
// PURPOSE : Rules for whether a Spotify result's title matches a search
//
// CREATED : 11/10/2026
//
// ----------------------------------------------------------------------- //

import {
	getSearchTitleSuffix,
	isEditionTitle,
	isEpTitle,
	isExpandedTitle,
	isReissueTitle,
	normalizeSearchTitle,
} from "~/shared/services/search-matching";

import type { SearchInput } from "./messages";

const VIDEO_SUFFIX =
	/^(?:\s*(?:[([]|-\s+)\s*(?:official\s+)?(?:music\s+)?video[)\]]?)$/;

type TitleMatch = "exact" | "edition";
type TitleQuery = Pick<SearchInput, "title"> & {
	releaseType?: SearchInput["releaseType"] | null;
};

// Returns how spotifyTitle matches the searched title, or undefined if it doesn't.
export function matchTitle(
	spotifyTitle: string,
	query: TitleQuery,
): TitleMatch | undefined {
	const candidate = normalizeSearchTitle(spotifyTitle);
	const searched = normalizeSearchTitle(query.title);
	if (candidate === searched) {
		return "exact";
	}
	if (isEpTitle(candidate, searched, query.releaseType)) {
		return "edition";
	}
	if (!candidate.startsWith(searched)) {
		return undefined;
	}
	const suffix = getSearchTitleSuffix(candidate, searched);
	const isVideoSuffix =
		query.releaseType === "music video" && VIDEO_SUFFIX.test(suffix);
	const isEdition =
		isEditionTitle(candidate, searched) ||
		isExpandedTitle(candidate, searched) ||
		isReissueTitle(candidate, searched) ||
		isVideoSuffix;
	return isEdition ? "edition" : undefined;
}
