// ----------------------------------------------------------------------- //
//
// MODULE  : search-status.tsx
//
// PURPOSE : Renders one debug-page search result as text and a link
//
// CREATED : 12/7/2026
//
// ----------------------------------------------------------------------- //

import type { ComponentChild } from "preact";

import { fold } from "~/shared/utils/one-shot";

import type { SearchResult } from "./search-check";

// Renders a search result as "…", FAIL with the error, NOT FOUND, or PASS with the found link.
export const renderSearchStatus = fold<Error, SearchResult, ComponentChild>(
	() => "…",
	() => "…",
	(error) => `FAIL — ${error.message}`,
	(result) =>
		"notFound" in result ? (
			"NOT FOUND"
		) : (
			<>
				PASS —{" "}
				<a href={result.url} target="_blank" rel="noreferrer">
					{result.url}
				</a>
			</>
		),
);
