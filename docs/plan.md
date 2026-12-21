# Plan / open work

- v2.6 follow-ups (submitted 2026-12-14; the full writeup is in
  `docs/archive/app-store-v2.6-submission-2026-12.md`).
  - When 2.6 is live (check with the iTunes lookup in `CLAUDE.md`), record
    it in `CLAUDE.md`'s "Shipped versions", and watch whether the update
    from 2.5 opened the changelog tab (never confirmed for 2.4 or 2.5;
    the user didn't notice for 2.4).
  - The user switches Safari back to the App Store copy (untick DEBUG), or
    stays on DEBUG until 2.6 is live, since 2.5 finds no Bandcamp links.

- Branch and leftover cleanup, waiting on the user:
  - GitHub also has `timeline-integration` (last commit 2026-03-11,
    "update modules folder"), which has no local branch; not looked into.
  - iCloud ` 2` copies still around: `.git/index 2` to `8` (old copies of
    git's index, ignored by git) and a few differing `node_modules` copies
    (`npm ci` would clear those). None are left under `src/`.

- v2.4 leftovers (the full writeup is in
  `docs/archive/app-store-v2.4-submission-2026-11.md`).
  - Not decided by the user: report the Safari Export bug to kknq.
  - Unexplained, not followed up:
    - Release themes looked all greyscale on Nevertear (llwll). Likely
      that cover's first `.color_bar` segment; try a clearly coloured
      cover.
    - A saved Spotify log vanished after one relaunch.
  - Open design gap: App Store users who decline youtube.com for the
    extension get a timeout error telling them to allow it, and nothing
    falls back.

- Upstream sync of #300 and #301 (2026-12-19), on `main` since 2026-12-21.
  #300 fixes Beatport imports; #301 reworks how track tags classify scenes
  and movements and adds a "Display scenes and movements" setting.
  - Git merged cleanly but left the new setting calling `storage`, which
    the fork's `track-tags/settings.ts` doesn't import. It now uses
    `stored-settings`.
  - The user tested in Safari: Beatport import, the setting surviving a
    relaunch, genres on song pages, guest tracks, Indus Bonze, and the
    setting itself on PVA's BLUSH (`/release/album/pva/blush/`): Windmill
    Scene, only a scene, shows on track 2 with it on and not with it off.
  - A tag with both a genre and Scenes & Movements as parents (Dariacore
    on leroy's Grave Robbing) always counts as a genre, so the setting
    doesn't affect it. The user's idea: show scenes in a third row, as
    RYM's release page does. Raise with kknq first (track tags are his
    module); a draft issue was written 2026-12-21, and the user is posting
    it on kknq's repo themselves. The user agreed that
    listing Dariacore in the scenes row too would disagree with RYM's
    release page, which lists it only under Genres.
- Generalizing the title fix to other services:
  - kknq PR #309, opened 2026-12-21, waiting on his review: branch
    `fix/translated-titles` (pushed to `origin`) in the worktree
    `prototypes/upstream-titles`, one commit (`1452844`) on `upstream/main`.
    PR text in `prototypes/upstream-titles-pr-body.md`. The user chose to
    leave Spotify's page reader marked as unit-tested only.
    Once kknq merges or closes it: archive the branch (and push the
    archive ref), and remove the worktree with `git worktree remove`.
    Ported by applying the fork's diff to the files that matched upstream
    exactly before the title work; `musicbrainz.ts` took only the title
    hunks (no Retry-After, decline count or contact link); Spotify's check
    was hand-ported into upstream's inline `read-results.ts` matcher, since
    `title-match.ts` and `spotify-api-search.ts` are fork-only. That page
    reader has never run in a browser (Safari uses the Web API path).
  - Spotify and Qobuz done 2026-12-21 and confirmed in Safari: Spotify
    finds Indus Bonze; Qobuz finds Oxxxymiron's `Горгород` searched as
    `Горгород (Gorgorod)` in the debug panel (Qobuz doesn't seem to have
    Indus Bonze). Spotify's `matchTitle` returns "alternate", ranked after
    "edition" (`getFallbackUrl` in `title-match.ts`). Safari's Spotify
    search goes through the Web API (`background/spotify-api-search.ts`),
    not the page reader (`read-results.ts`, Chrome/Firefox); the first
    build changed only the page reader, so Safari found nothing. Both use
    the ranking now. Spotify has the album as `土着 (Dotyaku)` (2016, per a
    web search); whether it's on Qobuz is unknown. Qobuz takes it only after every exact match from
    both its queries, and only when the card shows a matching artist.
  - MusicBrainz lookup done 2026-12-21 and committed **untested in
    Safari** (the user's call: neither of us knew a suitable album; see
    `todo.md`). `getTitlesWithoutTranslation` (`search-matching.ts`) lists the
    shorter titles (`土着:Dotyaku` for `土着:Dotyaku (Native)`; both halves of
    `Горгород (Gorgorod)`), and `isAlternateSearchTitle` now uses it. The
    lookup adds them as extra OR terms in its one search (a phrase search
    likely needs every word, so the full title alone wouldn't return the
    shorter one; inferred, not tested), and `findMatchingReleases` takes
    them last. Change to the rule: a title in one script with a translation
    in another now compares ignoring punctuation, like the mixed-script
    case already did. Only a side effect of sharing one comparison;
    the user chose to keep it (2026-12-21).
  - Offered and agreed in outline: add `isAlternateSearchTitle` to
    Spotify, Qobuz and the MusicBrainz lookup, test in Safari, and port the
    title work to a kknq PR. Unchecked: whether Spotify and Qobuz return an
    album when the query includes the translation.
    State per service: every service already retries the localized title;
    Apple Music, Deezer and Tidal also ignore a translation. SoundCloud and
    YouTube take the top result without a title check, so they don't need
    it. Add the rule as each service's last resort, so exact matches win.
    For the PR, kknq has no `spotify-search/title-match.ts` (find where his
    code matches Spotify titles), his `musicbrainz.ts` lacks our
    Retry-After wait, decline count and contact link, and the saved cases
    and docs stay out.

- Autofind for translated and localized titles (2026-12-19). On `main`;
  the user confirmed it works in Safari with the DEBUG copy (2026-12-21).
  - Cause: Apple Music lists Indus Bonze's `土着:Dotyaku (Native)` (RYM's
    title) as `土着 (Dotyaku)`. Apple's search returned it as the only
    result, but the title check rejected it.
  - Fix: `isAlternateSearchTitle` drops a trailing Latin-script bracket
    when the title before it already mixes scripts, then compares ignoring
    punctuation. Brackets with an edition word (`EDITION_WORDS`: live,
    remix, deluxe...), a digit or a Roman numeral don't count. Apple Music now uses this function as
    its last resort; Deezer and Tidal already did.
  - RYM's DOM doesn't mark "(Native)" as a translation: it's plain text in
    both `.album_title` and `meta[itemprop=name]`. A real localized title is
    a separate `<span>` inside `.album_title`, read by `getReleaseTitleData`.
  - `getTitleAlias` (`use-page-data.ts`) passes that other title as
    `titleAlias`. `withTitleAlias` retries a service with it only after
    every artist name misses; MusicBrainz gets both titles in one query.
  - Unchecked: what the `meta` tag holds on a release with a localized
    title. The code works with either title there. A userscript that
    replaces `.album_title`'s contents just means no `titleAlias`.

- App Store v2.7 (started 2026-12-19): the title fix above plus the #300
  and #301 sync. First planned as 2.6.1; the user chose 2.7 because #301
  adds a setting. The Xcode `MARKETING_VERSION` is 2.7.
  - The user is leaning towards waiting for 2.6 to go live rather than
    pulling it from review, because reviews have been slow. 2.5 was still
    live on 2026-12-21. If 2.6 is pulled after all, 2.7's notes must also
    cover 2.6's changes.
  - The user decided (2026-12-21) to write 2.7's docs only when it's about
    to be submitted, since it's unclear when 2.6 will clear review. At
    that point, check the live version first (iTunes lookup), then:
    - Write `app_store_submission_stuff/v2.7/`: copy 2.6's description
      (add the "Display scenes and movements" setting if the track tags
      bullet needs it) and a fresh `whats-new.txt`.
    - Add a 2.7 section to `safari/changelog.html`, dated the day it's
      sent. If 2.6 went live, 2.7 covers: autofind finding titles without
      RYM's translation (Apple Music, Spotify, Qobuz, Bandcamp through
      MusicBrainz) and localized titles; the Beatport import fix (#300);
      the scenes and movements setting, guest-artist tracks and
      two-parent tags like Dariacore in track tags (#301).
    - Raise the build number (still 21, same as 2.6), run
      `npm run build:safari` (`dist/` holds a debug build), archive, check
      the archive against `dist/`, upload, then push and tag.

- Saved autofind cases panel (2026-11-29). On `main` since v2.4; the user
  confirmed the panel works in Safari. It was run on every service on
  2026-11-30 and 2026-12-07 (2026-12-07's results are in
  `docs/archive/app-store-v2.5-submission-2026-12.md`), and for Bandcamp
  alone on 2026-12-08 and 2026-12-14 (`docs/archive/app-store-v2.6-submission-2026-12.md`).
  It's the `todo.md` item's first half: a "Saved autofind cases" section on
  the import-check page.
  - `import-check/autofind-cases.ts`: the case list (artist, optional
    alias, title, release type, per-service `expected` link, or `null` for
    "not on this service"; a missing service means unchecked). Seeded with
    the pool from the tests and the panel. Checked by
    hand so far: Monnom Black (Apple Music, Bandcamp, Qobuz, SoundCloud,
    Spotify), Bandcamp links for six more cases (2026-12-08), and
    Vertigoaway's Apple Music link. The other results are unchecked. DJ
    Sharpnel's Yonderdome Decade has several YouTube uploads, so it has no
    single expected YouTube link.
    Monnom Black's YouTube import link is a video picked for the import check, not
    necessarily autofind's answer, so it was left out.
  - `autofind-verdict.ts`: `judgeResult` gives PASS / WRONG LINK / MISSED
    for checked services and FOUND / NOT FOUND (unchecked) otherwise.
    `getLinkIdentity` compares host (minus `www.`/`open.`/`listen.`/
    `music.`/`m.`) plus the last path segment or `v`/`list` parameter, so
    Apple Music regions and Qobuz's `open.` vs locale URLs match; Bandcamp
    keeps its artist subdomain and SoundCloud its full path.
  - `search-cache.ts`: "Run all" first removes every cached search from
    `storage.local`: the `-search` and `-search-vN` keys, the 7-day
    `bandcamp-musicbrainz-v1` results and the note that Bandcamp is
    blocked. `musicbrainz.ts` also keeps lookups in memory until the page
    is reloaded.
  - Cases run one at a time, services in parallel, with no pause between
    cases. Every service starts ticked. "Copy results" copies
    `{errors, declinedRequests, cases: {case: {service: "link or none
    (time, declined)"}}}` for pasting back.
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
  bundle ID and the rewritten privacy policy; live since 2026-12-07, tagged
  `app-store-v2.5-submission` on `4a11558`. Writeup:
  `docs/archive/app-store-v2.5-submission-2026-12.md`.
- App Store v2.6 (build 21, 2026-12-14): Bandcamp links through
  MusicBrainz (the pulled 2.5.1) plus kknq's #295 improvements, ignoring
  unrated tracks, the host-permission timing; submitted and tagged
  `app-store-v2.6-submission` on `8efd46c`. Writeup:
  `docs/archive/app-store-v2.6-submission-2026-12.md`.
