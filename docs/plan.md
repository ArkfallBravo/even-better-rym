# Plan / open work

- Upstream sync to v3.4.0 (`upstream/main` `b304af5`, 2026-11-28), on
  branch `sync-upstream-3.4.0` from `main` `785973e`. **Committed on that
  branch as a checkpoint at the user's request (2026-11-29), not yet merged
  into `main`: Safari testing is only partly done.** Brings
  in track tags, cover-based release themes, wishlist shuffle, ratings for
  artists' multiple cataloged issues, a debug-options popup section
  (extensive logging), Tidal link conversion, Metal Archives and Discogs
  fixes, and many suggested-link matching fixes (EP labels, `vol.`
  spellings, expanded editions, trailing punctuation, bracketed artists,
  Various Artists queries). It also contains PR #218, merged upstream on
  2026-11-27. Resolutions:
  - `page-settings.ts`: kept the fork's version. Upstream's two new
    default-off features (`releaseTheme`, `trackTags`) went into
    `page-enabled.ts`'s `defaultPageEnabled`.
  - Spotify title matching: upstream's new rules (`normalizeSearchTitle`,
    `isEpTitle`, `isEditionTitle`, `isExpandedTitle`,
    `getSearchTitleSuffix`) were ported into the fork's
    `spotify-search/title-match.ts`, so both the hidden page and Safari's
    Web API path use them. An EP-label match counts as an edition, as
    upstream only treats string equality as exact. The Safari API query
    now uses upstream's `getAlbumSearchQuery` (drops "Various Artists"),
    mirroring upstream's hidden-page change.
  - Extensive logging (`debug-settings.ts`) and track tags'
    load-on-demand moved from `storage` onto `stored-settings`, per the
    2026-11-14 rule. The background can't message itself, so it reads the
    logging flag through its own `createMirroredSettings` built on the
    native helpers (`background/debug-settings.ts`). Background Spotify
    logging went into a `reportResult` helper.
  - YouTube search: see the separate keyless-YouTube entry below.
    `spotify/search.test.ts` reads its request
    as `SpotifySearchRequest`, because the fork's `BackgroundRequest` has
    data-less members, which makes `Omit<…, "id">` lose `data`.
  - `.gitignore`: both sides; `scripts/.venv/` also added to
    `.git/info/exclude`.
  Checks: Biome, `tsc`, 2379 tests pass, `npm run build:safari` builds,
  no new top-level `dist/` files. ESLint shows only the two known errors
  on `main`. No iCloud ` 2.` copies were made this time.
  Also on the branch: a "📰 What's new" button that opens
  `changelog.html` (path shared with the background's update listener in
  `src/shared/extension-pages.ts`). The user asked for it because the
  changelog otherwise only opens on a version change. It started in the
  debug row and moved to the footer for every build (entry below).
  Safari testing so far (local debug build, 2026-11-28):
  - Confirmed: track genres and release themes start switched off.
  - Release themes looked all greyscale on Nevertear (llwll). Not a
    confirmed bug: the palette comes from the first parseable segment of
    RYM's own `.color_bar` (`getPaletteColor` in `release-theme/app.ts`),
    and that cover's first segment is grey. Next: try a clearly coloured
    cover, or check `ebr-release-theme` on `<html>` and
    `--ebr-release-theme-accent` in the page console.
  - YouTube autofind: works after the keyless rework (entry below).
  - Safari Spotify autofind on EPs, Various Artists and "Vol." titles:
    covered by the user's 2026-11-30 saved-cases run on every service,
    where Spotify found them. Wishlist shuffle and artist issue ratings
    work (2026-11-30).
  - The What's new button and the Safari changelog work (2026-11-30).
  - Not yet tested: the two moved settings surviving a reload (extensive
    logging, track tags' load-on-demand), track genres when on, and Tidal
    link conversion (the user said they'd test it; no result reported).
  - **Safari is currently set up to run the local build:** the App Store
    copy's appex was unregistered with `pluginkit -r` and the local
    `Debug-local` app registered. Switch back after testing with the
    `pluginkit -a`/`lsregister -f -R` steps in `CLAUDE.md`. The App Store
    copy re-registered itself within about 20 minutes on 2026-11-29 (the
    trigger is unknown), so every relaunch re-runs `pluginkit -r` on it
    and `pluginkit -a` on the local appex, then checks `pluginkit -mAvvv`.
    Offered, not answered: give the debug build its own bundle id (e.g.
    `com.EvenBetterRYM.debug`) so Safari lists it as a separate extension
    and no swapping is needed; its settings would start empty, since
    native settings are keyed by bundle id.
  Upstream v3.4.1 (`5058eb0`) merged into the branch on 2026-11-29 and
  committed after the user's Safari testing (`53e265e`; the Export fix
  below is `a1813c9`). It's more than
  fixes: a release-theme background mode (original / gradient / solid),
  track tags' genres/descriptors/both choice, discography progress's
  "exclude hidden releases", discography filters moved to
  `src/shared/discography-filters/` (with `getFilters` and
  `releases.ts`), Deezer/Tidal/search-matching fixes, and Export / Clear
  Spotify logs buttons in the popup's debug section
  (`shared/spotify-diagnostics.ts`). Resolutions:
  - The four new settings moved from `storage` onto `stored-settings`
    (release theme and track tags through a dynamic import, like the
    existing track-tags setting). The shared discography-filters file got
    the fork's `stored-settings` version plus upstream's `getFilters`; the
    module's `settings.ts` is upstream's re-export. Upstream's two new
    exclude-hidden-releases tests were rewritten for the `stored-settings`
    mock.
  - Background: upstream's `clearSpotifySearchFailures` check sits at the
    top of the fork's listener. Spotify failure logs stay in `storage`,
    since they're diagnostics, not settings.
  - Checks: Biome, `tsc`, ESLint on the changed files, 2461 tests,
    `build:safari` (no new top-level `dist/` files), debug app built.
  - "Export Spotify logs" called `browser.downloads.download`, which
    Safari doesn't have, so it showed "Could not export Spotify logs"
    (confirmed in Safari, 2026-11-29). Fix, at the user's request:
    `popup/download-text.ts` falls back to clicking a `data:` link with
    `download` set. Safari ignores `download` there and opens the log in
    a new tab, which can be saved with ⌘S; the user chose to ship it that
    way (2026-11-30). A blob link was tried and failed (the tab showed
    WebKitBlobResource error 1). The popup still says "Spotify log
    download started.". Not yet raised with kknq.
  - Safari-tested 2026-11-29/30: the user reported everything in the
    v3.4.1 list working except Export, now fixed as above. Unexplained:
    after one rebuild and relaunch, a saved Spotify log was gone ("No
    Spotify logs to export"). Unknown whether the user had clicked Clear
    or the relaunch reset `storage.local`; the user hasn't said.
  These are new features, so the next App Store version is a feature bump.
  The `/simplify` pass ran on 2026-11-30 (scope: everything since
  `2080d45`, merge edits included). The user tested it in the debug
  build (saved cases green, settings survive a reload):
  - One shared `isSafariExtension()` in `shared/utils/platform.ts`.
  - Static `stored-settings` imports in `shared/debug-settings.ts`,
    `track-tags/settings.ts` and `release-theme/settings.ts`. The lazy
    `import()` turned out not to be needed there (the suite passes
    without it).
  - The YouTube frame reply is now built by a returning helper.
  - `runCase` drops `expected` with a rest spread.

  Findings not applied are in `docs/alternatives.md` ("Simplify pass
  findings not applied").

  Then a Safari retest with the most attention on YouTube autofind. Safari currently runs the local non-debug build
  (switched 2026-11-30). Also finish the 3.4.0 "Not yet tested" list above, switch
  Safari back, merge the branch into `main`, and archive it. Optional:
  report the Safari Export bug to kknq. At submission: bump
  `MARKETING_VERSION` to 2.4 in Xcode before `npm run build:safari`, and
  set the date in `safari/changelog.html`. The App Store description needs bullets for the new
  features in the next version's staged copy (the user hasn't said whether
  to start a v2.4 copy before v2.3 clears review). Also offered, not
  answered: archiving `autofind-unvoted-links`, now merged upstream.

- Safari manifest version from Xcode (2026-11-30, committed as `9727b1b`
  on `sync-upstream-3.4.0`). Safari builds report the macOS
  `MARKETING_VERSION` (2.3 today) instead of kknq's 3.4.1; details in
  `CLAUDE.md`. Tested in Safari with local rebuilds: the update tab opened
  going from 3.4.1 to 3.5 and from 3.5 down to 2.3, so the App Store's
  3.3.0 to 2.4 drop should still show the page (a local rebuild, not an
  App Store update). Safari opens the tab when it notices the new bundle,
  before any relaunch; the earlier "no tab" runs quit Safari right after
  and lost it.

- Safari changelog and footer What's new button (2026-11-30, committed
  as `241414d` on `sync-upstream-3.4.0`; the user tested the release
  build in Safari and everything looked good). Upstream's
  changelog numbers versions 3.x while the App Store app is 2.x, so the
  Safari build now ships `safari/changelog.html` instead (how it's swapped
  in is in `CLAUDE.md`). The user chose a page in kknq's fuller style over
  one generated from `whats-new.txt`, starting at 2.4 only, no backfill.
  2.4's entries are kknq's 3.4.0/3.4.1 entries minus what 2.3 already
  shipped (checked against 2.3's `whats-new.txt` and the upstream commits
  after `app-store-v2.3-submission`), plus keyless YouTube, the Spotify
  log export and the button. Reworded to a neutral voice; images still
  load from kknq's femboy.beauty host. Date says "Not yet released".
  The What's new button moved from the debug row to the footer (all
  builds), and the footer's GitHub link now points at the fork (the user
  agreed, 2026-11-30). The fork had GitHub Issues turned off (GitHub's
  default for forks), so the App Store Support URL led nowhere; enabled
  at the user's request on 2026-11-30 (the issues page now loads). The user
  was advised to keep Donate (kknq's Ko-fi), no decision yet. Checked: Biome, tsc, ESLint, popup
  tests pass; `npm run build` keeps kknq's page, `build:safari` ships the
  Safari one, no new top-level `dist/` files. Local rebuilds open the
  page on their own (version entry above); a real App Store update is
  still unconfirmed. Rejected changelog designs are in
  `docs/alternatives.md` ("Safari changelog versions").

- Keyless YouTube autofind for Safari (2026-11-29, works in Safari,
  committed on `sync-upstream-3.4.0`). After kknq pointed out upstream never hits the Data API's
  100-searches-a-day limit (shared by every App Store user), YouTube
  search went back to upstream's page scrape, routed on Safari through a
  hidden youtube.com frame. How it works and why each piece is needed:
  `CLAUDE.md`'s streaming services section. Confirmed in Safari: the
  saved-cases run found a video for 24 of 25 releases with no redirects
  (Monnom Black's matched the import panel's `uv4hl-Q6O9Q`); "!!! – !!!"
  found none. Tests: `youtube-search/messages.test.ts`,
  `youtube/results-page.test.ts`; `volume-search.test.ts` gained a
  `webextension-polyfill` mock. The user confirmed the searches didn't land
  in their YouTube history (the frame sends cookies). Rejected
  alternatives are in `docs/alternatives.md` ("YouTube autofind in
  Safari"). Open: App Store users who decline youtube.com for the
  extension get a timeout error that tells them to allow it; nothing
  falls back for them.

- Saved autofind cases panel (2026-11-29). Committed on
  `sync-upstream-3.4.0`; the user confirmed the panel works in Safari.
  Only YouTube-only runs so far (24 of 25 found a video, all still
  unchecked; "!!! – !!!" found none). DJ Sharpnel – Yonderdome Decade was
  added as a `dj mix` case (user, 2026-11-29); YouTube has several uploads
  of it, so it has no single expected YouTube link. The `todo.md` item's first
  half: a "Saved autofind cases" section on the import-check page.
  - `import-check/autofind-cases.ts`: the case list (artist, optional
    alias, title, release type, per-service `expected` link, or `null` for
    "not on this service"; a missing service means unchecked). Seeded with
    the pool from the tests and the panel. Only Monnom Black has checked
    links (Apple Music, Bandcamp, Qobuz, Spotify, from `import-panel.tsx`).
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
  upstream sync through #237, submitted (in review as of 2026-11-26) and tagged
  `app-store-v2.3-submission` on `9d507c7`. Writeup:
  `docs/archive/app-store-v2.3-submission-2026-11.md`.
