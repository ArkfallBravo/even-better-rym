import { beforeEach, expect, test, vi } from "vitest";

import {
	getAllModulesEnabled,
	getModuleEnabled,
	runModule,
	setModuleEnabled,
} from "./page-settings";
import { featureGroups } from "./pages";

const toggles = vi.hoisted(() => new Map<string, boolean>());
const stored = vi.hoisted(() => new Map<string, unknown>());

vi.mock("./utils/messaging", () => ({
	sendBackgroundMessage: vi.fn(
		(message: { type: string; data?: { key: string; value: boolean } }) => {
			if (message.type === "settingsSet" && message.data) {
				toggles.set(message.data.key, message.data.value);
			}
			return Promise.resolve({ data: Object.fromEntries(toggles) });
		},
	),
}));
vi.mock("./utils/stored-settings", () => ({
	getStoredSetting: vi.fn((key: string) => Promise.resolve(stored.get(key))),
}));

beforeEach(() => {
	toggles.clear();
	stored.clear();
});

test("preserves saved release switches when reorganizing popup groups", async () => {
	const groups = featureGroups.filter(([label]) =>
		["Release Page", "Release Submission Tools"].includes(label),
	);
	const keys = groups
		.flatMap(([, features]) => [...features])
		.filter((key) => key !== "albumIdCopy");
	for (const [index, key] of keys.entries()) {
		toggles.set(key, index % 2 === 0);
	}
	const original = new Map(toggles);
	const enabled = await getAllModulesEnabled();
	expect(enabled.albumIdCopy).toBe(true);
	expect(toggles.has("albumIdCopy")).toBe(false);
	for (const [index, key] of keys.entries()) {
		expect(enabled[key]).toBe(index % 2 === 0);
		expect(await getModuleEnabled(key)).toBe(index % 2 === 0);
	}
	expect(toggles).toEqual(original);
	expect(
		groups.find(([label]) => label === "Release Submission Tools")?.[1],
	).toEqual([
		"imageCropper",
		"coverArt",
		"releaseSubmission",
		"streamLinkSubmission",
	]);
	expect(groups.find(([label]) => label === "Release Page")?.[1]).toContain(
		"userReception",
	);
	expect(groups.find(([label]) => label === "Release Page")?.[1]).toContain(
		"releaseTheme",
	);
});

test("enables profile edits and follow status by default", async () => {
	expect(await getModuleEnabled("followStatus")).toBe(true);
	expect(await getModuleEnabled("userPage")).toBe(true);
	expect((await getAllModulesEnabled()).followStatus).toBe(true);
});

test("enables follow status independently of the old user-page module", async () => {
	toggles.set("userPage", false);
	const enabled = await getAllModulesEnabled();
	expect(enabled.followStatus).toBe(true);
	expect(enabled.userPage).toBe(false);
	expect(await getModuleEnabled("followStatus")).toBe(true);
});

test("ignores obsolete internal switches without migrating or writing settings", async () => {
	stored.set("brym.userPageSettings", {
		followStatus: false,
		editBoxes: false,
	});
	expect(await getModuleEnabled("followStatus")).toBe(true);
	expect(await getModuleEnabled("userPage")).toBe(true);
	const enabled = await getAllModulesEnabled();
	expect(enabled.followStatus).toBe(true);
	expect(enabled.userPage).toBe(true);
	expect(toggles.size).toBe(0);
});

test("honors explicitly saved standalone switches", async () => {
	toggles.set("followStatus", true);
	toggles.set("userPage", false);
	stored.set("brym.userPageSettings", { followStatus: false, editBoxes: true });
	const original = new Map(toggles);
	const enabled = await getAllModulesEnabled();
	expect(enabled.followStatus).toBe(true);
	expect(enabled.userPage).toBe(false);
	expect(toggles).toEqual(original);
});

test("disables Hide Ratings by default but preserves a saved switch", async () => {
	expect(await getModuleEnabled("hideRatings")).toBe(false);

	toggles.set("hideRatings", true);
	expect(await getModuleEnabled("hideRatings")).toBe(true);
	expect((await getAllModulesEnabled()).hideRatings).toBe(true);
});

test("track rating averages are opt-in and honor the saved switch", async () => {
	const callback = vi.fn();
	expect(await getModuleEnabled("trackRatingAverage")).toBe(false);
	expect((await getAllModulesEnabled()).trackRatingAverage).toBe(false);
	await runModule("trackRatingAverage", callback);
	expect(callback).not.toHaveBeenCalled();
	await setModuleEnabled("trackRatingAverage", true);
	expect(await getModuleEnabled("trackRatingAverage")).toBe(true);
	expect((await getAllModulesEnabled()).trackRatingAverage).toBe(true);
	await runModule("trackRatingAverage", callback);
	expect(callback).toHaveBeenCalledOnce();
	await setModuleEnabled("trackRatingAverage", false);
	expect(await getModuleEnabled("trackRatingAverage")).toBe(false);
});

test("can toggle follow status independently of profile editing", async () => {
	toggles.set("userPage", false);
	await setModuleEnabled("followStatus", true);
	expect(await getModuleEnabled("followStatus")).toBe(true);
	expect(await getModuleEnabled("userPage")).toBe(false);
	await setModuleEnabled("userPage", true);
	await setModuleEnabled("followStatus", false);
	expect(await getModuleEnabled("userPage")).toBe(true);
	expect(await getModuleEnabled("followStatus")).toBe(false);
});

test("the standalone switch gates the module callback", async () => {
	const callback = vi.fn();
	await setModuleEnabled("followStatus", false);
	await runModule("followStatus", callback);
	expect(callback).not.toHaveBeenCalled();
	await setModuleEnabled("followStatus", true);
	await runModule("followStatus", callback);
	expect(callback).toHaveBeenCalledOnce();
});

test("retains other module settings and defaults", async () => {
	toggles.set("searchFocus", false);
	const enabled = await getAllModulesEnabled();
	expect(enabled.searchFocus).toBe(false);
	expect(enabled.hideReviews).toBe(false);
	expect(enabled.hideRatings).toBe(false);
	expect(await getModuleEnabled("hideCommentBoxes")).toBe(false);
	expect(await getModuleEnabled("releaseTheme")).toBe(false);
	expect((await getAllModulesEnabled()).releaseTheme).toBe(false);
	expect(await getModuleEnabled("trackTags")).toBe(false);
	expect(enabled.discographyOrder).toBe(false);
});

test("derives section ordering enablement from the order, ignoring the old switch", async () => {
	toggles.set("discographyOrder", true);
	expect(await getModuleEnabled("discographyOrder")).toBe(false);
	expect((await getAllModulesEnabled()).discographyOrder).toBe(false);
	toggles.set("discographyOrder", false);
	stored.set("discography-order.types", [
		"x",
		"s",
		"l",
		"m",
		"e",
		"i",
		"o",
		"j",
		"a",
		"c",
		"v",
		"b",
		"d",
	]);
	expect(await getModuleEnabled("discographyOrder")).toBe(true);
	expect((await getAllModulesEnabled()).discographyOrder).toBe(true);
	stored.delete("discography-order.types");
	expect(await getModuleEnabled("discographyOrder")).toBe(false);
});
