# Plan / open work

- Upstream sync to v3.4.2 for App Store v2.5 (started 2026-12-07), on
  branch `sync-upstream-3.4.2` from `main` `91f9a70`, merging
  `upstream/main` `e72f89c`. Committed 2026-12-07 after the user's Safari
  testing passed: merge `7a38c79` (the footer rows went into it as part
  of resolving the popup conflict), Discogs panel `9bae1fc`, test links
  `f49085d`, then the docs; the Xcode repo's Debug bundle ID is committed
  there. Not pushed, not merged into `main`. Brings in the chart date
  filter (`chart-date-filter`), suggested rating from the track average
  (`track-rating-average`, default off), a track-tags hiding button,
  import-control tweaks, a Disclosures popup view, Hide Ratings now off by
  default, and Discogs/Deezer/Qobuz/Tidal/suggested-link fixes.
  Resolutions:
  - `page-settings.ts`: kept the fork's version. `hideRatings` and
    `trackRatingAverage` went into `page-enabled.ts`'s `defaultPageEnabled`
    as `false`. Upstream's two new tests were rewritten for the fork's
    `toggles` mock; its obsolete-switch tests stay dropped, as before.
  - Spotify auth: upstream now validates the credentials inside
    `requestToken`. The background's Web API path needs the request itself,
    so `tokenRequest` became `getTokenRequest()`, which validates and
    returns it; `requestToken` calls it.
  - Popup footer: upstream's `<footer>` with the link group, then the
    fork's 📰 What's new, then upstream's Disclosures. GitHub stays the
    fork's. On one line it didn't fit in Safari's popup (user,
    2026-12-07), so the footer is now a column of rows (user's design):
    outside links (GitHub | RYM List | Donate), then extension pages
    (What's new | Disclosures), then the debug row, always last and inside
    the footer. Tested in `popup/app.test.tsx`; fits in Safari (user,
    2026-12-07).
  - Stream-links placement: `stream-links/app.tsx` is now upstream's
    unchanged (user, 2026-12-07). The fork's iOS fix from `218d29b`
    (2026-05) is dropped, since iOS is unsupported and the user doesn't
    want macOS code shaped around it. On macOS this matches upstream's
    placement. It differs from 2.4 only on releases without cover art
    (upstream's code looks for a `.hide-for-small a[href^="buy"]` cover
    link), where the links now go at the top of the cover column instead
    of above the media buttons.
  - No upstream setting writes `storage` directly, no new
    `browser.downloads` calls, no version comparisons. The new
    `runScript` call in `chart-date-filter` is awaited, which is harmless
    with the fork's sync version.
  - **Discogs now needs a key, and `.env` has one (2026-12-07).** Discogs
    started answering keyless requests with 401 ("You must authenticate to
    access this resource"; community reports date it to about 2026-12-01),
    so the shipped 2.4's Discogs import, search and image carousel are
    broken (the user confirmed the import's 401). Upstream's
    `discogs/auth.ts` refuses to call Discogs without
    `VITE_DISCOGS_KEY`/`VITE_DISCOGS_SECRET`. The user registered a Discogs
    application for the Safari app and put its consumer key and secret in
    `.env`. With them, curl got 200 from `/database/search` and
    `/masters/1537555`, and all three of the debug panel's "Run all Discogs
    checks" pass in Safari. Rate limits are per source IP (60/min
    authenticated), per a mirror of Discogs' docs and an OpenAPI spec
    (discogs.com blocks automated fetches), so the shared key doesn't pool
    users' quota, unlike YouTube's.
  - New debug-page Discogs panel (`import-check/discogs-panel.tsx`,
    `discogs-check.ts`, tested), user's request 2026-12-07: runs the
    carousel and reference-link searches; "Run all Discogs checks" adds
    the Discogs import of Monnom Black (`importDiscogsRelease`). Its
    default release (Sarah Davachi, LMXIIICD, from upstream's test fixture)
    is real: Discogs release 38269599. The shared `search-status.tsx` renders results for it and
    the search panel. Without a key it shows "credentials are missing",
    not the 401, since the new code doesn't call Discogs keyless.
  - **Debug builds have their own bundle ID** (2026-12-07, user's choice,
    uncommitted in the Xcode repo): the macOS targets' Debug configuration
    uses `com.EvenBetterRYM.debug` / `.debug.Extension`, and
    `ViewController.swift` derives the extension ID from the app's. Found
    because both copies ran on chart pages at once: files loaded only from
    the App Store copy's folder, so every debug-only file (all features'
    new `main-*.js`, the whole date filter) failed with "You do not have
    permission". Both copies are now registered and Safari lists them
    separately; the user enables one at a time. RYM-page testing from
    before this partly saw 2.4, so it was redone (next entry). Confirm the
    Release ID in the next archive.
  - Safari retest on the separate debug extension (user, 2026-12-07):
    chart date filter, track rating average, track-tags hide button,
    import controls, Disclosures, Hide Ratings default, stream-link
    placement all work. Saved autofind cases: Monnom Black's Apple Music
    and Spotify PASS; Bandcamp MISSED (Bandcamp search now returns a bot
    challenge, see `todo.md`; not this merge); Qobuz returned
    `p5kye3lyfkv3b` instead of the expected `wz5fvooarvnaa`, and upstream
    changed Qobuz matching in this sync (`qobuz/search.ts` now filters
    cards by title, artist and track count). **Not a regression** (user,
    2026-12-07): `p5kye3lyfkv3b` is The World of Monnom Black and
    `wz5fvooarvnaa` is The World of Monnom Black II, so autofind is right
    and the expected link was wrong. It came from the gitignored
    `e2e/urls.json` (2026-07-28) and was copied into `import-panel.tsx`
    and `autofind-cases.ts`.
  - The chart date filter's earlier on-and-off failures on some chart URLs
    were the two-copies problem above (its files exist only in the debug
    build), not a bug; it works on plain `/charts/`, all-time and filtered
    chart URLs.
  Checks: Biome and ESLint on the changed files (only the known
  `timeline/graph.ts:389` error), `tsc`, 2556 tests at the last full run
  (the popup footer test came after; the popup suite passes),
  `build:safari` (no new top-level `dist/` files). Next:
  - The Monnom Black Qobuz link is now `p5kye3lyfkv3b` in
    `autofind-cases.ts`, `import-panel.tsx` and `e2e/urls.json` (user's
    go-ahead, 2026-12-07; uncommitted, goes with the Vertigoaway commit).
    The import panel's SoundCloud default was Vol. III
    (`the-world-of-monnom-black-iii`); it's now the user's
    `soundcloud.com/monnom-black/sets/the-world-of-monnom-black` in
    `import-panel.tsx` and `e2e/urls.json`.
  - Bandcamp: ship 2.5 first (user, 2026-12-07), then fix Bandcamp's bot
    challenge as 2.5.1, with the fix also sent upstream as a PR (it hits
    kknq too). Tracked in `todo.md`.
  - Before the release build, list iCloud's ` 2`/` 3` copies under
    `dist/` (and `src/`) with a `find` scoped to those folders, show the
    user, then delete. Never combine `-delete` with `-prune`: `-delete`
    implies `-depth`, which disables `-prune` (this deleted 589 files under
    `node_modules` on 2026-12-07).
  - v2.5 release steps: Xcode bump to 2.5 build 18 before `build:safari`;
    a 2.5 section in `safari/changelog.html` (mention Hide Ratings now
    starting off, and Discogs working again after Discogs started requiring
    authentication); `whats-new.txt`; description bullets for the chart
    date filter and the track-average rating; compare the gh-pages privacy
    policy with the new Disclosures text (artist/title sent to third
    parties, Nominatim for the shows map); confirm the archive's bundle ID
    is `com.EvenBetterRYM`; tag `app-store-v2.5-submission`; then switch
    Safari back to the App Store copy.

- v2.4 follow-ups (submitted 2026-11-30, live 2026-12-01; the full
  writeup is in `docs/archive/app-store-v2.4-submission-2026-11.md`).
  - Whether the App Store update to 2.4 opened the changelog tab is
    unknown (the user didn't notice, 2026-12-07). Watch for it on the 2.5
    update instead.
  - Donate stays in the popup footer (the user's 2026-12-07 footer rows
    keep it).
  - Open, not decided by the user:
    - report the Safari Export bug to kknq
    - archive `autofind-unvoted-links`, now merged upstream
  - Unexplained, not followed up:
    - Release themes looked all greyscale on Nevertear (llwll). Likely
      that cover's first `.color_bar` segment; try a clearly coloured
      cover.
    - A saved Spotify log vanished after one relaunch.
  - Open design gap: App Store users who decline youtube.com for the
    extension get a timeout error telling them to allow it, and nothing
    falls back.

- Saved autofind cases panel (2026-11-29). On `main` since v2.4; the user
  confirmed the panel works in Safari. Full runs on every service on
  2026-11-30 and 2026-12-07 (results in the 3.4.2 entry above); apart
  from Monnom Black, results are still unchecked. DJ Sharpnel – Yonderdome Decade was
  added as a `dj mix` case (user, 2026-11-29); YouTube has several uploads
  of it, so it has no single expected YouTube link. The `todo.md` item's first
  half: a "Saved autofind cases" section on the import-check page.
  - `import-check/autofind-cases.ts`: the case list (artist, optional
    alias, title, release type, per-service `expected` link, or `null` for
    "not on this service"; a missing service means unchecked). Seeded with
    the pool from the tests and the panel. Only Monnom Black has checked
    links (Apple Music, Bandcamp, Qobuz, Spotify, from `import-panel.tsx`),
    plus Vertigoaway's Apple Music link (added 2026-12-07).
    Its YouTube import link is a video picked for the import check, not
    necessarily autofind's answer, so it was left out.
  - `autofind-verdict.ts`: `judgeResult` gives PASS / WRONG LINK / MISSED
    for checked services and FOUND / NOT FOUND (unchecked) otherwise.
    `getLinkIdentity` compares host (minus `www.`/`open.`/`listen.`/
    `music.`/`m.`) plus the last path segment or `v`/`list` parameter, so
    Apple Music regions and Qobuz's `open.` vs locale URLs match; Bandcamp
    keeps its artist subdomain and SoundCloud its full path.
  - `search-cache.ts`: "Run all" first removes every `["<name>-search", …]`
    key from `storage.local` (only Bandcamp and Spotify searches are
    `withCache`-wrapped), so results aren't an hour stale.
  - Cases run one at a time, services in parallel, with no pause between
    cases. Every service starts ticked (YouTube was unticked while its
    search used the Data API's daily quota). "Copy results" copies `{case: {service: url |
    "none" | "error: …"}}` JSON for pasting back.
  - `search-check.ts` now holds `searchOne`/`SearchResult`, shared with the
    one-off search panel.
  Next: the remaining steps in the `todo.md` item. Offered, not answered:
  relabel the one-off search panel's "PASS" for any found link as FOUND,
  as the saved-cases section does (it showed "PASS" for a wrong SoundCloud
  match).

- `EvenBetterRYM/` checkpoint commit before "Update to recommended settings"
  (2026-08-14, open — not yet resolved): while wrapping up the autofind-link
  triage session (now in `docs/archive/import-debugging-2026-07-08.md`),
  Xcode prompted to "Update to recommended settings"
  on the `EvenBetterRYM.xcodeproj` project, which the user flagged as
  potentially irreversible. Rather than risk that change being unreviewable
  afterward, committed the private `EvenBetterRYM/` repo's pre-existing
  uncommitted state as-is (`a8b383c`) first, explicitly as a revertible
  checkpoint — the user's own reasoning: "if we commit, we can always revert
  the change later." That commit includes two things unrelated to that
  session, accumulated since the repo's last commit (`1fd1c238`,
  2026-08-05): build-number bumps (`CURRENT_PROJECT_VERSION` 1→9,
  `MARKETING_VERSION` 1.0→1.1) from App Store submissions, and a stray file,
  `EvenBetterRYM (macOS) copy-Info.plist` (just
  `SFSafariWebExtensionConverterVersion: 26.4.1` boilerplate, not wired into
  any build phase). Diagnosis of that stray file: the macOS app target's
  build settings have both `GENERATE_INFOPLIST_FILE = YES` and an explicit
  `INFOPLIST_FILE = "macOS (App)/Info.plist"` set simultaneously — a
  conflicting combination that plausibly causes Xcode to write its
  auto-generated plist under a "copy" name instead of overwriting the
  explicit one, which then got dragged into the project navigator as an
  inert, unattached file reference. **Still open**: whether to actually
  apply "Update to recommended settings" (not done yet, just made safely
  revertible), and whether to clean up the stray copy-Info.plist / the
  `GENERATE_INFOPLIST_FILE`/`INFOPLIST_FILE` conflict that likely caused it.
  The deployment-target part is settled: an uncommitted change seen
  2026-10-01 had switched the four macOS configurations to
  `$(RECOMMENDED_MACOSX_DEPLOYMENT_TARGET)` (14.0), plausibly this
  "recommended settings" update. It was reverted on 2026-11-06, and the
  target is now 12.0, the lowest the installed Xcode builds (see `CLAUDE.md`,
  "Shipped versions"). The rest of the update and the plist cleanup remain
  open.

## Archived initiatives

- Apple Music release-title import fix (`Sorry : / /` / `Sorry :p` →
  `Sorry :/` / `Sorry :P`) + the 2026-09-06 `/simplify` pass on branch
  `fix-apple-music-title-slash-mangling` — fully shipped to `main`
  (`56ebb84`) and pushed. Writeup:
  `docs/archive/apple-music-title-fix-and-simplify-2026-09.md`.
- `chart-shortcuts` include-sub / must-contain-all toggle shortcuts
  (2026-08-05), shipped to `main`. Writeup:
  `docs/archive/chart-shortcuts-toggle-shortcuts-2026-08.md`.
- Guest credits on non-VA releases and bonus-track tags (2026-10-12, on
  `main` as `d143a1b`, also in PR #150): fully shipped and tested in Safari.
  Writeup: `docs/archive/guest-credits-and-bonus-track-2026-10.md`.
- Safari app build, Xcode repo and App Store v1.0 listing (2026-07 to
  2026-08), shipped. Writeup: `docs/archive/safari-app-setup-2026-07-08.md`.
- chart-shortcuts port and redesign, and `chart-searchbar` → `main` (2026-07
  to 2026-08), shipped. Writeup:
  `docs/archive/chart-shortcuts-and-chart-searchbar-2026-07-08.md`.
- Import and autofind debugging: Beatport/Qobuz imports, the import-check
  page, the Tidal fix (2026-07 to 2026-08). Writeup:
  `docs/archive/import-debugging-2026-07-08.md`.
- Upstream syncs through #124 and #149 (2026-10), in `main` and pushed.
  Writeup: `docs/archive/upstream-syncs-2026-10.md`.
- Upstream sync to v3.1.0 and the PR #144 Apple Music fix (2026-11), in
  `main` and pushed. Writeup: `docs/archive/upstream-sync-3.1-2026-11.md`.
- Tracklist and release-artist pickers and PR #150 (2026-10), merged
  upstream and now replaced by kknq's rewrite. Writeup:
  `docs/archive/tracklist-artist-pickers-2026-10.md`.
- App Store v1.1 submission prep (2026-08). Writeup:
  `docs/archive/app-store-v1.1-prep-2026-08.md`.
- Customizable chart shortcuts (2026-08-22), squashed onto `main` as
  `a45c823` and sent upstream as PR #73. Writeup:
  `docs/archive/chart-shortcuts-customization-2026-08.md`.
- App Store v2.0 submission (2026-11-06 to 2026-11-07), live and tagged
  `app-store-v2.0-submission` on `d4a91cf`. Writeup:
  `docs/archive/app-store-v2.0-submission-2026-11.md`.
- Safari Spotify autofind (Web API fallback) and toolbar icon fixes
  (2026-11-10 to 2026-11-14), shipped as App Store v2.1 (approved
  2026-11-15) and tagged
  `app-store-v2.1-submission` on `9f3f217`. Writeup:
  `docs/archive/safari-spotify-and-toolbar-v2.1-2026-11.md`.
- App Store v2.2 and the vote-based autofind (2026-11-14 to 2026-11-15):
  upstream v3.3.0 sync, simplify pass, autofind, shipped as v2.2 (the
  installed App Store copy read 2.2 on 2026-11-17) and tagged `app-store-v2.2-submission` on `36c6a2f`. Writeup:
  `docs/archive/app-store-v2.2-and-vote-autofind-2026-11.md`.
- Upstream sync through #237 (2026-11-26): discography filters, Discogs
  search, reference-links redesign and more, merged into `main`. Writeup:
  `docs/archive/upstream-sync-3.4-2026-11.md`.
- App Store v2.3 (build 16, 2026-11-26): the voted-down autofind and the
  upstream sync through #237, shipped and tagged
  `app-store-v2.3-submission` on `9d507c7`. Writeup:
  `docs/archive/app-store-v2.3-submission-2026-11.md`.
- App Store v2.4 (build 17, 2026-11-30): upstream 3.4.0/3.4.1, keyless
  Safari YouTube search, the Safari changelog and App Store version
  number, and the 2026-11-30 simplify pass; live since 2026-12-01, tagged
  `app-store-v2.4-submission` on `763ced7`. Writeup:
  `docs/archive/app-store-v2.4-submission-2026-11.md`.
