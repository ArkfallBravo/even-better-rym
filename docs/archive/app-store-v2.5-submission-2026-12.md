# App Store v2.5: upstream 3.4.2 and Discogs authentication (2026-12-07)

Submitted to App Store review on 2026-12-07 as v2.5 (build 18), tagged
`app-store-v2.5-submission` on `4a11558`. Branch `sync-upstream-3.4.2`
(from `main` `91f9a70`, merging `upstream/main` `e72f89c`) was
fast-forwarded into `main` and archived under `refs/archive/` the same
day. Xcode repo: Debug bundle ID `07e38ff`, version bump `7cb0240`,
export-compliance key `adc1c66`. Follow-ups still open are in
`docs/plan.md` ("v2.5 follow-ups").

Commits: merge `7a38c79` (the footer rows went into it as part of
resolving the popup conflict), Discogs panel `9bae1fc`, test links
`f49085d`, docs `76fbaa2`, submission prep `4a11558`.

## What the sync brought in

The chart date filter (`chart-date-filter`), suggested rating from the
track average (`track-rating-average`, default off), a track-tags hiding
button, import-control tweaks (the service is detected from the URL; a
select-all checkbox for imported fields), a Disclosures popup view, Hide
Ratings off by default, and Discogs/Deezer/Qobuz/Tidal/suggested-link
fixes.

## Merge resolutions

- `page-settings.ts`: kept the fork's version. `hideRatings` and
  `trackRatingAverage` went into `page-enabled.ts`'s `defaultPageEnabled`
  as `false`. Upstream's two new tests were rewritten for the fork's
  `toggles` mock; its obsolete-switch tests stay dropped, as before.
  Hide Ratings default-off came from kknq's `d5c0771` ("feat: date ranges
  on charts") and isn't in upstream's changelog. The fork only stores a
  switch once it's changed, so users who never touched it lose Hide
  Ratings; the 2.5 changelog says so under a "Changed" badge.
- Spotify auth: upstream now validates the credentials inside
  `requestToken`. The background's Web API path needs the request itself,
  so `tokenRequest` became `getTokenRequest()`, which validates and
  returns it; `requestToken` calls it.
