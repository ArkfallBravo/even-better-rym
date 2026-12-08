// ----------------------------------------------------------------------- //
//
// MODULE  : safari-changelog-entry.test.ts
//
// PURPOSE : Tests for the Safari changelog's newest-entry check
//
// CREATED : 12/8/2026
//
// ----------------------------------------------------------------------- //

import { expect, test } from "vitest";

import { checkNewestChangelogEntry } from "./safari-changelog-entry";

const entry = (version: string, date: string) =>
	`<h2 class="version" id="v">${version}</h2>\n          <p class="date">${date}</p>\n`;

test("accepts a dated entry for the app's version", () => {
	const html =
		entry("2.5.1", "8 December 2026") + entry("2.5", "Not yet released");
	expect(() => checkNewestChangelogEntry(html, "2.5.1")).not.toThrow();
});

test("throws when the newest entry isn't dated", () => {
	expect(() =>
		checkNewestChangelogEntry(entry("2.5.1", "Not yet released"), "2.5.1"),
	).toThrow('not "Not yet released"');
});

test("throws when the newest entry is for another version", () => {
	expect(() =>
		checkNewestChangelogEntry(entry("2.5", "7 December 2026"), "2.5.1"),
	).toThrow("newest entry is 2.5, but the app is 2.5.1");
});

test("throws when there is no entry", () => {
	expect(() => checkNewestChangelogEntry("<p>nothing</p>", "2.5.1")).toThrow(
		"no version entry",
	);
});
