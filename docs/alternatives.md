# Alternatives

Designs that were considered and not built, with why and what would bring
each back. Read this before redesigning a piece, or when a fix isn't working,
to avoid re-deriving a rejected approach. The living plan (`docs/plan.md`)
describes how the code works now.

## Tracklist picker

- **Suppress the picker's own writes with a "writing now" flag** (rejected,
  2026-10-07). Idea: ignore the row observer while the picker writes. It
  can't work here: the fork's `runScript` is synchronous, but observer
  callbacks run as a microtask after the flag has been cleared. The chosen
  rule instead records the picker's writes straight away, so the observer's
  later read matches the current snapshot and is dropped. Bring back only if
  that rule starts recording false undo steps.

- **Key tracks by title** (rejected, 2026-10-07). Two tracks with the same
  title would then share one tether entry. Positions are the key; a repeated
  position is split by occurrence (`1#1`, `1#2`).

- **Strip the old prefix when a release pick is removed** (not chosen,
  2026-10-09). The alternative to the chosen behaviour: a track artist
  following a removed release artist is written by its plain name, which
  is what Skip writes. Stripping would have removed the link without leaving
  a name. Bring back if the plain name is unwanted on those tracks.

- **Capture each track's base title at the first apply** (rejected,
  2026-10-09). Anything typed before the first link became the title Reset
  returned to. Now every track is tethered to the imported title when the
  picker opens (`tetherTrackTitles`).

- **Put the Reset button in its own table column** (rejected by the user,
  2026-10-09). It widened the table. The chosen placement appends a span to
  the Time cell and positions it just past the cell's edge. A plain span after
  the input wrapped under the time.

- **Wait for Apply before a choice changes the tracklist** (kept as the
  alternative; the user chose immediate apply, 2026-10-09). Immediate apply
  is a behaviour change from the earlier design. Bring back if immediate
  writes cause unwanted tracklist changes.

- **Capture a pick through `createShortcut` and a hidden scratch input**
  (rejected, 2026-10-01). Point RYM's `currentElement` at a hidden input
  and read the id from `patchCreateShortcut`'s
  `EbrArtistShortcutInsertedEvent`. It failed because the popup rows'
  inline `onclick` never runs in the user's Safari, so `createShortcut`
  is never called. The picker reads the clicked row's `onclick` text
  instead. Bring back if those inline handlers start running.

