// ----------------------------------------------------------------------- //
//
// MODULE  : vite.config.ts
//
// PURPOSE : Build and test configuration for the extension
//
// CREATED : 9/26/2024
//
// ----------------------------------------------------------------------- //

import { readFileSync } from "node:fs";
import { copyFile } from "node:fs/promises";
import path from "node:path";

import preact from "@preact/preset-vite";
import webExtension from "@samrum/vite-plugin-web-extension";
import { loadEnv, type Plugin } from "vite";
import { configDefaults, defineConfig } from "vitest/config";
import { getManifest } from "./src/manifest";
import { readSafariAppVersion } from "./src/safari-app-version";
import { checkNewestChangelogEntry } from "./src/safari-changelog-entry";
import { importCheckPagePath } from "./src/shared/debug-tools";

// Replaces upstream's changelog page with the Safari app's, keeping its file name.
function safariChangelog(): Plugin {
	return {
		name: "safari-changelog",
		apply: "build",
		async writeBundle({ dir }) {
			await copyFile(
				path.resolve(__dirname, "safari/changelog.html"),
				path.resolve(dir ?? "dist", "changelog.html"),
			);
		},
	};
}

// https://vitejs.dev/config/
export default defineConfig(({ mode, command }) => {
	const env = loadEnv(mode, process.cwd(), "");
	const debugToolsEnabled = env.VITE_DEBUG_TOOLS === "true";
	const isSafariBuild = env.SAFARI_BUILD === "true";
	const manifest = getManifest(
		Number(env.MANIFEST_VERSION) || 3,
		env.EXTENSION_DISPLAY_NAME || undefined,
	);
	if (isSafariBuild) {
		// Safari reports the App Store version, not upstream's.
		manifest.version = readSafariAppVersion(
			readFileSync(
				path.resolve(
					__dirname,
					"EvenBetterRYM/EvenBetterRYM.xcodeproj/project.pbxproj",
				),
				"utf8",
			),
		);
		if (!debugToolsEnabled) {
			// A release build must not ship an undated or missing changelog entry.
			checkNewestChangelogEntry(
				readFileSync(path.resolve(__dirname, "safari/changelog.html"), "utf8"),
				manifest.version,
			);
		}
	}
	if (command === "serve") {
		// The HMR loader uses extension APIs unavailable in the page world.
		manifest.content_scripts = manifest.content_scripts?.filter(
			(script) => !("world" in script && script.world === "MAIN"),
		);
	}

	return {
		define:
			mode === "test"
				? {}
				: {
						"import.meta.env.VITE_MANIFEST_VERSION": JSON.stringify(
							String(manifest.manifest_version),
						),
					},
		build: {
			target: ["chrome89", "firefox89"],
		},
		plugins: [
			preact(),
			...(isSafariBuild ? [safariChangelog()] : []),
			webExtension({
				manifest,
				additionalInputs: {
					html: [
						...(manifest.manifest_version === 3
							? [
									{
										fileName: "src/modules/hidden-page/offscreen.html",
										webAccessible: false,
									},
								]
							: []),
						...(debugToolsEnabled ? [importCheckPagePath] : []),
					],
				},
			}),
		],
		resolve: {
			alias: {
				"~": path.resolve(__dirname, "./src"),
			},
		},
		test: {
			// Upstream-based worktrees live there, and their tests resolve "~" to this checkout.
			exclude: [...configDefaults.exclude, "prototypes/**"],
		},
	};
});
