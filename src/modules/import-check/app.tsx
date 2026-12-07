// ----------------------------------------------------------------------- //
//
// MODULE  : app.tsx
//
// PURPOSE : Lays out the import-check debug page's panels
//
// CREATED : 7/28/2026
//
// ----------------------------------------------------------------------- //

import { DiscogsPanel } from "./discogs-panel";
import { ImportPanel } from "./import-panel";
import { SavedCasesPanel } from "./saved-cases-panel";
import { SearchPanel } from "./search-panel";

export function App() {
	return (
		<div style={{ padding: 16, fontFamily: "sans-serif", width: 480 }}>
			<ImportPanel />
			<hr style={{ margin: "24px 0" }} />
			<DiscogsPanel />
			<hr style={{ margin: "24px 0" }} />
			<SearchPanel />
			<hr style={{ margin: "24px 0" }} />
			<SavedCasesPanel />
		</div>
	);
}
