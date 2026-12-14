// ----------------------------------------------------------------------- //
//
// MODULE  : fetch.ts
//
// PURPOSE : Cross-origin requests from content scripts and extension pages
//
// CREATED : 2/14/2021
//
// ----------------------------------------------------------------------- //

import { formatHttpError, HttpError } from "./http-error";
import type {
	FetchRequest,
	FetchResponse,
	ScriptRequest,
	ScriptResponse,
} from "./messaging";
import { sendBackgroundMessage } from "./messaging";

// Statuses that mean "too many requests", where resending at once only makes it worse.
const RATE_LIMIT_STATUSES = new Set([429, 503]);

// Checks whether a request needs the spacing or timeout only the background script applies.
const needsBackground = (data: FetchRequest["data"]): boolean =>
	data.minIntervalMs !== undefined || data.timeoutMs !== undefined;

// Runs a request from the background script, throwing when it fails.
const fetchFromBackground = async (
	data: FetchRequest["data"],
): Promise<string> => {
	const response = await sendBackgroundMessage<FetchRequest, FetchResponse>({
		type: "fetch",
		data,
	});
	const { error, status, retryAfter, body } = response.data;
	if (error) {
		// Status 0 means the request never got an answer.
		throw status > 0
			? new HttpError(error, status, retryAfter)
			: new Error(error);
	}
	return body;
};

export const fetch = async (data: FetchRequest["data"]): Promise<string> => {
	if (needsBackground(data)) {
		return fetchFromBackground(data);
	}

	// Try a direct fetch from the content script first. On iOS Safari, the
	// background page can't reach external APIs even with host permissions, so
	// we use direct CORS fetches when the API supports it (most do). Fall back
	// to the background path for APIs that don't allow cross-origin access or
	// answer the direct request with an error, except a rate limit.
	let rateLimitError: Error | undefined;
	try {
		const url = new URL(data.url);
		if (data.urlParameters) {
			for (const [key, value] of Object.entries(data.urlParameters)) {
				if (value != null) {
					url.searchParams.append(key, value);
				}
			}
		}
		const direct = await globalThis.fetch(url.toString(), {
			method: data.method,
			headers: data.headers,
			credentials: data.credentials,
			body: data.body,
		});
		if (direct.ok) return await direct.text();
		if (RATE_LIMIT_STATUSES.has(direct.status)) {
			rateLimitError = new HttpError(
				formatHttpError(direct),
				direct.status,
				direct.headers.get("retry-after") ?? undefined,
			);
		}
	} catch {
		// fall through to background fetch
	}
	if (rateLimitError) {
		throw rateLimitError;
	}

	return fetchFromBackground(data);
};

/**
 * Perform a `fetch` from the page's main world instead of the background
 * script. This is useful when you need the request to run with the page's
 * cookies, CSP, or any other context that the background fetch doesn't share.
 *
 * The helper injects a tiny script into the page which does the network call
 * and posts the result back via `window.postMessage`.
 */
export const fetchInPage = async (
	data: FetchRequest["data"],
	options: { cache?: RequestCache; timeoutMs?: number } = {},
): Promise<string> => {
	const requestId = crypto.randomUUID();
	const origin = globalThis.location.origin;

	return new Promise<string>((resolve, reject) => {
		const cleanup = () => {
			window.removeEventListener("message", listener);
			clearTimeout(timeout);
		};
		const listener = (
			event: MessageEvent<{
				type: string;
				id: string;
				body: string;
				error?: string;
			}>,
		) => {
			if (
				event.source === window &&
				event.origin === origin &&
				event.data?.type === "PAGE_FETCH_RESULT" &&
				event.data.id === requestId
			) {
				cleanup();
				if (event.data.error) reject(new Error(event.data.error));
				else resolve(event.data.body);
			}
		};

		window.addEventListener("message", listener);
		const timeout = setTimeout(() => {
			cleanup();
			reject(new Error("Page fetch timed out"));
		}, options.timeoutMs ?? 30_000);

		/**
		 * Serialize the request parameters so they survive injection;
		 * base64-encode the serialized object so that no characters can
		 * accidentally terminate the outer template string or introduce
		 * unbalanced parentheses when the script is injected into the page.
		 *
		 * Normal `btoa` throws when the string contains non-latin characters,
		 * which happens if the user’s preferences include emoji or accented
		 * letters.  Wrap it to handle arbitrary Unicode.
		 */
		const unicodeBase64 = (str: string) => {
			const bytes = new TextEncoder().encode(str);
			let binary = "";
			for (const byte of bytes) binary += String.fromCodePoint(byte);
			return btoa(binary);
		};
		const serialized = unicodeBase64(JSON.stringify({ ...data, ...options }));
		void sendBackgroundMessage<ScriptRequest, ScriptResponse>({
			type: "script",
			data: {
				// the injected script runs in the page's main world
				script: `;(async () => {
          const controller = new AbortController();
          let timeout;
          try {
            // decode using the reverse of unicodeBase64()
            const req = JSON.parse(decodeURIComponent(escape(atob("${serialized}"))));
            timeout = setTimeout(() => controller.abort(), req.timeoutMs ?? 30000);
            const u = new URL(req.url);
            if (req.urlParameters) {
              for (const [k,v] of Object.entries(req.urlParameters)) {
                if (v != null) u.searchParams.append(k, v);
              }
            }
            const res = await fetch(u.toString(), {
              method: req.method,
              body: req.body,
              headers: req.headers,
              credentials: req.credentials,
              cache: req.cache,
              signal: controller.signal,
            });
            if (!res.ok) throw new Error('HTTP ' + res.status + ': ' + res.statusText);
            const body = await res.text();
            window.postMessage({
              type: 'PAGE_FETCH_RESULT',
              id: ${JSON.stringify(requestId)},
              body,
            }, window.location.origin);
          } catch (e) {
            window.postMessage({
              type: 'PAGE_FETCH_RESULT',
              id: ${JSON.stringify(requestId)},
              body: '',
              error: e instanceof Error ? e.message : String(e),
            }, window.location.origin);
          } finally {
            clearTimeout(timeout);
          }
        })();`,
			},
		}).catch((error: unknown) => {
			cleanup();
			reject(error instanceof Error ? error : new Error(String(error)));
		});
	});
};
