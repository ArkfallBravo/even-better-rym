// ----------------------------------------------------------------------- //
//
// MODULE  : fetch.test.ts
//
// PURPOSE : Tests for the direct-then-background fetch helper
//
// CREATED : 10/28/2026
//
// ----------------------------------------------------------------------- //

import { afterEach, describe, expect, test, vi } from "vitest";

import { backgroundFetch } from "~/modules/background/fetch";
import { fetch } from "./fetch";
import { HttpError } from "./http-error";
import { sendBackgroundMessage } from "./messaging";

vi.mock("./messaging", () => ({ sendBackgroundMessage: vi.fn() }));

afterEach(() => {
	vi.unstubAllGlobals();
	vi.resetAllMocks();
});

describe("fetch", () => {
	test("passes successful response bodies through unchanged", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn(() => Promise.resolve(new Response("album"))),
		);
		vi.mocked(sendBackgroundMessage).mockResolvedValue(
			await backgroundFetch({
				id: "request-1",
				type: "fetch",
				data: { url: "https://example.com" },
			}),
		);

		await expect(fetch({ url: "https://example.com" })).resolves.toBe("album");
	});

	test("throws background HTTP failures instead of returning their bodies", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue(
				new Response("private response details", {
					status: 403,
					statusText: "Forbidden",
				}),
			),
		);
		vi.mocked(sendBackgroundMessage).mockResolvedValue(
			await backgroundFetch({
				id: "request-1",
				type: "fetch",
				data: { url: "https://example.com" },
			}),
		);

		await expect(fetch({ url: "https://example.com" })).rejects.toThrow(
			"HTTP 403: Forbidden",
		);
	});

	test.each([
		[503, "Service Unavailable"],
		[429, "Too Many Requests"],
	])("doesn't resend a request rate-limited with %i", async (status, statusText) => {
		const directFetch = vi
			.fn()
			.mockResolvedValue(new Response("", { status, statusText }));
		vi.stubGlobal("fetch", directFetch);

		await expect(fetch({ url: "https://example.com" })).rejects.toThrow(
			`HTTP ${status}: ${statusText}`,
		);
		expect(directFetch).toHaveBeenCalledTimes(1);
		expect(sendBackgroundMessage).not.toHaveBeenCalled();
	});

	test("retries other error responses from the background, which can succeed", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn(() =>
				Promise.resolve(
					new Response("", { status: 403, statusText: "Forbidden" }),
				),
			),
		);
		vi.mocked(sendBackgroundMessage).mockResolvedValue({
			id: "request-1",
			type: "fetch",
			data: { body: "album", status: 200, statusText: "OK" },
		});

		await expect(fetch({ url: "https://example.com" })).resolves.toBe("album");
		expect(sendBackgroundMessage).toHaveBeenCalledTimes(1);
	});

	test("passes on a direct rate limit's status and Retry-After", async () => {
		vi.stubGlobal(
			"fetch",
			vi
				.fn()
				.mockResolvedValue(
					new Response("", { status: 503, headers: { "Retry-After": "2" } }),
				),
		);

		const error = await fetch({ url: "https://example.com" }).catch(
			(caught: unknown) => caught,
		);
		expect(error).toBeInstanceOf(HttpError);
		expect(error).toMatchObject({ status: 503, retryAfter: "2" });
	});

	test("passes on a background error's status and Retry-After", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockRejectedValue(new TypeError("Load failed")),
		);
		vi.mocked(sendBackgroundMessage).mockResolvedValue({
			id: "request-1",
			type: "fetch",
			data: {
				body: "",
				status: 503,
				statusText: "Service Unavailable",
				retryAfter: "3",
				error: "HTTP 503: Service Unavailable",
			},
		});

		const error = await fetch({ url: "https://example.com" }).catch(
			(caught: unknown) => caught,
		);
		expect(error).toBeInstanceOf(HttpError);
		expect(error).toMatchObject({ status: 503, retryAfter: "3" });
	});

	test("reports a background request that got no answer as a plain error", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockRejectedValue(new TypeError("Load failed")),
		);
		vi.mocked(sendBackgroundMessage).mockResolvedValue({
			id: "request-1",
			type: "fetch",
			data: {
				body: "",
				status: 0,
				statusText: "Network error",
				error: "Load failed",
			},
		});

		const error = await fetch({ url: "https://example.com" }).catch(
			(caught: unknown) => caught,
		);
		expect(error).not.toBeInstanceOf(HttpError);
		expect(error).toMatchObject({ message: "Load failed" });
	});

	test.each([
		["spaced", { minIntervalMs: 1100 }],
		["timed", { timeoutMs: 20_000 }],
	])("sends a %s request only from the background", async (_name, options) => {
		const directFetch = vi
			.fn()
			.mockImplementation(() => Promise.resolve(new Response("direct")));
		vi.stubGlobal("fetch", directFetch);
		vi.mocked(sendBackgroundMessage).mockResolvedValue({
			id: "request-1",
			type: "fetch",
			data: { body: "album", status: 200, statusText: "OK" },
		});

		const data = { url: "https://example.com", ...options };
		await expect(fetch(data)).resolves.toBe("album");
		expect(directFetch).not.toHaveBeenCalled();
		expect(sendBackgroundMessage).toHaveBeenCalledExactlyOnceWith({
			type: "fetch",
			data,
		});
	});

	test("falls back to the background when the direct request can't be made", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockRejectedValue(new TypeError("Load failed")),
		);
		vi.mocked(sendBackgroundMessage).mockResolvedValue({
			id: "request-1",
			type: "fetch",
			data: { body: "album", status: 200, statusText: "OK" },
		});

		await expect(fetch({ url: "https://example.com" })).resolves.toBe("album");
		expect(sendBackgroundMessage).toHaveBeenCalledTimes(1);
	});
});
