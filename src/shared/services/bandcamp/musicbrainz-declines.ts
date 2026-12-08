// ----------------------------------------------------------------------- //
//
// MODULE  : musicbrainz-declines.ts
//
// PURPOSE : Running count of requests MusicBrainz declined, for the debug panel
//
// CREATED : 12/8/2026
//
// ----------------------------------------------------------------------- //

let declinedRequestCount = 0;

// Counts one request MusicBrainz declined with a 503.
export const recordDeclinedRequest = (): void => {
	declinedRequestCount++;
};

// Returns how many requests MusicBrainz has declined since the extension loaded.
export const getDeclinedRequestCount = (): number => declinedRequestCount;
