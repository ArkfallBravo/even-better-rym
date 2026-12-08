// ----------------------------------------------------------------------- //
//
// MODULE  : safari-changelog-entry.ts
//
// PURPOSE : Checks the Safari changelog's newest entry is ready to ship
//
// CREATED : 12/8/2026
//
// ----------------------------------------------------------------------- //

const NEWEST_ENTRY_PATTERN =
	/<h2 class="version"[^>]*>([^<]+)<\/h2>\s*<p class="date">([^<]*)<\/p>/;
const RELEASE_DATE_PATTERN = /^\d{1,2} [A-Z][a-z]+ \d{4}$/;

// Throws unless the newest changelog entry is for appVersion and has a date.
export function checkNewestChangelogEntry(
	changelogHtml: string,
	appVersion: string,
): void {
	const match = NEWEST_ENTRY_PATTERN.exec(changelogHtml);
	if (match === null) {
		throw new Error("safari/changelog.html has no version entry");
	}
	const version = match[1].trim();
	const date = match[2].trim();
	if (version !== appVersion) {
		throw new Error(
			`safari/changelog.html's newest entry is ${version}, but the app is ${appVersion}`,
		);
	}
	if (!RELEASE_DATE_PATTERN.test(date)) {
		throw new Error(
			`safari/changelog.html's ${version} entry needs a date like "8 December 2026", not "${date}"`,
		);
	}
}
