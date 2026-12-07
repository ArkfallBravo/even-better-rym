// ----------------------------------------------------------------------- //
//
// MODULE  : discogs-check.test.ts
//
// PURPOSE : Tests for the debug page's Discogs release searches
//
// CREATED : 12/7/2026
//
// ----------------------------------------------------------------------- //

import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { createDiscogsSearch } from "~/shared/services/discogs/search";
import type { FetchRequest, FetchResponse } from "~/shared/utils/messaging";

import { type DiscogsFields, discogsChecks } from "./discogs-check";

vi.mock("~/shared/utils/messaging", () => ({
	sendBackgroundMessage: vi.fn(),
}));
vi.mock("~/shared/services/discogs", () => ({
	Discogs: { resolve: vi.fn() },
}));

const fields: DiscogsFields = {
	artist: "Sarah Davachi",
	title: "The Will of Tongues",
	catalogNumber: "LMXIIICD",
	label: "Late Music",
};
const release = {
	catno: "LMXIIICD",
	label: ["Late Music"],
	title: "Sarah Davachi - The Will Of Tongues",
	resource_url: "https://api.discogs.com/releases/38269599",
};
const releasePage = "https://www.discogs.com/release/38269599";

const request = vi.fn<(data: FetchRequest["data"]) => Promise<FetchResponse>>();
const search = createDiscogsSearch(request);

const respond = (status: number, body: unknown): FetchResponse => ({
	id: "request",
	type: "fetch",
	data: {
		status,
		statusText: status === 200 ? "OK" : "Unauthorized",
		body: JSON.stringify(body),
	},
});

// Returns the named check, failing the test if it doesn't exist.
const getCheck = (name: string) => {
	const check = discogsChecks.find((candidate) => candidate.name === name);
	if (!check) throw new Error(`No check named ${name}`);
	return check;
};

beforeEach(() => {
	vi.stubEnv("VITE_DISCOGS_KEY", "test-key");
	vi.stubEnv("VITE_DISCOGS_SECRET", "test-secret");
});

afterEach(() => {
	vi.unstubAllEnvs();
	request.mockReset();
});

test("the carousel check links the release its catalog number matches", async () => {
	request
		.mockResolvedValueOnce(respond(200, { results: [release] }))
		.mockResolvedValueOnce(respond(200, { images: [] }));

	const result = await getCheck("Release images (carousel)").run(
		search,
		fields,
	);

	expect(result).toEqual({ url: releasePage });
	expect(request.mock.calls[0]?.[0].url).toContain("catno=LMXIIICD");
});

test("the carousel check reports a release Discogs doesn't have as not found", async () => {
	request.mockResolvedValueOnce(respond(200, { results: [] }));

	const result = await getCheck("Release images (carousel)").run(
		search,
		fields,
	);

	expect(result).toEqual({ notFound: true });
});

test("the reference-link check links the matched release", async () => {
	request.mockResolvedValueOnce(respond(200, { results: [release] }));

	const result = await getCheck("Search on Discogs (reference link)").run(
		search,
		fields,
	);

	expect(result).toEqual({ url: releasePage });
});

test("a 401 from Discogs fails with the authentication error", async () => {
	request.mockResolvedValue(
		respond(401, { message: "You must authenticate to access this resource." }),
	);

	await expect(
		getCheck("Search on Discogs (reference link)").run(search, fields),
	).rejects.toThrow("Discogs authentication failed (HTTP 401)");
});

test("a build without Discogs credentials fails before calling Discogs", async () => {
	vi.stubEnv("VITE_DISCOGS_KEY", "");

	await expect(
		getCheck("Release images (carousel)").run(search, fields),
	).rejects.toThrow("Discogs application credentials are missing");
	expect(request).not.toHaveBeenCalled();
});
