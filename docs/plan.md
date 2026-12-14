# Plan / open work

- v2.6 follow-ups (submitted 2026-12-14; the full writeup is in
  `docs/archive/app-store-v2.6-submission-2026-12.md`).
  - When 2.6 is live (check with the iTunes lookup in `CLAUDE.md`), record
    it in `CLAUDE.md`'s "Shipped versions", and watch whether the update
    from 2.5 opened the changelog tab.
  - The user switches Safari back to the App Store copy (untick DEBUG), or
    stays on DEBUG until 2.6 is live, since 2.5 finds no Bandcamp links.
  - `src/modules/import-check/discogs-check 2.ts` is a stale iCloud copy,
    safe to delete; offered, the user hasn't answered.

- v2.5 follow-ups (submitted 2026-12-07; the full writeup is in
  `docs/archive/app-store-v2.5-submission-2026-12.md`).
  - Pushed 2026-12-07: `main`, the `app-store-v2.5-submission` tag (the
    user ran both pushes), and the Xcode repo's `master`. Later docs
    commits on `main` may still be unpushed; check `git status -sb`.
  - Branch cleanup (2026-12-07, user's request): six finished branches
    archived (listed in `CLAUDE.md`), all `refs/archive/*` pushed to
    GitHub, where they're kept but not listed, and the 14 GitHub branch
    copies of archived branches deleted (details in `CLAUDE.md`). Open,
    waiting on the user:
    - Archive `windows-shortcut-modifier` (2 unmerged commits: Alt instead
      of Control for chart shortcuts on non-Mac; possibly moot since
      shortcuts became customizable, unchecked) and
      `enhancing-chart-search-panel` (an unfinished, never-merged
      chart-filter-textfields module from May)? Both are the user's call.
    - GitHub also has `timeline-integration` (last commit 2026-03-11,
      "update modules folder"), which has no local branch; not looked into.
  - The 29 iCloud ` 2` copies from after the 2026-12-07 commits: the user
    ran the cleaner on the whole repo on 2026-12-09, deleting the 28
    identical ones. `src/modules/import-check/discogs-check 2.ts` was kept
    because it differs: it's a 2026-12-07 snapshot from before the
    simplify pass moved `toSearchResult` into `search-check.ts`, so
    nothing in it is newer. Also kept: `.git/index 2`–`8` (old iCloud
    copies of git's index, Aug–Dec, ignored by git) and a few differing
    `node_modules` copies (`npm ci` would clear those).
  - The user switches Safari back to the App Store copy (untick the DEBUG
    extension, tick the App Store one in Safari → Settings → Extensions).
  - When 2.5 is live (check with the iTunes lookup in `CLAUDE.md`), record
    it in `CLAUDE.md`'s "Shipped versions", and watch whether the App
    Store update opens the changelog tab (never confirmed for 2.4).

- v2.4 follow-ups (submitted 2026-11-30, live 2026-12-01; the full
  writeup is in `docs/archive/app-store-v2.4-submission-2026-11.md`).
  - Whether the App Store update to 2.4 opened the changelog tab is
    unknown (the user didn't notice, 2026-12-07); watched for on the 2.5
    update instead (v2.5 follow-ups above).
  - Donate stays in the popup footer (the user's 2026-12-07 footer rows
    keep it).
  - Open, not decided by the user:
    - report the Safari Export bug to kknq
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
  2026-11-30 and 2026-12-07 (2026-12-07's results are in
  `docs/archive/app-store-v2.5-submission-2026-12.md`); apart from Monnom
  Black and Vertigoaway's Apple Music link, results are still unchecked. DJ Sharpnel – Yonderdome Decade was
  added as a `dj mix` case (user, 2026-11-29); YouTube has several uploads
  of it, so it has no single expected YouTube link. The `todo.md` item's first
  half: a "Saved autofind cases" section on the import-check page.
  - `import-check/autofind-cases.ts`: the case list (artist, optional
    alias, title, release type, per-service `expected` link, or `null` for
    "not on this service"; a missing service means unchecked). Seeded with
    the pool from the tests and the panel. Only Monnom Black has checked
    links (Apple Music, Bandcamp, Qobuz, SoundCloud, Spotify; Qobuz and
    SoundCloud were corrected to the first volume on 2026-12-07), plus
    Vertigoaway's Apple Music link (added 2026-12-07).
    Its YouTube import link is a video picked for the import check, not
    necessarily autofind's answer, so it was left out.
  - `autofind-verdict.ts`: `judgeResult` gives PASS / WRONG LINK / MISSED
    for checked services and FOUND / NOT FOUND (unchecked) otherwise.
    `getLinkIdentity` compares host (minus `www.`/`open.`/`listen.`/
    `music.`/`m.`) plus the last path segment or `v`/`list` parameter, so
    Apple Music regions and Qobuz's `open.` vs locale URLs match; Bandcamp
    keeps its artist subdomain and SoundCloud its full path.
  - `search-cache.ts`: "Run all" first removes every `["<name>-search", …]`
    or versioned `["<name>-search-vN", …]` key from `storage.local` (every
    service's search is `withCache`-wrapped since the 3.4.x syncs), so
    results aren't an hour stale.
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
  open. One data point (2026-12-07): an unsigned Release build of the app
  had both the generated keys (`ITSAppUsesNonExemptEncryption`, bundle ID)
  and the hand-written `macOS (App)/Info.plist`'s
  `SFSafariWebExtensionConverterVersion` in its Info.plist. So Xcode
  merges the two files rather than one replacing the other, which makes
  the combination less harmful than the "conflicting" wording above
  suggests. What wrote the stray copy is still unexplained.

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
- App Store v2.5 (build 18, 2026-12-07): upstream 3.4.2, Discogs working
  again with the app's own key, the debug Discogs panel, separate Debug
  bundle ID and the rewritten privacy policy; submitted and tagged
  `app-store-v2.5-submission` on `4a11558`. Writeup:
  `docs/archive/app-store-v2.5-submission-2026-12.md`.
- App Store v2.6 (build 21, 2026-12-14): Bandcamp links through
  MusicBrainz (the pulled 2.5.1) plus kknq's #295 improvements, ignoring
  unrated tracks, the host-permission timing; submitted and tagged
  `app-store-v2.6-submission` on `8efd46c`. Writeup:
  `docs/archive/app-store-v2.6-submission-2026-12.md`.
