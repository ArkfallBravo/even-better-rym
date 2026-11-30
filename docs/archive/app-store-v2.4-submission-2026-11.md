# App Store v2.4: upstream 3.4.0/3.4.1, keyless YouTube, Safari changelog (2026-11-28 to 2026-11-30)

Submitted to App Store review on 2026-11-30 as v2.4 (build 17), tagged
`app-store-v2.4-submission` on `763ced7`. `main` was fast-forwarded to the
branch (`sync-upstream-3.4.0`, archived under `refs/archive/`) the same
day; the Xcode repo's bump is `294f6df`. Follow-ups still open are in
`docs/plan.md` ("v2.4 follow-ups").

The entries below are the plan doc's text at submission time.

- Upstream sync to v3.4.0 (`upstream/main` `b304af5`, 2026-11-28), on
  branch `sync-upstream-3.4.0` from `main` `785973e`. Committed on that
  branch (first as a checkpoint on 2026-11-29), fully Safari-tested,
  fast-forwarded into `main` on 2026-11-30 and shipped as v2.4. Brings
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
  - Also working (2026-11-30): the moved settings survive a reload
    (checked after the simplify pass), track genres when on, and Tidal
    link conversion. Nothing on the 3.4.0 list is left untested.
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

  The post-simplify Safari retest passed (saved cases green, YouTube
  included). v2.4 (build 17) was submitted on 2026-11-30 (see `CLAUDE.md`).
  After archiving, Safari's only registered copy is the App Store one
  (2.3 until 2.4 is approved); the archive's stale registration was
  removed again.

  Next:
  - When 2.4 is live, check that updating from the App Store opens the
    changelog tab (the first real 3.3.0 to 2.4 drop).
  - Optional: report the Safari Export bug to kknq.
  - Offered, not answered: archiving `autofind-unvoted-links`, now
    merged upstream.

- Safari manifest version from Xcode (2026-11-30, committed as `9727b1b`
  on `sync-upstream-3.4.0`). Safari builds report the macOS
  `MARKETING_VERSION` (2.4 since the submission) instead of kknq's 3.4.1; details in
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

