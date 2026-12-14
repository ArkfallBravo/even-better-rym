# Plan / open work

- Upstream sync with kknq's MusicBrainz changes, for the App Store version
  after 2.5.1 (2026-12-14). Status: merged on branch
  `sync-upstream-2026-12-14` (`upstream/main` `4bba1f9`), conflicts
  resolved, committed and
  tested by the user in Safari. Biome, tsc, eslint and all 2,648 tests pass (three upstream
  tests missing from earlier syncs were added); the DEBUG app
  is built in `Debug-local`. The user said it ships as a newer version
  than 2.5.1, which the iTunes lookup didn't show as live yet on
  2026-12-14 (still 2.5). It's 2.6 (user, 2026-12-14). Xcode 2.6 build 21, the `safari/changelog.html` section (dated
  14 December 2026; re-date if it slips), and
  `app_store_submission_stuff/v2.6/`.
  - What came in: #286 (ours) plus kknq's #295 on top (background request
    spacing and timeouts, musicbrainz.org host permission, 7-day/1-day
    cache, lookup reuse across artist names, 10-minute memory of
    Bandcamp's block, one query for all names/spellings, punctuation-blind
    titles, other editions' links); "ignore unrated tracks" for the track
    average; Metal Archives cover download; credit-role and Discogs
    "numbered edition" fixes.
  - Merge decisions: `bandcamp/musicbrainz.ts` and `search.ts` are kknq's
    versions plus the fork's contact URL, decline counter and Retry-After
    wait. The fork's `fetch` sends any request with `minIntervalMs` or
    `timeoutMs` only through the background, since its direct attempt
    would skip the spacing and timeout (tests failed first). The unrated
    setting uses `stored-settings`. `search-cache.ts` also clears
    `bandcamp-musicbrainz-v1` entries and `bandcamp-search-blocked`.
    `background/download.ts` keeps the Safari fallback and takes kknq's
    error reporting.
  - The debug page also keeps lookups in memory (`lookups` in
    `musicbrainz.ts`), so reload it before each "Run all", or repeats
    take 0 s.
  - Timing rerun (user): kknq told the user the host permission halved the
    runtime; not found on GitHub and unmeasured by us. Plan: "Run all"
    with the current build, then with a build differing only in that
    manifest line. Last run on the old code: 79 s total Bandcamp time, 19
    declines, 6 Bandcamp links (2026-12-08).
    First run on the new code, with the permission (2026-12-14, Bandcamp
    only): 103 s, 37 declines, the same 6 releases found, no errors;
    Sakamoto 7.3 s (was 13-14 s). Declines vary with MusicBrainz's load,
    so 103 s vs 79 s proves nothing on its own. Runs are logged in
    `prototypes/host-permission-timing/results.md`. Without
    the permission: 127 s/63 declines, then 123 s/60 declines. Second
    run with it: 113 s/47 declines. So with the line: 108 s and 42
    declines on average, without: 125 s and 62. Likely a modest help
    (about 14% less time, a third fewer declines), not a halving; two runs
    each, so MusicBrainz's load isn't ruled out. Timing is done. The normal
    DEBUG build is in `Debug-local`. Keep the manifest line either way.
  - The user's Safari checks passed (2026-12-14): the unrated setting,
    a Metal Archives cover download, and the first positive find on a real
    RYM page (Iridal - The Underground Hell Road, with RYM's own link
    voted down). Not found: Cement Tea & Clyme - Les Catacombes
    (`clandestinerecords.bandcamp.com/album/les-catacombes`), because
    MusicBrainz has neither the release nor the URL. A coverage limit, not
    a bug.
  - Release `dist/` built and checked 2026-12-14 (2.6, dated, no debug
    page, fork contact URL). Commits: merge `0e105ef`, release prep
    `7ca5545`, Xcode repo `97f014d`; nothing pushed. The cleaner kept 42
    copies that differed: stale loaders from the earlier debug build, moved
    to `~/.Trash/ebr-dist-stale-2026-12-14`.
  - 2.5.1 is being pulled from review so 2.6 can go in (App Store Connect
    needs that; user, 2026-12-14). 2.6's texts now compare with 2.5, and
    the changelog's 2.5.1 section was merged into 2.6's. Rebuilt after.
  - Next: the user archives and submits,
    then tag, record in `CLAUDE.md`, fast-forward `main`, archive the
    branch. No privacy-policy change needed (same destinations and data).

