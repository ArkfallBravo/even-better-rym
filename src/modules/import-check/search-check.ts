// ----------------------------------------------------------------------- //
//
// MODULE  : search-check.ts
//
// PURPOSE : Runs one service's autofind search for the debug panels
//
// CREATED : 11/29/2026
//
// ----------------------------------------------------------------------- //

import type {
	Searchable,
	SearchFunction,
	Service,
} from "~/shared/services/types";

export type SearchResult = { url: string } | { notFound: true };
export type SearchMetadata = Parameters<SearchFunction>[0];

// Searches one service and wraps a miss as a not-found result.
export async function searchOne(
	service: Service & Searchable,
	metadata: SearchMetadata,
): Promise<SearchResult> {
	const url = await service.search(metadata);
	return url === undefined ? { notFound: true } : { url };
}
