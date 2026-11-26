# Plan / open work

- App Store v2.3 (build 16), started 2026-11-26 to ship the voted-down
  autofind and the upstream sync through #237 (`main` `c8b0d9a`). v2.2
  was live by 2026-11-17, so What's New covers only what's new since v2.2
  (`git log app-store-v2.2-submission..main`). Upstream hasn't released
  3.4.0 yet (`package.json` still reads 3.3.0, `changelog.html` unchanged),
  so the upstream notes come from PRs #221 to #237 and the new
  `pages.ts` hints. Draft: `app store submission stuff/v2.3/whats-new.txt`
  (staging folder, gitignored like v2.2's). Leads with the autofind change,
  since v2.2's notes promised a search whenever no link was upvoted. Left
  out: the popup regrouping and the tokenizer's internal changes. The
  Discogs carousel line ("releases without cover art") is inferred from
  `6694e1d` making `initialImage` optional, not checked in Safari. The
  Xcode project is bumped to 2.3 (build 16), not yet committed. `dist/`'s
  top-level files still match the Xcode references, so nothing new to
  bundle. Still to do: the user reviews the draft; commit and push both
  repos; `npm run build:safari`, then archive in Xcode (afterwards check
  `pluginkit` for the archive's temporary copy, see `CLAUDE.md`); submit;
  tag `app-store-v2.3-submission` on the submitted `main` commit and push
  the tag; promote the notes to the top-level `whats-new.txt`; record the
  submission in `CLAUDE.md`'s "Shipped versions".

- Upstream PR #218 (kknq's repo), "feat: autofind links when RYM's links
  are voted down", from branch `autofind-unvoted-links` (pushed to
  `origin`), opened 2026-11-14. Waiting on kknq's review; mergeable as of
  2026-11-26. Commits: `7be8bdc` (search when no link is upvoted), `af87697`
  (off switch), `8fcc689` (hide voted-down links), `7da623f` (narrows it all
  to voted-down links, as the user and kknq agreed on 2026-11-26), and
  `d043ea0`, a merge of `upstream/main` through #237 that fixed GitHub's
  conflict (an import in `use-page-data.ts`). The user chose merging over
  rebasing, since rebasing needs a force-push and kknq merges `main` into
  their own branches too. The description suggests squashing on merge.
  The branch itself wasn't run in Safari; the same code was tested from the
  fork (`main` `f592956`). If kknq asks for changes, make them on that
  branch (see `CLAUDE.md`, "Preparing an upstream PR") and port them back.
  How it works now:
  - A service is searched again only when every RYM link for it scores
    below zero in the user's region for that service
    (`getServicesWithOnlyDownvotedLinks` →
    `PageData.servicesWithOnlyDownvotedLinks`). Unvoted and tied links are
    kept.
  - Found: the autofound link. Nothing found: the not-found icon. A search
    that throws keeps RYM's link (carried over; the user didn't object).
  - One "Link checks" checkbox, `StreamLinkSettings.searchDownvotedLinks`
    (default on; anything but `false` reads as on). When off, `StreamLinks`
    passes `skipLinkVotes`, so no votes load. The earlier
    `searchUnvotedLinks`/`hideDownvotedLinks` keys never shipped (v2.2
    predates them), so no migration.
  - Still open: whether the extension's link choice (kknq's `getLinkData`)
    differs from RYM's own buttons. On the beansclub page, compare with
    the extension off and run
    `JSON.parse(document.querySelector('#media_link_button_container_top').dataset.links).applemusic`.
  Full history: `docs/archive/app-store-v2.2-and-vote-autofind-2026-11.md`.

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
