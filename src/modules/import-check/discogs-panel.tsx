// ----------------------------------------------------------------------- //
//
// MODULE  : discogs-panel.tsx
//
// PURPOSE : The debug page's Discogs search and import checks
//
// CREATED : 12/7/2026
//
// ----------------------------------------------------------------------- //

import { useState } from "preact/hooks";

import { createDiscogsSearch } from "~/shared/services/discogs/search";

import { type CheckResults, runChecks } from "./check-runner";
import {
	type DiscogsFields,
	discogsChecks,
	importDiscogsRelease,
} from "./discogs-check";
import { recallInput, rememberInput } from "./remembered-input";
import type { SearchResult } from "./search-check";
import { renderSearchStatus } from "./search-status";

// Taken from upstream's Discogs search test fixture; not checked on Discogs.
const DEFAULT_FIELDS: DiscogsFields = {
	artist: "Sarah Davachi",
	title: "The Will of Tongues",
	catalogNumber: "LMXIIICD",
	label: "Late Music",
};
const FIELD_LABELS: Record<keyof DiscogsFields, string> = {
	artist: "Artist",
	title: "Title",
	catalogNumber: "Catalog number",
	label: "Label",
};
const KEY_PREFIX = "discogs.";

// Returns every field's last-run value, or its default if none was saved.
const recallFields = (): DiscogsFields =>
	Object.fromEntries(
		Object.entries(DEFAULT_FIELDS).map(([key, fallback]) => [
			key,
			recallInput(KEY_PREFIX + key, fallback),
		]),
	) as DiscogsFields;

type NamedCheck = { name: string; run: () => Promise<SearchResult> };

const IMPORT_CHECK: NamedCheck = {
	name: "Import (The World of Monnom Black)",
	run: importDiscogsRelease,
};

export function DiscogsPanel() {
	const [fields, setFields] = useState(recallFields);
	const [results, setResults] = useState<CheckResults<SearchResult>>({});

	// Returns the search checks bound to the current fields, saving them for the next page load.
	const getSearchChecks = (): NamedCheck[] => {
		for (const [key, value] of Object.entries(fields)) {
			rememberInput(KEY_PREFIX + key, value);
		}
		const search = createDiscogsSearch();
		return discogsChecks.map((check) => ({
			name: check.name,
			run: () => check.run(search, fields),
		}));
	};

	const run = (checks: NamedCheck[]) =>
		runChecks(
			checks,
			(check) => check.name,
			(check) => check.run(),
			setResults,
		);

	return (
		<section>
			<h3>Discogs check</h3>
			<p>
				Run checks the two Discogs searches the extension makes, using the
				release below: the image carousel&apos;s catalog-number lookup and the
				reference links&apos; &quot;Search on Discogs&quot; button. Run all
				Discogs checks also imports The World of Monnom Black from Discogs, as
				the add-release page&apos;s Import does.
			</p>
			{(Object.keys(FIELD_LABELS) as (keyof DiscogsFields)[]).map((key) => (
				<label key={key} style={{ display: "block", marginTop: 8 }}>
					{FIELD_LABELS[key]}
					<input
						value={fields[key]}
						onInput={(event) =>
							setFields({
								...fields,
								[key]: (event.target as HTMLInputElement).value,
							})
						}
						style={{ width: "100%" }}
					/>
				</label>
			))}
			<button
				type="button"
				onClick={() => void run(getSearchChecks())}
				style={{ marginTop: 8 }}
			>
				Run
			</button>{" "}
			<button
				type="button"
				onClick={() => void run([...getSearchChecks(), IMPORT_CHECK])}
				style={{ marginTop: 8 }}
			>
				Run all Discogs checks
			</button>
			<ul>
				{Object.entries(results).map(([name, status]) => (
					<li key={name}>
						{name}: {renderSearchStatus(status)}
					</li>
				))}
			</ul>
		</section>
	);
}
