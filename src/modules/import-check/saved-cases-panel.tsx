// ----------------------------------------------------------------------- //
//
// MODULE  : saved-cases-panel.tsx
//
// PURPOSE : Runs every saved autofind case live against the chosen services
//
// CREATED : 11/29/2026
//
// ----------------------------------------------------------------------- //

import type { ComponentChild } from "preact";
import { useState } from "preact/hooks";

import { SEARCHABLES } from "~/shared/services";
import type { Searchable, Service, ServiceId } from "~/shared/services/types";
import { parseError } from "~/shared/utils/error";
import type { OneShot } from "~/shared/utils/one-shot";
import { fold } from "~/shared/utils/one-shot";

import {
	AUTOFIND_CASES,
	type AutofindCase,
	getCaseLabel,
} from "./autofind-cases";
import { type AutofindVerdict, judgeResult } from "./autofind-verdict";
import { type CheckResults, runChecks } from "./check-runner";
import { clearSearchCache } from "./search-cache";
import { type SearchResult, searchOne } from "./search-check";

// YouTube's Data API allows 100 searches a day, shared with every user of the key.
const SERVICES_OFF_BY_DEFAULT = new Set<ServiceId>(["youtube"]);

const VERDICT_LABELS: Record<AutofindVerdict, string> = {
	pass: "PASS",
	"wrong-link": "WRONG LINK",
	missed: "MISSED",
	found: "FOUND (unchecked)",
	"not-found": "NOT FOUND (unchecked)",
};

type CaseResults = Record<string, CheckResults<SearchResult>>;
type SearchableService = Service & Searchable;

export function SavedCasesPanel() {
	const [chosenIds, setChosenIds] = useState<Set<ServiceId>>(
		() =>
			new Set(
				SEARCHABLES.map(({ id }) => id).filter(
					(id) => !SERVICES_OFF_BY_DEFAULT.has(id),
				),
			),
	);
	const [results, setResults] = useState<CaseResults>({});
	const [isRunning, setIsRunning] = useState(false);
	const [copyStatus, setCopyStatus] = useState("");

	const toggleService = (id: ServiceId) => {
		setChosenIds((previous) => {
			const next = new Set(previous);
			if (next.has(id)) {
				next.delete(id);
			} else {
				next.add(id);
			}
			return next;
		});
	};

	const runAll = async () => {
		setIsRunning(true);
		setResults({});
		try {
			await clearSearchCache();
			const services = SEARCHABLES.filter(({ id }) => chosenIds.has(id));
			for (const autofindCase of AUTOFIND_CASES) {
				await runCase(autofindCase, services, setResults);
			}
		} finally {
			setIsRunning(false);
		}
	};

	const copy = async () => {
		try {
			await copyResults(results);
			setCopyStatus("Copied");
		} catch (error: unknown) {
			setCopyStatus(`Copy failed: ${parseError(error).message}`);
		}
	};

	return (
		<section>
			<h3>Saved autofind cases</h3>
			<p>
				Runs every saved release against each ticked service, one release at a
				time, after clearing cached search results. PASS and WRONG LINK compare
				with a link checked by hand; "unchecked" means no one has checked that
				service for the release yet.
			</p>
			<div>
				{SEARCHABLES.map(({ id, name }) => (
					<label key={id} style={{ marginRight: 12 }}>
						<input
							type="checkbox"
							checked={chosenIds.has(id)}
							onChange={() => toggleService(id)}
						/>{" "}
						{name}
					</label>
				))}
			</div>
			<button
				type="button"
				disabled={isRunning}
				onClick={() => void runAll()}
				style={{ marginTop: 8 }}
			>
				{isRunning ? "Running…" : "Run all"}
			</button>{" "}
			<button
				type="button"
				onClick={() => void copy()}
				style={{ marginTop: 8 }}
			>
				Copy results
			</button>{" "}
			{copyStatus}
			{AUTOFIND_CASES.map((autofindCase) => {
				const label = getCaseLabel(autofindCase);
				return (
					<CaseResultList
						key={label}
						autofindCase={autofindCase}
						results={results[label]}
					/>
				);
			})}
		</section>
	);
}

// Searches one case on every chosen service and stores the results under its label.
async function runCase(
	autofindCase: AutofindCase,
	services: SearchableService[],
	setResults: (update: (previous: CaseResults) => CaseResults) => void,
): Promise<void> {
	const label = getCaseLabel(autofindCase);
	const { artist, artistAlias, title, releaseType } = autofindCase;
	const metadata = {
		artist,
		...(artistAlias ? { artistAlias } : {}),
		title,
		releaseType,
	};
	await runChecks(
		services,
		(service) => service.id,
		(service) => searchOne(service, metadata),
		(update) =>
			setResults((previous) => ({
				...previous,
				[label]:
					typeof update === "function" ? update(previous[label] ?? {}) : update,
			})),
	);
}

function CaseResultList({
	autofindCase,
	results,
}: {
	autofindCase: AutofindCase;
	results: CheckResults<SearchResult> | undefined;
}) {
	if (results === undefined) {
		return null;
	}
	return (
		<div style={{ marginTop: 12 }}>
			<strong>{getCaseLabel(autofindCase)}</strong> ({autofindCase.releaseType})
			<ul>
				{Object.entries(results).map(([id, status]) => (
					<li key={id}>
						{id}: {renderStatus(autofindCase.expected[id as ServiceId], status)}
					</li>
				))}
			</ul>
		</div>
	);
}

// Renders one service's result with its verdict against the case.
function renderStatus(
	expected: AutofindCase["expected"][ServiceId],
	status: OneShot<Error, SearchResult>,
): ComponentChild {
	return fold<Error, SearchResult, ComponentChild>(
		() => "…",
		() => "…",
		(error) => `ERROR — ${error.message}`,
		(result) => {
			const verdict = VERDICT_LABELS[judgeResult(expected, result)];
			if ("notFound" in result) {
				return verdict;
			}
			return (
				<>
					{verdict} —{" "}
					<a href={result.url} target="_blank" rel="noreferrer">
						{result.url}
					</a>
				</>
			);
		},
	)(status);
}

// Copies each case's results as JSON: a link, "none", or the error message.
async function copyResults(results: CaseResults): Promise<void> {
	const summary = Object.fromEntries(
		Object.entries(results).map(([label, caseResults]) => [
			label,
			Object.fromEntries(
				Object.entries(caseResults).map(([id, status]) => [
					id,
					summarizeStatus(status),
				]),
			),
		]),
	);
	await navigator.clipboard.writeText(JSON.stringify(summary, null, 2));
}

// Returns one result as a link, "none", an error message or "pending".
const summarizeStatus = fold<Error, SearchResult, string>(
	() => "pending",
	() => "pending",
	(error) => `error: ${error.message}`,
	(result) => ("url" in result ? result.url : "none"),
);
