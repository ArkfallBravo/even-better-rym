// ----------------------------------------------------------------------- //
//
// MODULE  : search-cache.ts
//
// PURPOSE : Clears cached autofind results so a debug run searches afresh
//
// CREATED : 11/29/2026
//
// ----------------------------------------------------------------------- //

// A search cache's name, like "spotify-search" or a versioned "deezer-search-v3".
const SEARCH_CACHE_NAME_REGEX = /-search(?:-v\d+)?$/;

// Checks whether a storage key holds a cached service search result.
export function isSearchCacheKey(key: string): boolean {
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

// Removes every cached service search result from extension storage.
export async function clearSearchCache(): Promise<void> {
	const storage = await import("~/shared/utils/storage");
	const keys = Object.keys(await storage.getAll()).filter(isSearchCacheKey);
	await Promise.all(keys.map((key) => storage.remove(key)));
}
