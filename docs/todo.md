# Todo

- Keep iCloud's duplicate files out of the shipped bundle. iCloud copies
  `dist/` files that a build rewrites while it's syncing (`main 2.js`,
  `index-XPtd7CBR 2.js`): about 40 to 80 reappear 20 to 60 s after
  `npm run build:safari` (watched 2026-12-08), some stale. Xcode bundles
  the whole folder, so the 2.1 to 2.4 archives shipped 41 to 76 of them
  (approved anyway), 2.5's had none, and the first 2.5.1 archive had 35.
  Until fixed, run `prototypes/icloud-dupes/clean-dist-duplicates.sh dist
  300` after `build:safari` and archive once it reports no copies: it
  moves to the Trash (`mv`, so Finder's Put Back doesn't know where they
  came from) only copies byte-identical to their original (`cmp`), keeps
  and lists the rest, and skips `.git` and `node_modules`. On 2026-12-08 all 82 copies were identical.
  On 2026-12-14 it kept 42 that differed: stale loaders (`main 2.js`)
  from an earlier debug build, naming scripts that no longer exist. They
  were moved to the Trash by hand after checking nothing referenced them,
  so expect this when a release build follows a debug one. The
  user wants any automatic version event-driven, not polling: run on new
  files only. `fswatch` (Homebrew, not installed) as a LaunchAgent with
  install/uninstall scripts was offered for the whole repo; the user said
  "maybe later" (2026-12-08). launchd's own `WatchPaths` isn't recursive,
  so it would miss copies in subfolders. Lasting fix: build somewhere iCloud doesn't
  sync (e.g. a `dist.nosync` output the Xcode references point at).

- Move `shared/artist-discography.ts`'s Retry-After parser `retryAt` onto
  `parseRetryAfterMs` (`shared/utils/http-error.ts`, reads seconds or a
  date), keeping its 1-minute floor and 5-minute default. It's kknq's code,
  so ask before touching. Spotify's `retryAtFrom` already uses it.

