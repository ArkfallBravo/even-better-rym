// ----------------------------------------------------------------------- //
//
// MODULE  : search-cache.ts
//
// PURPOSE : Clears cached autofind results so a debug run searches afresh
//
// CREATED : 11/29/2026
//
// ----------------------------------------------------------------------- //

// A search cache's name, like "spotify-search", "deezer-search-v3" or "bandcamp-musicbrainz-v1".
const SEARCH_CACHE_NAME_REGEX = /-(?:search|musicbrainz)(?:-v\d+)?$/;
// Set while Bandcamp's search is skipped for blocking an earlier one.
const BANDCAMP_BLOCKED_KEY = "bandcamp-search-blocked";

// Checks whether a storage key holds cached state from a service search.
export function isSearchCacheKey(key: string): boolean {
	if (key === BANDCAMP_BLOCKED_KEY) {
		return true;
	}
	if (!key.startsWith("[")) {
		return false;
	}
	try {
		const parsed = JSON.parse(key) as unknown;
		const name = Array.isArray(parsed) ? (parsed as unknown[])[0] : undefined;
		return typeof name === "string" && SEARCH_CACHE_NAME_REGEX.test(name);
	} catch {
		return false;
	}
}

// Removes all cached service search state from extension storage.
export async function clearSearchCache(): Promise<void> {
	const storage = await import("~/shared/utils/storage");
	const keys = Object.keys(await storage.getAll()).filter(isSearchCacheKey);
	await Promise.all(keys.map((key) => storage.remove(key)));
}