- **Have the picker call `fillTracks` itself** (rejected, 2026-10-07, in
  the upstream port). It would rewrite the whole tracklist from the import
  (losing the user's edits), recapitalize plain artist names, need the
  import options, and ignore the "Tracks" checkbox. Both go through
  `editAdvancedTracklist`'s queue instead. Bring back only if the picker
  ever needs a full re-import of the tracklist.

## Release artist picker (Filed Under)

- **Skip any RYM addition whose id is in `managedIds`** (the original
  design; root cause of the "forever unable to link" bug, 2026-10-07). The
  set kept every id the picker had ever linked, so a re-picked artist was
  ignored. Now the set only decides what sync may remove, and a pick counts
  when RYM adds a new entry that no other row has chosen.

- **Track entries the picker itself added, and ignore only those**
  (proposed 2026-10-09, not built). It was replaced by the chosen-ids rule,
  which needs no extra state and handles removal and re-pick.

- **Hide parent artists another row already inherits from the dropdown**
  (replaced, 2026-10-09). The user wants every parent artist offered, so two
  rows can inherit the same one. Bring back only if that causes real
  confusion.

- **Re-picking a parent artist counts as "linked"** (not chosen). It counts
  as "inherited", which only changes the status text, since both give the
  same token. Bring back if the difference matters to the user.

## Raised by the 2026-10-09 simplify review (not done)

- **Patch RYM's `addFiledUnder` to skip artists already listed** (deferred).
  It would replace removing repeats after the fact
  (`removeRepeatedFiledUnderEntries`), as `chart-shortcuts` patches
  `RYMchart`. It changes page behaviour and needs a Safari test. Bring back
  if the remove-after pass causes flicker or extra list changes.

- **Keep `managedIds` in `ReleasePickerState`** (deferred). It is a ref in
  the component, updated from the sync effect and the watcher. Moving it
  into the pure state would put the "which entries may the picker remove"
  rule under test. Bring back if that rule breaks again.

- **Make Apply a "Done" button** (deferred; the user's call). Choices apply
  immediately, so Apply only picks up outside edits and closes the popup.

- **Model RYM's field trimming in pure code instead of reading the page
  back after each write** (deferred). `showCurrent` reads the tracklist
  after writing it. A pure trim would avoid the read, but the no-false-undo
  rule depends on the two matching exactly.

- **Return the same objects when nothing changed and compare by reference**
  (deferred). It would replace `isSamePickerState`'s JSON comparison. That
  comparison leaves out `appliedPlan`, so switching would change which
  edits count as undo steps.

- **Drop the popup click watcher's re-subscription on every choice change**
  (not worth it). It needs refs for the choices and release labels. The
  churn only happens while the popup is open.

## Port order (2026-10-10)

- **Merge upstream into `artist-pickers` before porting** (not chosen). The
  fork is missing 18 upstream commits, and merging them means resolving
  conflicts in fork-only code (Apple Music per-track artists, native
  settings) the port never uses. The port only needs a fast-forward of the
  port branch. Bring back when the fork's own branches need upstream's
  fixes, as a separate task.

- **Split the port into a tracklist-picker commit and a release-picker
  commit** (not chosen). The first port did this. The tracklist picker
  now follows the release picks throughout, so neither commit works on its
  own. Bring back only if kknq asks for smaller commits, which would mean
  splitting the PR's two commits further by hand.

## Guest credits

- **Link through RYM's own Credits search** (not chosen, 2026-10-12). The
  search box (`#credit_searchterm`, `searchCredits()`) would show RYM's
  results in `#creditlist`. The existing `fillArtist` clicks the top result
  without checking, which is the behaviour a mod objected to in the bulk
  auto-link. The guest picker reuses the "Insert link" popup and its click
  reading instead. Bring back if the popup's result clicks stop working in
  Safari; the Credits search's own result clicks are untested.

- **Treat a split release as non-VA by checking its track artists** (rejected
  by the user, 2026-10-12). A first draft counted a release as a split when a
  track lacked one of its artists. The user said a split is a VA release,
  so the only check is that the first release artist is "Various Artists".
  Bring back only if RYM stops treating splits as VA.

- **Put "[bonus track]" before the title** (not chosen, 2026-10-12). The
  request said "prepend", but the user chose after the title.

- **Fold the guest-credit commits into PR #150's existing two commits**
  (not chosen, 2026-10-12). That would need a force push. The user chose
  new commits on top, which is a plain push. Bring back if the PR's history
  needs cleaning before merge.

## Safari app build and Xcode repo

- **Copy the built app into `/Applications` with a Run Script phase**
  (reverted, 2026-07-28). A `ditto`/`mv` after "Embed Foundation
  Extensions", plus a shared scheme that ran the copied app. The copy
  worked, but Safari kept registering only the DerivedData build; the
  cause was never found. Replaced by `DEPLOYMENT_LOCATION = YES` with
  `DSTROOT`/`INSTALL_PATH`. Bring back only with
  `pluginkit -m`/Console.app evidence of why Safari picked the DerivedData
  copy. Full writeup: `docs/archive/safari-app-setup-2026-07-08.md`.

- **Auto-commit `EvenBetterRYM/` whenever the main repo is committed**
  (rejected, 2026-08-05). Generic commit messages and half-finished
  Xcode state could land silently. A reminder-only `.husky/post-commit`
  hook was chosen instead. Bring back if forgotten Xcode-repo changes
  become a recurring problem despite the reminder.

## Spotify autofind in Safari

- **Strip Spotify's `frame-ancestors` with a `declarativeNetRequest`
  session rule on Safari** (rejected after a prototype, 2026-11-10). The
  MV2 path's blocking `webRequest` header edit has no effect in Safari, so
  the prototype added a `modifyHeaders` session rule (remove
  `content-security-policy` and `x-frame-options` for `sub_frame` under
  `https://open.spotify.com/search/`) around the hidden-frame read, with
  `declarativeNetRequestWithHostAccess` in the MV2 permissions. Safari
  accepted the rule every time (`updateSessionRules` resolved and
  `getSessionRules` listed it), but still refused the frame in all three
  runs: initiator = uppercase extension UUID host, lowercase host, and no
  initiator at all. So Safari either doesn't apply header removal to this
  response or exempts the extension's own background-page frames; the
  runs don't tell which, and either way the hidden-frame scraper can't
  work there. Bring back only if a future Safari release changes this
  (re-run the debug panel's search check to find out).

- **Convert another service's match to Spotify with song.link (Odesli)**
  (rejected, 2026-11-10). Idea: take the Deezer/Apple Music autofind result
  and ask `api.song.link/v1-alpha.1/links` for the Spotify URL, so each
  user's own IP is rate-limited instead of one shared Spotify app. The API
  now answers `401 {"code":"PUBLIC_API_ACCESS_DEPRECATED"}`. Bring back only
  if Odesli reopens public access.

- **Fetch `open.spotify.com/search/...` directly, without a frame**
  (rejected, 2026-11-10). The served HTML (~190 KB) contains no
  `/album/<id>` links; results are rendered client-side, so reading them
  would mean reimplementing Spotify's private web-player API, which is
  fragile. Bring back only if Spotify starts server-rendering search.

- **Read Spotify's search page in an inactive background tab** (rejected,
  2026-11-10). A top-level tab isn't subject to `frame-ancestors`, and each
  user's own browser does the work, so there's no shared quota. The user
  didn't want a tab flashing open and closed on every autofind (upstream
  also tests "does not fall back to visible UI"). Bring back only if the API
  fallback's rate limit becomes a real problem.

- **Let users enter their own Spotify app credentials** (deferred,
  2026-11-10). Removes the shared quota for anyone who sets it up, but few
  would, and it's a settings screen to maintain. Worth adding if 429s start
  appearing for App Store users.

- **Make Spotify search on-demand in Safari** (rejected, 2026-11-10). Only
  search when the user clicks Spotify's icon, to cut API calls on the shared
  quota. The user: "the whole point of autofind is that it's automatic."
  Don't bring back; if the quota becomes a problem, look at user-entered
  credentials instead.

## Stream-links vote autofind

- **Cache the "Submit media link" vote page** (deferred, 2026-11-14). The
  vote-based autofind (`link-votes.ts`) fetches that page on every release
  view where some service has both a RYM link and a region set, uncached,
  so each such view costs one extra RYM request. Caching it (e.g. with
  `withCache`, keyed by release id) would cut repeat views. Not done because
  votes change and one request per view seemed acceptable. Bring back if RYM
  rate-limits or Cloudflare-challenges users, or if the extra request makes
  release pages noticeably slower.
- **Hide every RYM link that scores zero or below** (rejected,
  2026-11-17). The user first asked for the "not found" icon whenever a
  link wasn't upvoted in their country and no replacement turned up. "Zero"
  includes links nobody in that country has voted on, which is most links
  (on "Interloper", Bandcamp/Spotify/Tidal only had votes from other
  countries), and RYM sets a region for every service, even Bandcamp and
  SoundCloud. It was first made opt-in, then the user called it "scorched
  earth", equally likely to kill good links as bad. Replaced by
  `hideDownvotedLinks`, which only hides links scoring below zero. Bring
  back only with a signal that separates dead links from unvoted ones.
- **Search again when RYM's links score zero or below, with separate
  off and hide checkboxes** (replaced, 2026-11-26). The first shipped
  design (PR #218's `7be8bdc`, `af87697`, `8fcc689`; v2.2 had the search
  without the checkboxes): search whenever no RYM link was upvoted in the
  user's region, keep RYM's link if nothing turned up, with an opt-in
  checkbox to show not-found for links below zero. Since unvoted counts as
  zero, it re-searched almost every service. The user and kknq agreed to
  search only voted-down links and show not-found when nothing turns up,
  behind one checkbox. Bring back the unvoted search only with evidence
  that unvoted RYM links are often dead.
- **Check whether RYM's link actually plays in the user's country**
  (deferred, 2026-11-17). Possible per service: Spotify album markets,
  Apple's lookup with `country=` (beansclub's "Nothing Left to Say" has no
  US copy there, matching its US downvote), Tidal's `countryCode`, YouTube
  region restrictions; Bandcamp/SoundCloud are mostly not region-locked.
  None of these APIs was verified. Costs one extra request per existing
  link per release view. Deferred because the voted-down rule costs
  nothing extra. Bring back if downvotes turn out too rare to catch dead
  links, or as a replacement for the vote rule as the search trigger.