- Bring the user's "Click on track or album name to google it" userscript
  into the extension as a feature (user, 2026-12-08). The user found a
  Bandcamp link autofind misses (Melting Pot Records' "The Reckoning EP")
  by googling the release with it and taking the first Bandcamp result.
  Click-only: the user opens the search, so it isn't automated searching
  (automating it was ruled out as breaking Google's terms). Two UI ideas,
  undecided: a magnifying-glass button in the streaming-links bar that
  searches the album, or making the release title itself the search link
  (as the userscript does; it also covers track names). The script lives
  in the user's `../Userscripts` repo (installed copy: the `BACKUP COPY`
  version, see `CLAUDE.md`); read it before designing. It edits
  `.album_title`, which once deleted the `[AlbumNNN]` box and can hide
  the reference-link buttons, so a built-in version should leave the
  title's text nodes intact. A new click-only request to Google means a
  privacy-policy line. Needs a `PageKey` toggle like other modules.

- Verify in Safari that Bandcamp autofind finds an album through
  MusicBrainz when RYM's title has a translation the store leaves out
  (committed untested 2026-12-21; only the unit tests cover it). Needs an
  album on Bandcamp, listed on MusicBrainz with that Bandcamp link, whose
  RYM title is like `土着:Dotyaku (Native)` or `Горгород (Gorgorod)`. When one
  turns up, add it to `autofind-cases.ts` with its Bandcamp link and run
  it from the debug panel. Also unchecked: whether MusicBrainz's phrase
  search for the full title would already have found the shorter one.

- Find why Apple Music autofind misses every Vertigoaway release (user,
  2026-12-07). Their Wavelength of My Energy is a saved case in
  `import-check/autofind-cases.ts` with the expected Apple Music link.
  The debug panel's saved-cases run found that exact link (2026-12-07), so
  the search itself works with the case's artist/title; compare with what
  the RYM release page passes (artist name, title, release type).

- Saved autofind cases, shared by vitest and the import-check panel
  (decided 2026-11-29). The user sends release links over time. For each,
  run every `SEARCHABLES` service's search, record the responses as offline
  fixtures, and report any service that found nothing or something
  doubtful; the user then checks that service by hand. Each case stores,
  per service, the expected URL or "none". A release that isn't on a
  service stays as a "none" case, since it catches confident wrong
  matches. Leave a service out of a case only when there's no single
  right answer (e.g. only a remaster exists). The normal suite runs the
  cases offline against the fixtures. A new "Saved autofind cases" section
  on the import-check page runs them all live in Safari and marks each
  pass/fail; it should skip the 1-hour `withCache` cache so a re-run after
  a fix isn't stale. Wanted: EP, Various Artists and "Vol." titles, plus
  should-find-nothing cases. The panel half is built and the pool lives
  in `import-check/autofind-cases.ts` (status in `plan.md`). Left:
  - Add two cases from the 2.6 check (2026-12-14): Iridal – The
    Underground Hell Road (Bandcamp:
    `iridal.bandcamp.com/album/the-underground-hell-road`, found on the
    real RYM page), and Cement Tea & Clyme – Les Catacombes
    (`clandestinerecords.bandcamp.com/album/les-catacombes` exists, but
    MusicBrainz doesn't have the release, so autofind misses it until
    someone adds it there).
  - Confirm on RYM the cases marked unconfirmed there: King Dude & Chelsea
    Wolfe's title and type, Ryuichi Sakamoto's artist vs alias, NØ MAN –
    Café / Déjà Vu's type, DJ Sharpnel's title punctuation, Devil May Cry
    5's full title (taken from its URL), and whether MJ
    Lenderman – Separate Ways and DIIV – ZIRP! exist (YouTube "found" a
    video for both, which proves nothing, since it returns its top hit).
  - Run every service, have the user check each result by hand, and fill
    in `expected`.
  - Then record the offline fixtures.

- Check whether the extension's link choice (kknq's `getLinkData`)
  differs from RYM's own buttons. On the beansclub page, compare with
  the extension off and run
  `JSON.parse(document.querySelector('#media_link_button_container_top').dataset.links).applemusic`.
  Carried over from PR #218, merged upstream on 2026-11-27.

- Check in the App Store copy that the toolbar icon turns green on RYM
  release pages and red with all release features off. The fix shipped in
  v2.1 (the `setIcon` crash kept it purple before), but nobody recorded
  checking it there.

- Prototype a Safari end-to-end check of the debug panel's search
  (autofind) results, decided 2026-11-10 after Spotify autofind turned out
  to have been broken in Safari since v2.0 with no test catching it. Unit
  tests can't: vitest has no Safari engine, extension runtime or real
  network headers. Base it on `e2e/import-check.mjs` (Selenium +
  `safaridriver`, `npm run test:e2e:safari`), but drive the import-check
  page instead of RYM's Import form, which Cloudflare blocks under
  automation. Unchecked: whether a `safaridriver` session can open a
  `safari-web-extension://` page, and whether the hidden Spotify frame
  behaves the same under automation. The page URL has the per-install
  extension UUID, so take it from config (like `e2e/urls.json`). It hits
  live services, so it's a manual pre-release check, not part of
  `npm test`.

