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
import { type StateUpdater, useState } from "preact/hooks";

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
import {
	findDeclinedKeys,
	formatTimingSuffix,
	getErrorKind,
	searchTimed,
	sumDeclinedRequests,
	type TimedSearchResult,
	tallyErrorKinds,
} from "./saved-case-runs";
import { clearSearchCache } from "./search-cache";

const VERDICT_LABELS: Record<AutofindVerdict, string> = {
	pass: "PASS",
	"wrong-link": "WRONG LINK",
	missed: "MISSED",
	found: "FOUND (unchecked)",
	"not-found": "NOT FOUND (unchecked)",
};

type CaseResults = Record<string, CheckResults<TimedSearchResult>>;
type SearchableService = Service & Searchable;
type CaseRun = {
	services: SearchableService[];
	setResults: (update: (previous: CaseResults) => CaseResults) => void;
	recordError: (kind: string) => void;
};
type CopiedRun = { results: CaseResults; errorKinds: string[] };

export function SavedCasesPanel() {
	const [chosenIds, setChosenIds] = useState<Set<ServiceId>>(
		() => new Set(SEARCHABLES.map(({ id }) => id)),
	);
	const [results, setResults] = useState<CaseResults>({});
	const [errorKinds, setErrorKinds] = useState<string[]>([]);
	const [isRunning, setIsRunning] = useState(false);
	const [copyStatus, setCopyStatus] = useState("");
	const recordError = (kind: string) =>
		setErrorKinds((previous) => [...previous, kind]);
	const declinedCount = Object.values(results).flatMap(findDeclinedKeys).length;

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
		setErrorKinds([]);
		try {
			await clearSearchCache();
			const services = SEARCHABLES.filter(({ id }) => chosenIds.has(id));
			for (const autofindCase of AUTOFIND_CASES) {
				await runCase(autofindCase, { services, setResults, recordError });
			}
		} finally {
			setIsRunning(false);
		}
	};

	// Re-runs only the searches a service declined, keeping the error tally.
	const rerunDeclined = async () => {
		setIsRunning(true);
		try {
			for (const autofindCase of AUTOFIND_CASES) {
				const declined = findDeclinedKeys(
					results[getCaseLabel(autofindCase)] ?? {},
				);
				const services = SEARCHABLES.filter(({ id }) => declined.includes(id));
				if (services.length > 0) {
					await runCase(autofindCase, { services, setResults, recordError });
				}
			}
		} finally {
			setIsRunning(false);
		}
	};

	const copy = async () => {
		try {
			await copyResults({ results, errorKinds });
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
				disabled={isRunning || declinedCount === 0}
				onClick={() => void rerunDeclined()}
				style={{ marginTop: 8 }}
			>
				Re-run declined ({declinedCount})
			</button>{" "}
			<button
				type="button"
				onClick={() => void copy()}
				style={{ marginTop: 8 }}
			>
				Copy results
			</button>{" "}
			{copyStatus}
			<ErrorTally kinds={errorKinds} />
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

// Searches one case on the run's services, merging the results into those stored under its label.
async function runCase(
	autofindCase: AutofindCase,
	{ services, setResults, recordError }: CaseRun,
): Promise<void> {
	const label = getCaseLabel(autofindCase);
	// Searched without the expected links, which would change the cache key.
	const { expected: _expected, ...metadata } = autofindCase;
	await runChecks(
		services,
		(service) => service.id,
		async (service) => {
			try {
				return await searchTimed(service, metadata);
			} catch (error) {
				recordError(getErrorKind(parseError(error).message));
				throw error;
			}
		},
		(update) =>
			setResults((previous) => ({
				...previous,
				[label]: applyCaseUpdate(previous[label] ?? {}, update),
			})),
	);
}

// Applies a results update to one case's stored results.
const applyCaseUpdate = (
	current: CheckResults<TimedSearchResult>,
	update: StateUpdater<CheckResults<TimedSearchResult>>,
): CheckResults<TimedSearchResult> =>
	typeof update === "function" ? update(current) : { ...current, ...update };

// Lists how many times each kind of error came up since the last "Run all".
function ErrorTally({ kinds }: { kinds: string[] }) {
	if (kinds.length === 0) {
		return null;
	}
	return (
		<p>
			Errors this run (including re-runs):{" "}
			{tallyErrorKinds(kinds)
				.map(([kind, count]) => `${kind} × ${count}`)
				.join(", ")}
		</p>
	);
}

function CaseResultList({
	autofindCase,
	results,
}: {
	autofindCase: AutofindCase;
	results: CheckResults<TimedSearchResult> | undefined;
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

// Renders one service's result with its verdict against the case and how long it took.
function renderStatus(
	expected: AutofindCase["expected"][ServiceId],
	status: OneShot<Error, TimedSearchResult>,
): ComponentChild {
	const duration = formatTimingSuffix(status);
	return fold<Error, TimedSearchResult, ComponentChild>(
		() => "…",
		() => "…",
		(error) => `ERROR — ${error.message}${duration}`,
		(result) => {
			const verdict = VERDICT_LABELS[judgeResult(expected, result)];
			if ("notFound" in result) {
				return `${verdict}${duration}`;
			}
			return (
				<>
					{verdict} —{" "}
					<a href={result.url} target="_blank" rel="noreferrer">
						{result.url}
					</a>
					{duration}
				</>
			);
		},
	)(status);
}

// Copies the run as JSON: the error tally, declined MusicBrainz requests, then each case's results with their timing.
async function copyResults(run: CopiedRun): Promise<void> {
	const cases = Object.fromEntries(
		Object.entries(run.results).map(([label, caseResults]) => [
			label,
			Object.fromEntries(
				Object.entries(caseResults).map(([id, status]) => [
					id,
					summarizeStatus(status),
				]),
			),
		]),
	);
	const errors = Object.fromEntries(tallyErrorKinds(run.errorKinds));
	const declinedRequests = sumDeclinedRequests(
		Object.values(run.results).flatMap((caseResults) =>
			Object.values(caseResults),
		),
	);
	await navigator.clipboard.writeText(
		JSON.stringify({ errors, declinedRequests, cases }, null, 2),
	);
}

// Returns one result as a link, "none", an error message or "pending", with how long it took.
const summarizeStatus = (status: OneShot<Error, TimedSearchResult>): string =>
	fold<Error, TimedSearchResult, string>(
		() => "pending",
		() => "pending",
		(error) => `error: ${error.message}`,
		(result) => ("url" in result ? result.url : "none"),
	)(status) + formatTimingSuffix(status);
