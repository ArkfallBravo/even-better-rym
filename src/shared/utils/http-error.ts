// ----------------------------------------------------------------------- //
//
// MODULE  : http-error.ts
//
// PURPOSE : Errors for requests the server answered with an error status
//
// CREATED : 12/8/2026
//
// ----------------------------------------------------------------------- //

// A request the server answered with an error status, with its Retry-After header when it sent one.
export class HttpError extends Error {
	constructor(
		message: string,
		readonly status: number,
		readonly retryAfter?: string,
	) {
		super(message);
		this.name = "HttpError";
	}
}

// Formats an error response as "HTTP 503: Service Unavailable", or "HTTP 503" without a status text.
export const formatHttpError = (response: Response): string =>
	`HTTP ${response.status}${response.statusText ? `: ${response.statusText}` : ""}`;

// Returns how many milliseconds a Retry-After header asks to wait, in seconds or as a date, or undefined if it can't be read.
export const parseRetryAfterMs = (
	header: string | undefined,
	now: number,
): number | undefined => {
	const text = header?.trim() ?? "";
	if (text === "") {
		return undefined;
	}
	const seconds = Number(text);
	if (Number.isFinite(seconds)) {
		return Math.max(0, seconds * 1000);
	}
	const date = Date.parse(text);
	return Number.isFinite(date) ? Math.max(0, date - now) : undefined;
};
