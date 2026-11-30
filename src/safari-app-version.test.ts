// ----------------------------------------------------------------------- //
//
// MODULE  : safari-app-version.test.ts
//
// PURPOSE : Tests for reading the Safari app's version from Xcode
//
// CREATED : 11/30/2026
//
// ----------------------------------------------------------------------- //

import { expect, test } from "vitest";

import { readSafariAppVersion } from "./safari-app-version";

const block = (sdk: string, version: string) =>
	`\t\tbuildSettings = {\n\t\t\t\tMARKETING_VERSION = ${version};\n\t\t\t\tSDKROOT = ${sdk};\n\t\t\t};\n`;

test("reads the version shared by the macOS configurations", () => {
	const pbxproj =
		block("iphoneos", "1.0") + block("macosx", "2.3") + block("macosx", "2.3");
	expect(readSafariAppVersion(pbxproj)).toBe("2.3");
});

test("accepts a quoted version", () => {
	expect(readSafariAppVersion(block("macosx", '"2.4.1"'))).toBe("2.4.1");
});

test("throws when the macOS configurations disagree", () => {
	const pbxproj = block("macosx", "2.3") + block("macosx", "2.4");
	expect(() => readSafariAppVersion(pbxproj)).toThrow("2.3, 2.4");
});

test("throws when no macOS configuration has a version", () => {
	expect(() => readSafariAppVersion(block("iphoneos", "1.0"))).toThrow("none");
});

test("throws on a version the manifest can't hold", () => {
	expect(() => readSafariAppVersion(block("macosx", "2.4b"))).toThrow(
		"isn't a valid extension version",
	);
	expect(() => readSafariAppVersion(block("macosx", "02.4"))).toThrow(
		"isn't a valid extension version",
	);
});