- Follow-ups the 2026-10-02 `/simplify` pass (`4e319a7`) skipped. None
  are urgent:
  - The artist-link picker loads RYM's search frame up to three times per
    artist: `openShortcut`, then `prefillArtistSearch` resetting
    `frame.src`, then the form submit. Waiting for `openShortcut`'s own
    load, or loading the results URL directly, would save one or two page
    requests. Skipped because it could cause a timing bug in the popup;
    needs a Safari test.
  - `tokenize.ts` defines "emoticon" two ways: the tokenizer's anchored
    `EMOTICON_REGEX` versus `splitPhrases`' `matchEmoticonAt`, which also
    requires whitespace or the start of the text before it (":P" right
    after "(" counts for one, not the other). Unifying them changes
    behavior.
  - The "switch to advanced, write `#track_advanced`, switch back"
    sequence exists three times: the fork's `showAdvancedTracklist`/
    `showSimpleTracklist` (used by the picker), kknq's `fillers.ts`, and
    kknq's `tracklist-controls.tsx`, which calls `.click()` directly.
    `fillers.ts`' comment says CSP blocks that. Sharing one helper means
    touching kknq's code, so ask first.
    Since the v3.1.0 sync the fork uses upstream's shared
    `editAdvancedTracklist` (`utils/simple-tracklist.ts`) for the picker and
    `fillTracks`; kknq's `tracklist-controls.tsx` is the copy left, and it
    still clicks the switch buttons directly.
  - kknq's `arrayToArtists` (`shared/utils/string.ts`) mutates its input
    with `pop()`, so `buildLinkedTitle` has to copy the list first. Making
    it non-mutating also means touching kknq's code.

