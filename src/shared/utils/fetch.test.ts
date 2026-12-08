import { afterEach, describe, expect, test, vi } from "vitest";

import { backgroundFetch } from "~/modules/background/fetch";
import { fetch } from "./fetch";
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