## YouTube autofind in Safari (2026-11-29)

Safari marks every extension fetch `Sec-Fetch-Site: cross-site`, which
YouTube answers with "No results found", so upstream's direct scrape fails
there. Built instead: a hidden `youtube.com/robots.txt` frame (see
`CLAUDE.md`'s streaming services section). Not chosen:
- Keep the Data API (what the fork shipped from May to v2.3). Rejected by
  the user: its 100 searches a day are shared by every App Store user, and
  one user reloading a release several times can spend ten. Would come
  back only if the frame stops working and no keyless route remains;
  Google's quota extension form could then raise the limit.
- YouTube's internal search endpoint (`youtubei/v1/search`). Keyless, but
  unofficial and possibly against YouTube's terms; a curl test was refused
  by the session's permission check and never ran, so whether it avoids
  the cross-site block is unknown.
- Turning YouTube autofind off in Safari. Kept as the last resort.
- Fallbacks prepared but not needed: framing YouTube's `/embed/` page (HTML,
  frameable) if Safari hadn't run content scripts in `robots.txt`, and
  putting the frame on the RYM page if Safari hadn't run them in frames
  inside the background page. Either would come back if a Safari update
  breaks the current frame.

## Several acceptable links per service in a saved case (2026-11-29, deferred)

`AutofindCase.expected` holds one link (or `null`) per service. DJ
Sharpnel's Yonderdome Decade has several YouTube uploads, so YouTube was
left unchecked for it rather than picking one. Accepting a set of links
would let such a case pass on any of them. Would come back if more cases
hit this or the user wants those services checked.

