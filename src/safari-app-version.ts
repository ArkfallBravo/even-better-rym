// ----------------------------------------------------------------------- //
//
// MODULE  : safari-app-version.ts
//
// PURPOSE : Reads the macOS Safari app's version from its Xcode project
//
// CREATED : 11/30/2026
//
// ----------------------------------------------------------------------- //

const BUILD_SETTINGS_PATTERN = /buildSettings = \{([^}]*)\};/g;
const MARKETING_VERSION_PATTERN = /MARKETING_VERSION = "?([^";]+)"?;/;
const MANIFEST_VERSION_PATTERN = /^(0|[1-9]\d*)(\.(0|[1-9]\d*)){0,3}$/;

// Returns the MARKETING_VERSION shared by every macOS build configuration.
export function readSafariAppVersion(pbxproj: string): string {
	const versions = new Set<string>();
	for (const [, settings] of pbxproj.matchAll(BUILD_SETTINGS_PATTERN)) {
		if (!settings.includes("SDKROOT = macosx;")) {
			continue;
		}
		const version = MARKETING_VERSION_PATTERN.exec(settings)?.[1];
		if (version !== undefined) {
			versions.add(version);
		}
	}
	if (versions.size !== 1) {
		throw new Error(
			`Expected one macOS MARKETING_VERSION in the Xcode project, found: ${[...versions].join(", ") || "none"}`,
		);
	}
	const [version] = versions;
	if (!MANIFEST_VERSION_PATTERN.test(version)) {
		throw new Error(`"${version}" isn't a valid extension version`);
	}
	return version;
}