- Popup footer: upstream's `<footer>` with the link group, then the
  fork's 📰 What's new, then upstream's Disclosures. GitHub stays the
  fork's. On one line it didn't fit in Safari's popup, so the footer is a
  column of rows (user's design): outside links (GitHub | RYM List |
  Donate), then extension pages (What's new | Disclosures), then the debug
  row, always last and inside the footer. Tested in `popup/app.test.tsx`.
- Stream-links placement: `stream-links/app.tsx` is upstream's unchanged
  (user, 2026-12-07). The fork's iOS fix from `218d29b` (2026-05) is
  dropped, since iOS is unsupported and the user doesn't want macOS code
  shaped around it. It differs from 2.4 only on releases without cover art
  (upstream looks for a `.hide-for-small a[href^="buy"]` cover link), where
  the links go at the top of the cover column instead of above the media
  buttons.
- No upstream setting writes `storage` directly, no new
  `browser.downloads` calls, no version comparisons. The new `runScript`
  call in `chart-date-filter` is awaited, which is harmless with the
  fork's sync version.

## Discogs authentication

Discogs started answering keyless requests with 401 ("You must
authenticate to access this resource"; community reports date it to
about 2026-12-01), so the shipped 2.4's Discogs import, search and image
carousel broke (the user confirmed the import's 401). Upstream's
`discogs/auth.ts` refuses to call Discogs without
`VITE_DISCOGS_KEY`/`VITE_DISCOGS_SECRET`. The user registered a Discogs
application for the Safari app and put its consumer key and secret in
`.env`. With them, curl got 200 from `/database/search` and
`/masters/1537555`, and all three of the debug panel's "Run all Discogs
checks" pass in Safari. Rate limits are per source IP (60/min
authenticated), per a mirror of Discogs' docs and an OpenAPI spec
(discogs.com blocks automated fetches), so the shared key doesn't pool
users' quota, unlike YouTube's.

Debug-page Discogs panel (`import-check/discogs-panel.tsx`,
`discogs-check.ts`, tested), user's request: runs the carousel and
reference-link searches; "Run all Discogs checks" adds the Discogs import
of Monnom Black (`importDiscogsRelease`). Its default release (Sarah
Davachi, LMXIIICD, from upstream's test fixture) is Discogs release
38269599. The shared `search-status.tsx` renders results for it and the
search panel. Without a key it shows "credentials are missing", not the
401, since the new code doesn't call Discogs keyless.

## Debug builds get their own bundle ID

The macOS targets' Debug configuration uses `com.EvenBetterRYM.debug` /
`.debug.Extension`, and `ViewController.swift` derives the extension ID
from the app's (user's choice of the durable option). Found because both
copies ran on chart pages at once: Safari injected both copies' content
scripts but loaded files only from the App Store copy's folder, so every
debug-only file (all features' new `main-*.js`, the whole date filter)
failed with "You do not have permission". The date filter's on-and-off
failures on some chart URLs were this, not a bug. RYM-page testing from
before the change partly saw 2.4, so it was redone.

## Safari testing

On the separate debug extension (user, 2026-12-07): chart date filter
(plain `/charts/`, all-time and filtered URLs), track rating average,
track-tags hide button, import controls, Disclosures, Hide Ratings
default and stream-link placement all work.

Saved autofind cases: Monnom Black's Apple Music and Spotify PASS;
Bandcamp MISSED (Bandcamp search now returns a bot challenge, in
`todo.md`; not this merge). Qobuz returned `p5kye3lyfkv3b` instead of the
expected `wz5fvooarvnaa`, but that wasn't a regression: `p5kye3lyfkv3b`
is The World of Monnom Black and `wz5fvooarvnaa` is Vol. II, so the
expected link was wrong. It came from the gitignored `e2e/urls.json`
(2026-07-28), as did the import panel's SoundCloud default (Vol. III).
Both now point at the first volume, and the saved case gained the
SoundCloud link. The Vertigoaway case was added (Apple Music autofind
misses this artist's releases on RYM pages, but the panel finds the
link).

Checks before committing: Biome and ESLint on the changed files (only the
known `timeline/graph.ts:389` error), `tsc`, 2557 tests, `build:safari`
(no new top-level `dist/` files).

## Release prep

- Xcode's four macOS configurations bumped to 2.5 build 18 before
  `build:safari`, which then reported version 2.5, carried the Discogs
  key and had no debug page. The fresh `dist/` cleared all 94 iCloud
  copies (none were under `src/`).
- A 2.5 section in `safari/changelog.html`, dated 7 December 2026.
- The App Store texts moved into per-version folders (user, 2026-12-07):
  `app store submission stuff/v2.5/` holds 2.5's What's New (995
  characters) and description (new bullets for the chart date filter and
  suggested rating; 3,491 of 4,000 characters). The version folders are
  now tracked in git (user's choice), and the old ones (v1.2 to v2.4) were
  added.
- Privacy policy rewritten and published (gh-pages `bb8c4a3`). The old one
  said lookups only send what "the lookup you initiated" needs, but
  suggested links search automatically. It now lists the automatic
  requests (streaming searches, with the YouTube frame sending youtube.com
  cookies; the map's Nominatim lookups for cities outside its built-in
  list; RYM pages) and the click-only ones (Search Wikipedia, Search on
  Discogs and View Discogs images, WhoSampled, imports), each checked
  against the code. Only Spotify logs can be cleared from Debug Options.
  "Data Not Collected" still fits Apple's definitions: "collect" covers
  only the developer and "third-party partners" (vendors "whose code
  you've added to your app"), and none is added; that's an
  interpretation, not Apple's example.
- Archive `EvenBetterRYM (macOS) 12-7-26, 12.13.xcarchive`:
  `com.EvenBetterRYM` / `.Extension`, 2.5 (18), manifest identical to
  `dist/`, no debug page, team `7C45KQPPCV`. No stale archive
  registration this time (`pluginkit` listed only `/Applications` and the
  Debug-local build).
- Export compliance: "None of the algorithms mentioned above" (no
  encryption code in the extension, the Swift code or the dependencies;
  `crypto.randomUUID`/nanoid only make IDs; HTTPS goes through the OS).
  After submitting, `ITSAppUsesNonExemptEncryption = NO` was added to both
  macOS app configurations (`adc1c66`; an unsigned Release build showed it
  merged into the app's Info.plist alongside the hand-written one), so
  App Store Connect stops asking from 2.5.1 on.

Rejected alternatives from this sync are in `docs/alternatives.md`
("Upstream 3.4.2 sync choices").