## Live autofind test command (2026-11-29, deferred)

A command such as `npm run test:live` that runs the saved autofind cases
(`todo.md`) against the real services from Node. Kept out of the normal
suite because it needs `.env` keys and network, can hit rate limits, and a
correct result can change when a service re-titles an album. Only the plain
API paths can run this way; Chrome's hidden-page Spotify search needs a
browser. The import-check panel's live section covers real-Safari checks.
Would come back if fixture tests miss a real service-side breakage and the
user wants it caught without opening Safari. Automating the panel itself
would need safaridriver, which hit Cloudflare on RYM before (the panel never
visits RYM, so it might not here; unchecked).

## Release theme colour choice (2026-11-28, idea for upstream)

`release-theme/app.ts` themes the page from the first parseable segment of
RYM's `.color_bar`, so a mostly-grey cover gives a grey theme even when
other segments carry colour (seen on Nevertear by llwll). Picking the most
saturated segment instead would fix that. It's upstream's design, so it
would be a suggestion or PR to kknq, not a fork change. Worth raising if
coloured covers theme correctly and grey ones keep looking broken.


## Exporting Spotify logs from the Safari popup (2026-11-30)

The popup's Export opens the log in a new tab in Safari (`popup/download-text.ts`); the user chose to ship that.
- **Blob link** (tried, failed). `URL.createObjectURL` plus `<a download>` opened a tab showing "WebKitBlobResource error 1", most likely because the popup had closed and freed the blob (inferred). Would come back if Safari keeps popups open while a download starts.
- **Copy to the clipboard** (not chosen). More likely to work in a popup, but the button would no longer do what its name says. Worth revisiting if the tab approach breaks.
- **Route through the background's `download.ts` fallback** (not chosen). That injects a link into an RYM tab, and the popup may not have one open.
- **Leave it to kknq** (not chosen as the only fix). Reporting it upstream is still optional.

## Safari changelog versions (2026-11-30)

kknq's `changelog.html` numbers versions 3.x, but the Safari app is 2.x.
Chosen: a fork-maintained `safari/changelog.html` in kknq's fuller style
(see `CLAUDE.md`). Not chosen:
- **Generate the page from `whats-new.txt`.** One source for both, but the
  user found the App Store notes too condensed to explain the changes, and
  the file only holds the current version. Would come back if keeping two
  write-ups per release becomes too much work.
- **Keep kknq's page and add a "Safari 2.4 includes up to 3.4.1" line.**
  Less work, but it still lists Chrome/Firefox-only items and misses
  fork-only changes.
- **Don't open the page on Safari at all**, relying on the App Store's
  notes. Simplest, but there'd be no changelog in the extension.
- **Number the Safari app to match upstream.** Ruled out: the fork's
  releases don't line up one-to-one with kknq's, and fork-only changes need
  their own numbers.
- **Suggest a footer What's new button to kknq** instead of adding it in
  the fork. Still possible as an upstream PR; the fork's button ships
  either way.

## Simplify pass findings not applied (2026-11-30)

These came from the pre-2.4 `/simplify` review.

- **Read the extensive-logging flag once per Spotify search.**
  - Why not: `background/spotify-search.ts` reads it again after the search. kknq's test "stops saving when logging is disabled while a search is running" relies on that second read.
  - What would bring it back: upstream dropping that behaviour.
- **Post only `ytInitialData` (or the first video id) from the YouTube frame**, instead of the whole results page, which is copied through two message hops.
  - Why not: it changes the frame protocol, and the cost was never measured.
  - What would bring it back: YouTube autofind proving slow in Safari.
