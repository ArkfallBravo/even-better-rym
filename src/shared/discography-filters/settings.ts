import {
	getStoredSetting,
	setStoredSetting,
	subscribeToStoredSetting,
} from "~/shared/utils/stored-settings";

export const filterKeys = {
	soundtracks: "discography-filters.hide-soundtracks",
	remixes: "discography-filters.hide-remixes",
	archival: "discography-filters.hide-archival",
} as const;

export type Filter = keyof typeof filterKeys;

export async function getFilter(filter: Filter): Promise<boolean> {
	return (await getStoredSetting<unknown>(filterKeys[filter])) === true;
}

// Returns every filter's saved state.
export async function getFilters(): Promise<Record<Filter, boolean>> {
	const [soundtracks, remixes, archival] = await Promise.all([
		getFilter("soundtracks"),
		getFilter("remixes"),
		getFilter("archival"),
	]);
	return { soundtracks, remixes, archival };
}

export function setFilter(filter: Filter, enabled: boolean): Promise<void> {
	return setStoredSetting(filterKeys[filter], enabled);
}

// Calls the callback whenever another context saves a filter, and returns a
// function that stops listening.
export function watchFilters(
	callback: (filter: Filter, enabled: boolean) => void,
): () => void {
	const stops = (Object.keys(filterKeys) as Filter[]).map((filter) =>
		subscribeToStoredSetting<unknown>(filterKeys[filter], (value) => {
			callback(filter, value === true);
		}),
	);
	return () => {
		for (const stop of stops) {
			stop();
		}
	};
}
