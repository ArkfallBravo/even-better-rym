// ----------------------------------------------------------------------- //
//
// MODULE  : http-error.ts
//
// PURPOSE : The error text for a request the server answered with an error
//
// CREATED : 12/8/2026
//
// ----------------------------------------------------------------------- //

// Formats an error response as "HTTP 503: Service Unavailable", or "HTTP 503" without a status text.
export const formatHttpError = (response: Response): string =>
	`HTTP ${response.status}${response.statusText ? `: ${response.statusText}` : ""}`;