- **One shared hidden-frame helper** covering the frame, id, timeout and cleanup in `tidal-credits/hidden-credits.ts`, `spotify-search/hidden-search.ts` and `background/youtube-results-page.ts`.
  - Why not: a moderate refactor of existing code.
  - What would bring it back: a fix needed in one of the three (for example, YouTube lacks Tidal's `frame.onerror`), or a fourth frame.
- **Apply the "Various Artists" query rule once**, in a `search-matching` wrapper, instead of each service calling `getAlbumSearchQuery`.
  - Why not: YouTube's `search.ts` is upstream's and sends the raw `artist title`, so this would change its query.
  - What would bring it back: a VA miss on YouTube, or another service forgetting the rule.
- **A compile-time Safari flag** (`import.meta.env` from `SAFARI_BUILD`) instead of the runtime `isSafariExtension()`. It would also gate the manifest's `youtube-search` entry, so Chrome and Firefox builds drop the Safari-only paths.
  - What would bring it back: more Safari-only code paths.
- **Merge the two `isExtensiveLoggingEnabled` functions** (shared and background) through a shared `readOrOff` helper.
  - Why not: they read through different channels (the background can't message itself), and only their six-line try/catch is the same.
  - What would bring it back: the background needing more settings, in which case build a background `getStoredSetting` instead.

## Upstream 3.4.2 sync choices (2026-12-07)

- **Keep the fork's iOS stream-links placement** on top of upstream's (a three-step version: buy-link cover, desktop cover column, then the visible `#media_link_button_container_top`). Built, tested, then dropped for upstream's `stream-links/app.tsx` unchanged.
  - Why not: iOS is unsupported, and the user doesn't want macOS code shaped around it. On macOS the result was identical to upstream's, so the extra step only cost sync conflicts.
  - What would bring it back: shipping the iOS app again (the code is `218d29b`'s mobile branch).
- **Popup footer: shorten labels or move What's new to the header** instead of splitting the footer into rows.
  - Why not: the user preferred rows grouped by kind (outside links, extension pages, debug), which reads cleanly and costs about one feature row of height.
  - What would bring it back: the footer needing to shrink again.
- **Use kknq's Discogs key** (readable inside their published builds) or **a personal access token**.
  - Why not: kknq's key is their app's identity, used without permission, and they could rotate it and break Safari users; a personal token is tied to the user's own Discogs account and would ship in the bundle. Rate limits are per IP, so sharing gains nothing.
  - What would bring it back: kknq offering a shared key.
- **A small server that holds the Discogs secret** and makes the requests, so the secret never ships in the bundle (Discogs' docs say not to disclose it).
  - Why not: much bigger change, and upstream ships the secret the same way.
  - What would bring it back: Discogs revoking the key after someone extracts it.
- **Swap `pluginkit`/`lsregister` registrations to test local builds** (the old workflow): replaced by giving the Debug configuration its own bundle ID, because Safari kept loading files from the App Store copy while injecting the debug build's scripts.

## Bandcamp autofind behind the bot check (2026-12)

Bandcamp's search answers the extension with a bot check, so links come
from MusicBrainz instead (see `CLAUDE.md`; full writeup in
`docs/archive/app-store-v2.6-submission-2026-12.md`). Not chosen:
- **Get past the check** (unchallenged endpoints, running the challenge in a hidden frame, or sending the user's clearance cookie with scripted searches).
  - Why not: ruled out with the user as bypassing a bot check. Don't bring back.
- **Search Google from the extension**, as the user's userscript does by hand.
  - Why not: automated Google searches break its terms and trip its "unusual traffic" check. Paid search APIs would share one quota across all users. The click-only version is in `todo.md`.
- **Look up each matched release separately**, instead of browsing its whole release group.
  - Why not: same links on all 27 saved cases, but 46 requests against 25.
- **Wait 3 s before retrying a declined request.**
  - Why not: the declines come from MusicBrainz's overall load, not our pace, so waiting longer only slowed searches. Up to 10 quick retries get through.
- **Start MusicBrainz alongside Bandcamp's search.**
  - Why not: saves about 0.1 s, and kknq's 10-minute memory of the block now skips Bandcamp's search anyway.

## Titles without their translation (2026-12-21)

- **Compare the cross-script halves exactly** (not chosen, 2026-12-21).
  For a title like `Горгород (Gorgorod)`, the store's title used to have to
  match a half exactly; sharing one comparison through
  `getTitlesWithoutTranslation` made it ignore punctuation, as the
  mixed-script case must. The user chose to keep that. Bring back if a
  store title that differs only in punctuation turns out to be a different
  release.

## Track tags scenes row (2026-12-21, idea for upstream)

- **List two-parent tags such as Dariacore in a separate scenes row too**,
  so the "Display scenes and movements" setting affects them. Not favoured:
  RYM's release page lists Dariacore only under Genres, so the track list
  would disagree with the page above it. The user agreed. Bring back if
  kknq wants the setting to cover those tags.
