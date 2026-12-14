// ----------------------------------------------------------------------- //
//
// MODULE  : settings.test.ts
//
// PURPOSE : Tests for the unrated track setting
//
// CREATED : 12/14/2026
//
// ----------------------------------------------------------------------- //

import { beforeEach, expect, test, vi } from "vitest";
import { setStoredSetting } from "~/shared/utils/stored-settings";
import { getUnratedTrackMode, setUnratedTrackMode } from "./settings";

const saved = vi.hoisted(() => new Map<string, unknown>());
vi.mock("~/shared/utils/stored-settings", () => ({
	getStoredSetting: vi.fn((key: string) => Promise.resolve(saved.get(key))),
	setStoredSetting: vi.fn((key: string, value: unknown) => {
		saved.set(key, value);
		return Promise.resolve();
	}),
}));

beforeEach(() => {
	saved.clear();
	vi.clearAllMocks();
});

test("counts unrated tracks as zero by default", async () => {
	expect(await getUnratedTrackMode()).toBe("zero");
});

test("falls back to counting unrated tracks as zero for unknown values", async () => {
	saved.set("track-rating-average.unrated-tracks", "skip");
	expect(await getUnratedTrackMode()).toBe("zero");
});

test("persists the unrated track mode", async () => {
	await setUnratedTrackMode("ignore");
	expect(setStoredSetting).toHaveBeenCalledExactlyOnceWith(
		"track-rating-average.unrated-tracks",
		"ignore",
	);
	expect(await getUnratedTrackMode()).toBe("ignore");
});
