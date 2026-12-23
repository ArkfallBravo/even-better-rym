# Plan / open work

- v2.6 follow-ups (submitted 2026-12-14; the full writeup is in
  `docs/archive/app-store-v2.6-submission-2026-12.md`).
  - 2.6 was approved 2026-12-21 and goes live at 10 am Eastern on
    2026-12-22. Watch whether the update from 2.5 opened the changelog
    tab (never confirmed for 2.4 or 2.5; the user didn't notice for 2.4).
  - The user can switch Safari back to the App Store copy (untick DEBUG)
    once 2.6 is out.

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
    it on kknq's repo themselves. (Also listing two-parent tags in the
    scenes row was considered and not favoured; see `alternatives.md`.)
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
    web search); whether it's on Qobuz is unknown. Qobuz takes it only
    after every exact match from both its queries, and only when the card
    shows a matching artist.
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
  - Every service that checks titles now has the rule as its last resort
    (Apple Music, Spotify, Qobuz, Deezer, Tidal, MusicBrainz). SoundCloud
    and YouTube take the top result without a title check, so they don't
    need it. Spotify's and Qobuz's own searches do return the album when
    the query includes the translation (Indus Bonze, `Горгород (Gorgorod)`).

- Apple Music autofind for three or more artists (2026-12-23). On `main`,
  not yet released; the user confirmed it works in Safari.
  - Cause: RYM's artists are joined as `A & B & C`, but Apple writes
    `A, C & B`, and `matchesArtistCollaboration` split names only on
    " & ". So no credit Apple writes with a comma could match, in any
    order (Reports From the Abyss, Access to Arasaka / Erode / Dirk Geiger).
  - Fix: split both credits on ", " as well. Every artist must still be
    present. A name with its own comma ("Tyler, The Creator") still
    matches, since both sides split the same way.
  - Only Apple Music's search uses this function. The function is kknq's,
    so the fix could go upstream.

- Autofind for translated and localized titles (2026-12-19). On `main`;
  the user confirmed it works in Safari with the DEBUG copy (2026-12-21).
  - Cause: Apple Music lists Indus Bonze's `土着:Dotyaku (Native)` (RYM's
    title) as `土着 (Dotyaku)`. Apple's search returned it as the only
    result, but the title check rejected it.
  - Fix: a trailing Latin-script bracket counts as a translation when the
    title before it already mixes scripts, unless it has an edition word
    (`EDITION_WORDS`: live, remix, deluxe...), a digit or a Roman numeral.
    The rule is now `getTitlesWithoutTranslation`, which
    `isAlternateSearchTitle` uses (see the section above).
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
  adds a setting. Upstream had nothing past #301 on 2026-12-22.
  - Prepared 2026-12-22, after 2.6 was approved: `app_store_submission_stuff/v2.7/`
    (description with the scenes setting in the track tags bullet, fresh
    `whats-new.txt`), a 2.7 section in `safari/changelog.html` dated
    22 December 2026, build 22 (later 23; `MARKETING_VERSION` 2.7), and
    a release `npm run build:safari` (manifest 2.7, no debug page).
  - The 09:11 archive (build 22) matched `dist/`, but its upload failed
    with error 90061: App Store Connect said build 22 was already uploaded,
    though its own check for a 2.7 (22) build found none before the upload
    (Xcode's distribution log in `$TMPDIR`). Cause not found. Raised to
    build 23 (Xcode repo); the extension files are unchanged, so no
    `build:safari` rerun. Tagged `app-store-v2.7-submission` on `4515986`.
  - The 09:26 archive (2.7, build 23) matches `dist/`; its stale
    `ArchiveIntermediates` registration was removed. Uploaded and
    submitted for review on 2026-12-22.
  - Next: once it's live (iTunes lookup), record it in `CLAUDE.md`'s
    "Shipped versions" and move this item to `docs/archive/`.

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
- Xcode "Update to recommended settings" checkpoint (2026-08-14): the
  history; its two open questions are in `todo.md`. Writeup:
  `docs/archive/xcode-recommended-settings-checkpoint-2026-08.md`.