- Bandcamp autofind behind Bandcamp's bot check (2026-12-07/08), for 2.5.1
  and as a PR to kknq. Status: tested by the user in Safari (three "Run
  all" passes plus a real RYM page) and **committed on `main`** on
  2026-12-08 (`8c540d2` fallback, `5e91509` fetch, `17cca0a` panel
  timing/re-runs, `75f8c8d` cache keys, `0695389` saved-case links). The
  upstream branch is committed as `851d584` (2026-12-08: browse, 10
  attempts, HEAD check; no `HttpError`/Retry-After, since upstream's
  `fetch` throws plain errors, and no decline counter), with the PR text
  pushed to `origin` and opened as kknq/even-better-rym#286 on
  2026-12-08 (body: `prototypes/upstream-bandcamp-pr-body.md`; asks kknq
  about the contact URL and the "not found" choice; Chrome/Firefox
  untested). 2.5.1 prepared 2026-12-08: Xcode bumped to 2.5.1 build 19,
  a 2.5.1 changelog section ("Not yet released"),
  `app_store_submission_stuff/v2.5.1/` (2.5's description unchanged, new What's New), release
  `build:safari` checked (2.5.1, no DEBUG, no import-check page, Discogs
  key in, `dist/` matches the Xcode references), privacy policy MusicBrainz
  sentence published (gh-pages `f50dfb4`, live). Committed and pushed:
  `main` `d5eaec3`, Xcode repo `97151a2`. The first archive (14:40) failed
  to upload because Apple's developer services answered the code-signing
  step with a 503 maintenance page (not listed on Apple's status feed,
  site answering again minutes later); that archive also held 35 iCloud
  copies from `dist/` (see `todo.md`). `dist/` was rebuilt and cleaned
  with `prototypes/icloud-dupes/clean-dist-duplicates.sh` (all 82 copies
  identical, deleted). Build 19 was then submitted with its changelog
  entry still reading "Not yet released"; the user pulled it from review
  and **build 20 was submitted on 2026-12-08**, dated "8 December 2026"
  (the user's rule: date an entry the day it's finalized, built and sent
  for review). Its archive (15:37) was checked after upload: 2.5.1 (20),
  manifest matching `dist/`, dated changelog, no copies. To stop this
  recurring, a release `build:safari` now fails unless the newest
  `safari/changelog.html` entry is for the Xcode version and has a date
  (`src/safari-changelog-entry.ts`; debug builds skip it). Pushed
  2026-12-08: `main`, the `app-store-v2.5.1-submission` tag (`72fdea6`)
  and the Xcode repo's `master` (`e7916f4`); the archive's stale
  `ArchiveIntermediates` registration was removed, leaving only
  `/Applications`. Still open: recording 2.5.1 as live, kknq's answer on
  #286. The third "Run all" had no errors and 7 of 7
  hand-checked Bandcamp cases right except Monnom Black ("none"); Apple
  Music still reports ~0.01 s, so it may have another cache layer
  (unchecked).
  - Root cause: Bandcamp now answers the extension's search requests with
    a 3,036-byte "Client Challenge" page (HTTP 200). Confirmed in Safari
    2026-12-08 from the debug background page, with `credentials` both
    `omit` and `include`; a normal Safari tab gets 18 `.result-info`
    results, so the markup is unchanged. curl gets 403 even on Bandcamp's
    homepage, so curl results say nothing about browsers. Not found:
    since when. kknq has no issue/PR about it (checked 2026-12-08).
  - Ruled out (user agreed after discussion): anything that gets the
    extension past the check: unchallenged endpoints, running the
    challenge script in a hidden frame, or carrying the user's clearance
    cookie into scripted searches. Claude Code's safety check blocked the
    endpoint probing. A click-through "search on Bandcamp" link is not an
    acceptable fix (user).
  - Design: `bandcamp/search.ts` parses each search page with
    `parseSearchPage`, which throws `BandcampChallengeError` on the
    challenge title, so `withSearchTitleVariants` stops after one request
    (60–160 ms in Safari, measured 2026-12-08). `search` then falls back
    to `bandcamp/musicbrainz.ts`'s `searchMusicBrainz`: a release search
    (`release:"T" AND artist:"A"`, just `release:"T"` for Various
    Artists, limit 25), kept only on a strict `normalizeSearchTitle` match
    and when the RYM artist (or alias) is credited, either as one name
    ("Mumford & Sons") or as every " & " part; then one release-group
    browse (`/release?release-group=<id>&inc=url-rels`) per matched
    album, returning the first `*.bandcamp.com/album/` link whose page
    answers a `HEAD` (or `GET`, when HEAD can't tell) without a 404. Other
    Bandcamp errors don't fall back. Requests are serialized
    (`createSerialQueue`), spaced 1.1 s apart, and a 503 is retried up to
    10 times after its Retry-After (default 1 s). User-Agent:
    `EvenBetterRYM/<manifest version> ( <issues URL> )`; the polyfill is
    imported lazily, since loading it at module level broke
    `volume-search.test.ts` under vitest.
  - MusicBrainz facts (docs, 2026-12-08): about 1 request a second per IP,
    503 beyond it (the prototype still hit 24 503s at 1.1 s spacing); a
    User-Agent naming the app and a contact is required; free for
    non-commercial use (the app is free); core data CC0. It sends
    `Access-Control-Allow-Origin: *` and its preflight allows a
    `User-Agent` header. WebKit dropped `User-Agent` from its forbidden
    headers in 2017 (Chrome still drops it), and Safari sends a custom
    one: a background-page fetch to httpbin.org/headers echoed
    `EvenBetterRYM-test/0.1` back (2026-12-08). Rate limit is fine at
    page-load pace (user).
  - Contact URL: the fork uses `ArkfallBravo/even-better-rym/issues`
    (approved by the user); the upstream branch uses
    `kknq/even-better-rym/issues`. The user insists kknq isn't put on the
    line without being told: the PR description must say the contact
    points at kknq's repo and ask if that's OK.
  - Decided for now (user on the fence): when Bandcamp is blocked and
    MusicBrainz has no link, the icon shows plain "not found", not the
    `Failed` badge. The PR description must state this decision.
  - Coverage (prototype `prototypes/musicbrainz-coverage/`, before the
    strict matching): 24 of 27 saved cases matched a release, 8 had a
    Bandcamp link, ~6 plausibly right. The Devil May Cry 5 fan-cover false
    positive is acceptable (no official release); a false positive chosen
    over a real link would not be. Strict title matching should drop the
    Monnom Black volume II/III matches (unit-tested, not yet run live).
  - Where the code is: upstream branch `fix/bandcamp-musicbrainz-search`
    in the worktree `prototypes/upstream-bandcamp/` (node_modules
    symlinked to the main checkout's), patch also at
    `prototypes/bandcamp-musicbrainz.patch`; the fork copy is applied in
    the main checkout with file headers added. Fork-only: the saved-cases
    panel now times each result, tallies error kinds across a run and its
    re-runs, and has "Re-run declined (N)" for HTTP 503 results
    (`import-check/saved-case-runs.ts`); "Copy results" appends each
    result's time.
  - First Safari "Run all" (2026-12-08, before the changes below): 5 right
    Bandcamp links (Death Rave, King Dude & Chelsea Wolfe, NØ MAN, Sarah
    Davachi, DIIV), no wrong ones; Monnom Black now "none" instead of a
    wrong volume; DMC5's fan cover gone. Lost Avith Ortega (MusicBrainz
    title "…(Original Soundtrack)"). Bandcamp times mostly 2–4 s, worst
    12–23 s; one "HTTP 503" ("!!!"), which "Re-run declined" cleared.
  - Since then: `findMatchingReleases` also accepts `isEpTitle`,
    `isExpandedTitle` and `isSoundtrackTitle` forms (in that order, after
    exact titles), in both copies; "Copy results" is now
    `{ errors: {kind: count}, cases: {...} }` (fork only).
  - Second Safari "Run all" (2026-12-08, with those changes): no errors at
    all; 6 right Bandcamp links (Avith Ortega back; King Dude & Chelsea
    Wolfe now the label's `notjustreligiousmusic` page for the same
    release), no wrong ones. Bandcamp times 0.2–8.7 s, worst Sakamoto
    13.3 s and Svartidauði 20.4 s (both with several MusicBrainz
    matches). Found in passing: "Run all" doesn't clear versioned cache
    keys (`applemusic-search-v2`, `deezer-search-v3`, `tidal-search-v2`),
    because `isSearchCacheKey` only accepts names ending in `-search`, so
    those three services show cached results (0.00 s). Bandcamp's
    `bandcamp-search` key is cleared, so its results are fresh. Fixed
    2026-12-08 (fork only): `isSearchCacheKey` also accepts a `-vN`
    suffix, with a test that failed first.
  - Hand-checked Bandcamp links (all already on RYM, so their RYM pages
    show RYM's link and don't exercise autofind) were added to seven
    saved cases on 2026-12-08. King Dude & Chelsea Wolfe expects the
    artist's page, but MusicBrainz also lists the label's page for the
    same release and the second run picked that one, so it would grade
    WRONG LINK; the user hasn't chosen between preferring artist pages
    and allowing several accepted links.
  - A real RYM page without a Bandcamp link (the user's example, Melting
    Pot Records' "The Reckoning EP",
    `meltingpot-records.bandcamp.com/album/the-reckoning-ep-digipot70`)
    found nothing: MusicBrainz has neither that URL (`/ws/2/url` lookup:
    Not Found) nor a "The Reckoning" release on Melting Pot. That's the
    coverage limit, not a bug. The icon ended faint ("not found", no
    failed badge), so the content-script path (custom User-Agent, lazy
    polyfill import) ran without errors. A positive find from a real RYM
    page is still unchecked.
  - The label page MusicBrainz lists for King Dude & Chelsea Wolfe
    (`notjustreligiousmusic.bandcamp.com/album/njrm-002-…`) is a Bandcamp
    404, yet MusicBrainz doesn't mark the link ended. So the artist page
    is the right expected link, and MusicBrainz links can be dead.
    Album pages aren't behind the bot check (Safari background fetch,
    2026-12-08: the label page 404, 49 KB, title "Bandcamp"; the artist
    page 200, 303 KB, the album's title). So `searchMusicBrainz` now
    requests each Bandcamp album link in order (`findBandcampAlbumUrls`,
    `isLiveBandcampPage`) and skips one that answers 404; any other
    failure keeps the link. Costs one album-page download per link
    returned. In both copies, with tests.
  - Googling like the user's userscript was ruled out for autofind:
    automated Google searches break Google's terms and hit its "unusual
    traffic" check. Paid search APIs (Google Programmable Search, Brave)
    would share one quota across all users; prices/quotas not checked.
  - The fork's `fetch` (`shared/utils/fetch.ts`) used to resend every
    error response through the background, so each MusicBrainz 503 sent
    two back-to-back requests. The user worried that resend may rescue
    other services (e.g. a service refusing the RYM page's origin but
    accepting the extension's; never measured), so it now skips the
    resend only for 429 and 503 and keeps it for every other error
    (decided 2026-12-08). `formatHttpError` (`shared/utils/http-error.ts`)
    gives both paths the same "HTTP 503: …" text. Upstream's `fetch` goes
    straight to the background, so the PR branch doesn't need this. The
    `todo.md` item about the double-fire stays open for the non-rate-limit
    statuses until measured.
  - Speed investigation (2026-12-08, before the PR; user: "without
    sacrificing accuracy"). Prototype `prototypes/bandcamp-speed/`
    (`compare.run.ts`, run with `npx vitest run --root . --config
    prototypes/bandcamp-speed/vitest.config.ts`; results in
    `results.txt`) ran all 27 saved cases from the shell with the
    product's matching code, pacing and retry rules. It compared the
    committed per-release lookups (`/release/<id>?inc=url-rels`, up to 5)
    against one browse per matched release group
    (`/release?release-group=<id>&inc=url-rels&limit=100`), taking links
    only from releases `findMatchingReleases` kept, in its order.
    - Same Bandcamp candidates, in the same order, on 27 of 27 cases.
    - After the search: lookups 46 requests, 7 of them 503s, 66 s total;
      browse 25 requests, 4 503s, 36 s. Svartidauði 7.5 s → 1.1 s, Sarah
      Davachi 7.5 s → 1.1 s, DIIV 3.4 s → 1.0 s.
    - No case had more than 5 matches or a release group over 100
      releases, so the lookup cap and browse paging never mattered here.
      Browse would check every match, which could only add finds.
    - 503s were common even at 1.1 s spacing: 11 of 71 requests, each
      costing the 3 s retry wait. That's the next lever (retry delay),
      unmeasured. Album-page checks can't be timed from the shell (curl
      and Node get 403 from Bandcamp).
    - Implemented 2026-12-08 (user chose it), in both copies, not yet
      committed or tested in Safari: `searchMusicBrainz` walks the
      matched releases in order, and `createLinksLoader` browses a
      release's group the first time one of its releases is needed
      (`browseReleaseGroup` pages by 100 until every matched release in
      that group is in). A matched release the browse leaves out (or one
      with no group id) gets the old single lookup, so nothing can be
      lost. `MAX_RELEASE_LOOKUPS` is gone: every match is checked. Tests
      cover one browse for several editions (ignoring an unmatched
      edition's link), paging, and the lookup fallback.
    - First Safari "Run all" with it: same 6 Bandcamp links, total
      Bandcamp time 150 s vs 160 s the run before. Multi-edition cases
      much faster (Svartidauði 20.1 → 7.3 s, DIIV 8.8 → 2.5 s), but
      single-request cases slower ([KRTM] 2.2 → 8.6 s with only the
      search), presumably MusicBrainz 503s retried after 3 s, which the
      error tally doesn't show since it only counts final failures.
      Sakamoto stays at 13–14 s every run, unexplained.
    - So the fork now counts declined requests (fork only, debug use):
      `bandcamp/musicbrainz-declines.ts` keeps a running count that
      `getJson` bumps on each 503, `searchTimed` records the difference
      per search, the panel shows "(5.40 s, 2 declined)", and Copy
      results adds a `declinedRequests` total (summed over the current
      results, so a re-run replaces its case's earlier count).
    - Retry wait (user leaning towards dropping it, or making it equal
      to the normal spacing): `getJson` already waits for the 1.1 s
      request slot before every attempt, so `RETRY_DELAY_MS = 0` gives
      a retry exactly the normal spacing. Undecided; next step is a run
      with the decline counter.
    - Run with the counter (3 s retry wait): Bandcamp results had 20
      declined requests across 15 of 27 cases, about 60 s of retry
      waiting out of 119 s total Bandcamp time; cases with no declines
      took 0.25–4.4 s. (The copied total said 45: the first counter
      also charged Bandcamp's declines to the other services running
      beside it. Fixed: only Bandcamp's search records them.)
    - About 20 declines in roughly 50 MusicBrainz requests is far more
      than the shell prototype's 11 in 71. Hypothesis, unverified:
      MusicBrainz isn't in the manifest's host permissions, so each
      request (custom `User-Agent` header, cross-origin) costs a CORS
      preflight `OPTIONS` too, possibly doubling what MusicBrainz counts
      against the 1-a-second limit. Shell test running
      (`prototypes/bandcamp-speed/preflight.run.ts`, results in
      `preflight-results.txt`): same requests with and without an
      `OPTIONS` first, alternating which goes first per case. Result
      (`preflight-summary.txt`, one run, 3 s retry wait): plain 10 of 58
      GETs declined; with preflights 14 of 62, and none of the 62
      `OPTIONS` declined. Not the doubling the hypothesis predicts, so
      preflights probably aren't what MusicBrainz is counting, and
      adding a MusicBrainz host permission likely wouldn't help much.
      MusicBrainz declines about 1 in 6 requests even from the shell at
      1.1 s spacing; why Safari runs see more is still unknown.
    - Retry wait dropped (user, 2026-12-08), in both copies: a declined
      request is retried at the next 1.1 s request slot, no extra 3 s.
      Test checks no wait exceeds 1,100 ms. Safari "Run all" with it:
      Bandcamp total 88 s (vs 119 s), but 39 declines (vs 20) and 6
      searches failed outright with "HTTP 503" after all 3 attempts
      were declined (Death Rave, DIIV and NØ MAN among them, so three
      hand-checked links lost); two "Re-run declined" passes recovered
      them. Quick retries seem to land inside the same throttled
      window, so dropping the wait trades lost links for speed, which
      breaks the user's "without sacrificing accuracy". User's call:
      keep no wait and raise `MAX_ATTEMPTS` from 3 to 10 (fork only so
      far), so a request rides out a burst of up to 9 declines; worst
      case about 11 s per request before it fails. Safari "Run all":
      no errors, all 6 previously found Bandcamp links found (Monnom
      Black still "none"), 40 declines but never more than 4 in a row
      for one search, total Bandcamp time 100 s (vs 119 s with the 3 s
      wait), slowest case 8.7 s (Svartidauði). Committed `22c943c`.
    - `Retry-After` (checked 2026-12-08, 25 paced shell requests, 11
      declined): every 503 carried `Retry-After: 1`, which the 1.1 s
      retry already matches, so reading it would change nothing. Its
      `x-ratelimit-who` header blamed `global` (7) or `search-shed` (4),
      never our IP: MusicBrainz's own rate-limit doc
      (`wiki.musicbrainz.org/MusicBrainz_API/Rate_Limiting`) has a
      global 300-requests-a-second cap. So the declines are MusicBrainz
      load, not our pace, and slowing down wouldn't reduce them.
    - Dead-page check now asks with `HEAD` first (fork only, not yet
      tested in Safari): `checkPage` returns exists / gone (404) /
      unknown, and only "unknown" falls back to the full `GET`, so a
      server that mishandles HEAD costs one extra request but can't
      lose the 404 check. `FetchRequest.method` gained `"HEAD"`.
      Bandcamp answers HEAD properly (Safari background console,
      2026-12-08): 404 for the dead King Dude label page in 255 ms, 200
      for the artist page in 415 ms.
    - Retry-After honoured anyway, for futureproofing (user): the fork's
      `fetch` now throws `HttpError` (`shared/utils/http-error.ts`) with
      the status and `Retry-After` from either path (status 0, no answer,
      stays a plain `Error`), `parseRetryAfterMs` reads seconds or a
      date, and `getJson` sleeps that long (default 1 s) before the next
      request slot. Caveat: MusicBrainz's 503s send no
      `Access-Control-Expose-Headers`, and the extension has no
      MusicBrainz host permission, so browsers likely hide `Retry-After`
      from it and the 1 s default applies (inferred from CORS rules, not
      checked in Safari). Two older Retry-After parsers
      (`background/spotify-api-search.ts` `retryAtFrom`, seconds only;
      kknq's `artist-discography.ts` `retryAt`) could move onto
      `parseRetryAfterMs`; not done.
      From now on only the fork gets changes until the PR is prepared
      (user), then port to the upstream worktree in one go.
  - For the PR description: the challenge and the custom User-Agent were
    only confirmed in Safari; MDN says Chrome silently drops a custom
    `User-Agent` in `fetch`, so Chrome users likely send Chrome's own UA
    to MusicBrainz.
  - Real autofind runs in the RYM content script, where the fork's `fetch`
    tries a direct cross-origin fetch first (with the custom User-Agent
    and a CORS preflight) and the polyfill import is a dynamic chunk; the
    debug panel runs as an extension page. So the test must include real
    RYM release pages, not just "Run all".
  - Safari "Run all" with the HEAD check and Retry-After (2026-12-08):
    no errors, same 6 Bandcamp links, 19 declines (vs 40 the run
    before), total Bandcamp time 79 s (vs 100 s; 160 s before the speed
    work). Declines vary run to run with MusicBrainz's load, so the HEAD
    saving can't be separated from them in one run. Not yet committed.
  - Next:
    1. Commit the HEAD check and Retry-After handling (fork).
    2. Open a few real RYM pages without a Bandcamp link in the debug
       build: a real page makes only 2–3 MusicBrainz requests, so
       declines (and times) there are probably far lower than "Run all"
       shows (inference). Still unchecked: a positive find on a real
       page.
    3. When the user says to prepare the PR: port everything to the
       upstream worktree in one pass (minus fork-only debug pieces and
       headers; upstream's background `fetch` doesn't return
       `retryAfter`, so the Retry-After part needs that too or gets
       dropped), push with `-u origin`, open the PR stating the points
       above.
    4. Update the gh-pages privacy policy (MusicBrainz automatic
       request, plus the Bandcamp album-page HEAD check); show the user
       the wording first. Then ship 2.5.1.
    - Speed ideas not taken: caching misses (hides newly added
      MusicBrainz links until expiry), starting MusicBrainz alongside
      Bandcamp's search or skipping Bandcamp's search for the day once
      blocked (each saves ~0.1 s).
  - Fixed 2026-12-08: vitest skips `prototypes/**` (`vite.config.ts`), so
    the worktree's tests no longer run, and fail, in the main checkout's
    pre-commit hook.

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