- Possible upstream PR (idea, not requested): upstream's image download
  doesn't work in Safari, because `background/download.ts` only calls
  `browser.downloads.download`. The fork's fallback (fetch in the
  background, then save through a data-URL link injected into the page)
  could go upstream the way the Apple Music fix did (#144). Seen
  2026-10-06 while testing the picker port; the cause is inferred from the
  code, not confirmed in Safari.

- Follow-up candidates surfaced but explicitly skipped by the 2026-09-06
  `/simplify` pass (see `docs/archive/apple-music-title-fix-and-simplify-2026-09.md`
  for why each was held back — none
  are urgent, listed here so they aren't lost):
  - `fetch.ts`'s direct-fetch-before-background-fallback always retries a
    doomed request for hosts that need the background path; a per-host
    CORS-failure allow-list/memoization would avoid the wasted round-trip.
  - `background/index.ts`'s tab-scoped dispatcher's catch-all fallback
    hardcodes `type: "fetch"` regardless of the original request's type —
    `DownloadResponse` gained an error field upstream (2026-12-14 sync), so
    only `ScriptResponse` (kknq's type) still has no field to carry one.
  - `use-release-info.ts`'s `fetchInfo` pushes the "commit complete state"
    decision to its callers (`cover-art-downloader.tsx`,
    `release-submission/app.tsx`), each reimplementing the same `if
    (isComplete(...)) setInfo(...)` check — could be centralized back into
    the hook via an `onComplete` callback parameter.


- **Bug found (2026-08-22)**: pressing a bound "Include descriptor" shortcut
  (`includeDescriptor`, e.g. the user's `Ctrl+Shift+O` binding) adds **two**
  chips to the chart's "Include descriptors" list — the correct matched
  descriptor (e.g. "dark") *and* a second, separately-removable chip
  literally labeled "Descriptors". Confirmed via screenshot: both are real
  filter chips with their own × remove button, not a section-header/grouping
  label. Does **not** happen when adding a descriptor the normal way
  (clicking it from RYM's native dropdown) — only via the shortcut path.
  Ruled out so far: not caused by the `/simplify` cleanup pass on this same
  session (that pass's only edit to `chart-shortcuts/app.ts` was
  parallelizing `main()`'s two startup awaits into `Promise.all`, nowhere
  near `applyItem`/`queryNativeBrowser`/`applyNativeMatch`); not caused by
  the `chart-shortcuts-customization` feature branch either — diffed
  `applyItem`/`queryNativeBrowser`/`applyNativeMatch` in
  `src/modules/chart-shortcuts/app.ts` against commit `740c2ef^` (the
  original hardcoded-shortcuts `chart-prefix-commands` module, pre-dating
  this entire branch) and the logic is byte-for-byte identical — so this bug
  (or its root cause) has existed since the very first hardcoded-shortcuts
  implementation. No literal `"Descriptors"` string exists anywhere in
  `src/shared/chart-shortcuts/` or `src/modules/chart-shortcuts/`, so the
  label is coming straight from RYM's own native search data
  (`RYMbrowser.resultCache`), not fabricated by this extension.

  Instrumented and tested (2026-08-22): added temporary logging around
  `queryNativeBrowser`'s candidate list/resolved `item`, around `applyItem`,
  and monkey-patched `RYMchart.addBrowserItem` itself to log every call (args
  + stack trace) from any caller. Reproduced the shortcut path once with a
  real descriptor ("heavy") — the logs showed `queryNativeBrowser` resolving
  exactly one correct item and `addBrowserItem` being called exactly once,
  with no second call from any source, and the bug did not occur on that
  run. It has not recurred since, including on this rebuilt-with-logging
  build. Instrumentation has been removed (all `[ebr-debug]` logging and the
  `addBrowserItem` patch reverted; `git diff` on `chart-shortcuts/app.ts` is
  now clean against the `/simplify` commit). Leaving this open as
  **unreproduced / status unclear** rather than closing it outright — the
  one confirmed occurrence had a real screenshot (two removable chips: the
  matched descriptor + a second chip literally labeled "Descriptors"), but
  the leading theory (a "browse this whole category" pseudo-entry in RYM's
  search results getting picked up alongside the real match) wasn't
  confirmed and doesn't fit the one instrumented run, which showed only a
  single clean add. The instrumentation was never committed (added and
  removed within the same working-tree session), so if it recurs, re-add
  logging around `queryNativeBrowser`'s resolved item and monkey-patch
  `RYMchart.addBrowserItem` to log every call + stack trace again, and
  capture the console output on the exact reproduction — ideally noting the
  specific descriptor typed and any browsing done earlier in that page
  session.

- The Mac modifier glyphs (`⌃⌥⇧⌘`) in the shortcut popup still don't fully
  match native macOS menu rendering (2026-08-22): switching the shortcut
  chip's font from monospace to the system UI stack fixed the flat
  "^"-style fallback, but removing the space between glyphs (to match
  native's tight packing, e.g. `⇧⌘N`) looked "more squished" than genuine
  macOS rendering per the user's own comparison — some rendering-metrics
  gap beyond font-family remains undiagnosed. Currently shipping with a
  space between glyphs (`⌘ ⇧ O`) as a compromise. Revisit only if
  pixel-exact native fidelity is actually wanted — see the
  "Platform-native modifier key labels" section of
  `docs/archive/chart-shortcuts-customization-2026-08.md` and `CLAUDE.md`'s note in
  the chart-shortcuts architecture section.

- Manually verify the platform-native modifier key labels (Option/Control/
  Command off Mac's word form, `⌃⌥⇧⌘` glyphs on Mac) in an actual Safari
  rebuild — not yet confirmed beyond the user's own screenshot comparison
  of the glyph rendering. See the "Platform-native modifier key labels"
  section of `docs/archive/chart-shortcuts-customization-2026-08.md` for
  what shipped and why.

- Qobuz showed "NOT FOUND" (not an error) for "Violent Magic Orchestra –
  Death Rave" in an early search-panel run; not yet checked whether that's
  a bug or the release just isn't on Qobuz. (Bandcamp, which missed it in
  the same run, has found it since 2026-12-08.)

- `fetch.ts`'s direct-fetch path has a real bug found while diagnosing the
  Tidal search bug (`docs/archive/import-debugging-2026-07-08.md`) (not yet fixed, affects every service that calls
  `fetch()`, not just Tidal): on a non-2xx response, `if (response.ok)
  return ...` doesn't return, and no exception is thrown, so execution
  falls through to *also* fire a second request via the background-script
  fallback — meaning every failing API call silently double-fires. This
  isn't just wasteful; it's also a likely reason failure error text was
  inconsistent across attempts (which of the two requests' errors surfaces,
  or whether a rate limit gets hit on the second call, can vary run to
  run). Fix: return/throw immediately on a non-ok direct-fetch response
  instead of falling through. Partly done 2026-12-08: 429 and 503 are no
  longer resent. The user held back the rest because the resend may be
  rescuing other services' searches (e.g. a 403 to the RYM page's origin
  that the extension's own request gets past). Before changing it, log
  each direct error response whose background resend then succeeds, and
  run the saved cases.

- Tidal's `requestToken()` (`src/shared/services/tidal/auth.ts`) fetches a
  fresh OAuth token on every single search call, with no caching —
  combined with the `fetch.ts` double-fire bug above, this makes Tidal
  autofind more exposed to rate-limiting than it needs to be (Tidal's own
  developer community has reported 429s as early as the 3rd request in a
  burst). Worth caching the token for its `expires_in` duration.

- Decide whether to apply Xcode's "Update to recommended settings" prompt on
  `EvenBetterRYM.xcodeproj` (2026-08-14) — a checkpoint commit (`a8b383c` in
  the private `EvenBetterRYM/` repo) was made first specifically so this is
  revertible either way. Nobody has looked at what else it would change;
  the deployment-target part was reverted on 2026-11-06 and must stay at
  12.0. History: `docs/archive/xcode-recommended-settings-checkpoint-2026-08.md`.

- Clean up the stray `EvenBetterRYM (macOS) copy-Info.plist` file and the
  `GENERATE_INFOPLIST_FILE`/`INFOPLIST_FILE` conflict on the macOS app
  target that likely produced it (2026-08-14, private `EvenBetterRYM/`
  repo); diagnosis in
  `docs/archive/xcode-recommended-settings-checkpoint-2026-08.md`. Not
  urgent: the file is inert (not wired into any build phase), and a
  2026-12-07 Release build showed Xcode merges the generated and
  hand-written Info.plist rather than one replacing the other. What wrote
  the copy is unexplained.

- Extend the tracklist artist-link picker (see `docs/archive/tracklist-artist-pickers-2026-10.md`)
  beyond Apple Music and Spotify: make Beatport and LiveMixtapes return
  per-track artists as `Track.artists` data instead of baking plain names
  into `title`.

- Tracklisting should show the search hint/query used for each artist match
  next to the result, so the user can proofread which search term produced
  which artist before accepting it.

- Tracklisting import should convert square brackets `[]` in track titles to
  parentheses `()`, to match RYM's expected formatting convention.

- Credits and track-artist matching need a real disambiguation strategy
  instead of the current guesswork. Two candidate approaches: (1) an
  extensive conditional/heuristic system that cross-references the imported
  release's genres against RYM's genre hierarchy to narrow which candidate
  artist is plausible, or (2) hand the artist hint + context to an AI model,
  preferably on-device to avoid per-call monetary cost — Apple's on-device
  AI (Apple Intelligence / Foundation Models framework) would be a strong
  candidate given this is a Safari extension already tied to a native macOS/
  iOS app wrapper.

- Separate, unrelated error surfaced in the extension background page's
  console while debugging the above (not yet investigated, not yet
  triaged/prioritized by the user): `[settings] failed to hydrate from
  native side – Error: Invalid call to browser.storage.local.set(). Disk
  I/O error.` — appeared on every background-page load. Confirm whether
  this is new or pre-existing, and whether it's actually causing any
  observable problem, before investigating further.

- Look into whether a browser-automation MCP connector (e.g. Playwright or
  Chrome DevTools MCP) is worth setting up so Claude Code can drive/inspect
  a live browser (run console commands, read DOM state) itself instead of
  relying on manually pasted console output during debugging sessions like
  the `chart-shortcuts` one.

- Three ESLint errors are all that still fails `npm run lint`
  (2026-12-14): `e2e/import-check.mjs` isn't covered by `tsconfig.json` or
  `eslint.config.js`'s `allowDefaultProject`, plus `src/modules/hide-ratings/app.test.ts:57`
  (`no-unnecessary-type-assertion`) and `src/modules/timeline/graph.ts:389`
  (`prefer-nullish-coalescing`). The last two are in kknq's code, so fixing
  them could cause small sync conflicts, and the `graph.ts` one needs a
  check that `??` behaves the same there. Offered 2026-12-14 (all three, or
  only the fork's own `e2e` one); not answered.

- Fix the flaky `document is not defined` error in full test runs
  (2026-12-19). `date-controls.test.tsx` can finish before Preact's effect
  timer fires, so `date-controls.tsx:139` runs after jsdom is gone. Every
  test still passes, but the pre-commit hook warns "Tests failed".
  Unmounting the component after each test should fix it (untried).

- Track tags failed to load on some page in the App Store copy, 2.5 (user,
  2026-12-19: "EvenBetterRYM: could not load track genres and
  descriptors"). Parked by the user. If it comes back, get the reason
  logged after that message (also shown beside the Retry button) and the
  page's link.

- An old stash entry (debug `console.log` calls added to
  `src/modules/stream-links/stream-link.tsx` and
  `src/shared/services/applemusic/search.ts`, apparently from a prior
  debugging session) is sitting on the stash stack — surfaced accidentally
  2026-08-06 by an unrelated `git stash`/`git stash pop` and restored with
  a descriptive message rather than dropped. Find it by that message in
  `git stash list`, since its index shifts as other stashes are added. Needs the
  user's call: turn it into a real commit, or drop it.

- Check whether RYM accepts a plain-name credit line on submit. The guest
  credit picker's Text choice adds RYM's manual "unlinked credit" line
  (`addCredit('a', 'XXX', name)`) with the name typed in. It's unchecked
  whether RYM keeps that name when the release is submitted. Check on a real
  release (see `CLAUDE.md`, "RYM's credits list").

- Decide whether the release-artist picker's Skip should match the tracklist
  and guest pickers. Its Skip still writes the plain name, and it has no
  "leave out" choice. Asked 2026-10-12; no answer yet.

- Make the collection page pick up a popup change without a refresh.
  `use-settings.ts` reloads on `browser.storage.onChanged`, which doesn't
  reach a Safari content script from a popup write (see `CLAUDE.md`);
  `subscribeToStoredSetting` is the channel that works.

- Check whether Safari runs upstream's MAIN-world Spotify diagnostics script
  (`spotify-search/page-errors.ts`) from the MV2 manifest.

- Decide whether to use upstream's `stream-links/placement.ts` for
  music-video pages; it's unused on the fork.

- Check the popup on the built-in display. Its `maxHeight: 600` was set
  from what an external monitor clamped to (2026-07-28), so the built-in
  display may now scroll where it used to fit everything (see `CLAUDE.md`,
  "Popup sizing").

- Add a vitest `setupFiles` entry that stubs `webextension-polyfill` once,
  then drop the per-file `messaging`/`stored-settings` mocks that only
  exist to stop the import throwing, and turn the dynamic
  `import("~/shared/utils/stored-settings")` calls in
  `visibility/settings.ts` and `collection/settings.ts` back into static
  ones (found by the 2026-11-14 simplify pass; touches about 40 test files).

- Decide whether the toolbar icon should apply the `discographyOrder` rule
  (on only with a custom section order). The background resolves it with
  `resolvePageEnabled(settingsCache, key)`, which defaults it to on.

- Track genres/descriptors (`track-tags`, upstream code) don't work on one
  release: rateyourmusic.com/release/album/various-artists/devil-may-cry-5/
  (reported 2026-12-01; it works on other releases). What goes wrong (no
  tags, or an error in the status line) wasn't recorded. On 2026-12-07 the
  user saw `EvenBetterRYM: could not load track genres and descriptors`
  in the console on both v2.4 and a debug build, so it predates 2.5; the
  error object logged after it (and the status line text) are still
  needed. Not investigated yet. Get the status text and the console error
  first. Since
  `track-tags` is kknq's code, ask before changing it; it may belong
  upstream. It's also in the saved autofind cases.
