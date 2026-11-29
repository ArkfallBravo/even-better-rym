// ----------------------------------------------------------------------- //
//
// MODULE  : results-page.test.ts
//
// PURPOSE : Tests for routing YouTube search page fetches by browser
//
// CREATED : 11/29/2026
//
// ----------------------------------------------------------------------- //

import { beforeEach, describe, expect, test, vi } from "vitest";

import { fetch } from "~/shared/utils/fetch";
import { sendBackgroundMessage } from "~/shared/utils/messaging";

import { fetchResultsPage } from "./results-page";

const extensionUrl = vi.hoisted(() => ({ value: "moz-extension://test/" }));

vi.mock("webextension-polyfill", () => ({
	default: { runtime: { getURL: () => extensionUrl.value } },
}));
vi.mock("~/shared/utils/fetch", () => ({ fetch: vi.fn() }));
vi.mock("~/shared/utils/messaging", () => ({ sendBackgroundMessage: vi.fn() }));

beforeEach(() => {
	vi.mocked(fetch).mockReset();
	vi.mocked(sendBackgroundMessage).mockReset();
});

describe("fetchResultsPage", () => {
	test("fetches the results page directly outside Safari", async () => {
		extensionUrl.value = "moz-extension://test/";
		vi.mocked(fetch).mockResolvedValue("<html>");
		await expect(fetchResultsPage("artist title")).resolves.toBe("<html>");
		expect(fetch).toHaveBeenCalledWith({
			url: "https://youtube.com/results",
			urlParameters: { search_query: "artist title" },
			credentials: "omit",
		});
		expect(sendBackgroundMessage).not.toHaveBeenCalled();
	});

	test("asks the background's hidden frame in Safari", async () => {
		extensionUrl.value = "safari-web-extension://test/";
		vi.mocked(sendBackgroundMessage).mockResolvedValue({
			id: "1",
			type: "youtubeResultsPage",
			data: { html: "<html>" },
		});
		await expect(fetchResultsPage("artist title")).resolves.toBe("<html>");
		expect(sendBackgroundMessage).toHaveBeenCalledWith({
			type: "youtubeResultsPage",
			data: { query: "artist title" },
		});
		expect(fetch).not.toHaveBeenCalled();
	});

	test("throws the frame's error in Safari", async () => {
		extensionUrl.value = "safari-web-extension://test/";
		vi.mocked(sendBackgroundMessage).mockResolvedValue({
			id: "1",
			type: "youtubeResultsPage",
			data: { error: "YouTube search frame did not respond" },
		});
		await expect(fetchResultsPage("q")).rejects.toThrow(
			"YouTube search frame did not respond",
		);
	});
});
