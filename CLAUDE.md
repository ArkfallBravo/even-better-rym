# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A browser extension (Chrome/Firefox/Safari) adding quality-of-life features to RateYourMusic.com. Built with Vite + Preact + TypeScript, packaged via `@samrum/vite-plugin-web-extension`. A Safari build additionally ships inside a native macOS/iOS app wrapper (`EvenBetterRYM/` Xcode project). The `EvenBetterRYM/` directory is gitignored in *this* repo but is its own separate git repository, pushed to the private `ArkfallBravo/even-better-rym-safari` on GitHub (`origin`, branch `master`). A bare "commit"/"push" covers both repos.

## Docs

- `docs/plan.md`: the living plan. What's in flight, and how the in-progress code works.
- `docs/todo.md`: outstanding work not yet started.
- `docs/alternatives.md`: designs considered and not built, with why. Read it before redesigning a piece, or when a fix isn't working.
- `docs/codebase.md`: architecture notes.

## Commands

```sh
npm run watch          # rebuild on file change (recommended for dev); reload extension + refresh page after each rebuild
npm run dev             # HMR mode, Chromium only, can hit CORS issues
npm run build            # production build, Manifest V3, output -> dist/
npm run build:safari     # production build for the Safari wrapper: forces MANIFEST_VERSION=2 and sets EXTENSION_DISPLAY_NAME="EvenBetterRYM for Safari"
npm run serve:chrome     # load dist/ into a Chromium instance via web-ext
npm run serve:firefox    # load dist/ into Firefox via web-ext
npm run lint             # biome check (format+lint) && tsc --noEmit && eslint (type-aware TS rules)
npm run format           # biome format --write
npm test                 # vitest
```

Run a single test file/case with vitest directly, e.g. `npx vitest run path/to/file.test.ts` or `npx vitest -t "test name"`.

Husky runs lint on pre-commit (see `prepare` script) — don't bypass it. The hook (`.husky/pre-commit.sh`) runs Biome with `--write` on every staged `.ts`/`.tsx` file and then `git add`s those files again, which stages their **working-tree** content. So if a staged TS file also has unstaged edits, those edits silently land in the commit (this put half of a later feature into the 2026-10-06 upstream merge commit). To split work across commits, make sure no staged TS file has unstaged changes (check `git status` for `MM`), or build the commit with `git commit-tree` from a temporary index.

The repo lives in iCloud Drive, which sometimes creates untracked duplicates named `<name> 2.<ext>` (39 of them on 2026-10-06, including copies of `src/` files made minutes after they were edited). They are usually byte-identical to the original. They inflate the status line's simplify count, and copies under `src/` can be picked up by tooling. Before deleting one, check it with `cmp` against the original. One that differs can be an older snapshot, such as `docs/plan 2.md`, which was missing later additions; `diff` it before deleting. A large merge makes them too: the 2026-11-26 upstream sync produced 13 copies of newly added files, including `* 2.test.ts` files that vitest picks up and runs. `git status` doesn't list them, so look with `find src -name "* 2.*"` after a sync.

Prototypes go in the git-ignored `prototypes/<name>/` folder at the repo root (also in `.git/info/exclude`); record each one's verdict in `docs/plan.md` or `docs/alternatives.md` so the folder can be deleted. `prototypes/safari-spotify-dnr/prototype.patch` is the failed Safari `declarativeNetRequest` framing rule.

`.env` needs `VITE_SPOTIFY_ID`, `VITE_SPOTIFY_SECRET`, `VITE_TIDAL_ID`, `VITE_TIDAL_SECRET`, `VITE_YOUTUBE_KEY` for those services' features to work (Discogs works keyless).

## Manifest version and the Safari wrapper

`src/manifest.ts` generates both Manifest V2 (`getManifest(2, ...)`) and V3 (`getManifest(3, ...)`, the default) from one shared definition (`sharedManifest`). Which one gets built is controlled by the `MANIFEST_VERSION` env var read in `vite.config.ts`.

The Safari native app (`EvenBetterRYM/EvenBetterRYM.xcodeproj`) does **not** have its own build step — its iOS and macOS Safari Web Extension targets both reference `dist/manifest.json`, `dist/assets`, `dist/src`, `dist/background.html`, `dist/changelog.html`, `dist/changelog.css`, `dist/changelog.js`, and `dist/icons` directly via `../../dist/...` path references in `project.pbxproj`. A new top-level file in `dist/` isn't bundled until it's added to both targets in `project.pbxproj` (upstream's `changelog.js` needed this in the v3.3.0 sync), so compare `ls dist` with those references after each sync. Running `npm run build:safari` regenerates `dist/` and is picked up by both platforms simultaneously — there is no separate iOS vs. macOS JS build. After running it, re-archive/reload in Xcode to see the change.

V2 (Safari) uses a persistent-page background (`background.scripts` + `persistent: false` — Safari on iOS/iPadOS requires `persistent: false` whenever `background.page`/`scripts` is used instead of `service_worker`, or App Store validation fails). V3 uses `background.service_worker`.

**The Safari build ships its own changelog.** The page an update opens on its own (`changelog.html`, path in `src/shared/extension-pages.ts`) is kknq's `public/changelog.html` on Chrome/Firefox, but `SAFARI_BUILD=true` (set by both `build:safari` scripts) makes `vite.config.ts`'s `safariChangelog` plugin copy `safari/changelog.html` over it after the build, keeping the file name the Xcode targets reference. Upstream's page numbers its versions 3.x, which didn't match the App Store's 2.x (decided 2026-11-30). The Safari page reuses kknq's `changelog.css`/`changelog.js` (which throws if the `.preview-dialog` markup is missing) and is written in the same fuller style as kknq's, not condensed like `whats-new.txt`: each version lists what's new for Safari users since the previous App Store version, adapted from kknq's entries plus the fork's own user-facing changes, in a neutral voice. Before each submission, add the version's section and set its date (2.4's says "Not yet released"). The popup footer's "📰 What's new" button reopens it, and the footer's GitHub link points at this fork, since Safari reports belong here (RYM List and Donate stay kknq's).

**The Safari build reports the App Store version, not kknq's.** With `SAFARI_BUILD=true`, `vite.config.ts` sets the manifest's `version` to the macOS targets' `MARKETING_VERSION` in `project.pbxproj` (`src/safari-app-version.ts`, which fails the build if the macOS configurations disagree or the value isn't a valid extension version); Chrome/Firefox builds keep `package.json`'s. Decided 2026-11-30 so Safari-only releases still change the number that makes the update page open, and so users see one number. So at submission, bump `MARKETING_VERSION` in Xcode *before* `npm run build:safari` and archiving, or the bundle ships the old number. The never-shipped iOS targets (1.0) share `dist/`, so they'd report the macOS version. Copies released before this reported upstream's number (3.3.0 in v2.2 and v2.3), so the first release with it goes down (3.3.0 to 2.4); the only update handler opens the changelog on any change, and Safari still reports a lower number as an update (tested locally 2026-11-30: going from 3.5 to 2.3 opened the tab). Safari opens the update tab as soon as it notices the rebuilt bundle, while still running, without the app being reopened; quitting Safari right after closes that tab for good, which made earlier local tests look like nothing happened. Watch upstream syncs for code that compares versions, which would now see Safari's 2.x.

Safari has no `browser.downloads`. The background's `download.ts` falls back to clicking a link injected into the RYM tab; the popup's `popup/download-text.ts` clicks a `data:` link, which Safari opens as a new tab instead of downloading (a blob link failed there with WebKitBlobResource error 1, seen 2026-11-30). Route any new upstream `browser.downloads` call through one of these.

Safari-specific native settings persistence: content scripts/popup talk to the background script via `browser.runtime.sendMessage` (see `src/shared/utils/messaging.ts`), and the background script (`src/modules/background/index.ts`) proxies feature-toggle settings through `browser.runtime.sendNativeMessage` to `SafariWebExtensionHandler.swift` (`EvenBetterRYM/Shared (Extension)/`), which persists them via native `UserDefaults` rather than `storage.local` — this was a deliberate change (see `native-settings.ts`) so settings survive Safari's "clear web history" action, which wipes extension storage but not native UserDefaults.

### Rebuilding for Safari without opening the Xcode GUI

The macOS app+extension target can be built and launched entirely from the CLI (confirmed working 2026-08-23), which matters since the user's primary dev/test target is Safari:

```sh
npm run build:safari

xcodebuild -project EvenBetterRYM/EvenBetterRYM.xcodeproj \
  -scheme "EvenBetterRYM (macOS)" -configuration Debug build

open "$(xcodebuild -project EvenBetterRYM/EvenBetterRYM.xcodeproj \
  -scheme "EvenBetterRYM (macOS)" -showBuildSettings 2>/dev/null \
  | awk -F'= ' '/ BUILT_PRODUCTS_DIR /{print $2}')/EvenBetterRYM.app"
```

Signing is `CODE_SIGN_STYLE = Automatic` / `CODE_SIGN_IDENTITY = Apple Development`, the same identity Xcode's own Run button would use, so `xcodebuild build` signs without any GUI interaction. As with the GUI workflow, step 3 (relaunching the built `.app`) is what actually gets a running Safari session to pick up the change — `npm run build:safari` alone only regenerates `dist/`. First-time setup (enabling the extension in Safari → Settings → Extensions) is still a one-time manual step, not scriptable.

Caveat: `xcodebuild build` on its own bumped `CURRENT_PROJECT_VERSION` in `project.pbxproj` as a side effect of building (10 → 11, observed 2026-08-23) even though no source changed — worth checking `git diff EvenBetterRYM.xcodeproj/project.pbxproj` after a CLI build if you weren't intending to touch versioning, since it's easy to accidentally bundle an unintended build-number bump into an unrelated commit.

**Gotcha: don't run two copies of the app at once.** If a prior build was ever launched from `/Applications` (e.g. an earlier manual install) and a newer one is also running from Xcode's debug build-products folder (the `open .../BUILT_PRODUCTS_DIR/EvenBetterRYM.app` step above), having both open simultaneously breaks feature-toggle persistence — settings appeared not to survive a page reload or a new Safari session (observed 2026-09-11). Quit whichever copy isn't the one you're actively testing before relying on native-settings behavior; only one running instance should own the extension at a time. Quitting the app isn't enough to choose which copy's extension Safari runs: after launching a local build, `pluginkit` can list both it and the App Store copy, and on 2026-11-14 Safari kept running the App Store one. Turn the other copy off in Safari → Settings → Extensions, and confirm by comparing the background script's filename in its console (e.g. `background-<hash>.js`) with `dist/assets/`. Unticking one of the two rows there isn't reliable either: Safari's `~/Library/Containers/com.apple.Safari/Data/Library/Safari/WebExtensions/Extensions.plist` keeps a single `com.EvenBetterRYM.Extension (7C45KQPPCV)` entry for both copies, since they share a bundle id and team (seen 2026-11-14, with the App Store copy still running after a toggle). Safari's checkbox can also refuse to turn off at all: on 2026-11-26 the user couldn't untick it and deleted the local copy instead. A registered copy can still be switched off in Safari, which shows up as `Enabled = 0` under `com.EvenBetterRYM.Extension (7C45KQPPCV)` in that `Extensions.plist` (`defaults read` it); only the user can switch it back on, in Safari → Settings → Extensions. To stop macOS loading the extension without deleting anything, `pluginkit -e ignore -i com.EvenBetterRYM.Extension` (undo with `-e use`; offered, not yet tried). A quick check from the shell: `ps -axo pid,lstart,command | grep "EvenBetterRYM Extension"` shows the path of the running native helper, which Safari launches from whichever copy's extension started (the background script asks it for settings at startup).

**Gotcha: Finder's date on `EvenBetterRYM.app` doesn't show whether a rebuild landed.** A bundle folder's modification date only changes when its direct children are added or removed, so after a rebuild `/Applications/EvenBetterRYM.app` can still show an older time while the files inside are new (observed 2026-10-01: folder 14:22, appex contents 14:30). To check what Safari is actually running, open the page's Web Inspector → Sources and compare the extension script's hashed filename (e.g. `release-submission/main-<hash>.js`) with the one in `dist/assets/`. Safari only picks up a new build after the app is relaunched.

**Gotcha: the extension is unchecked every time Safari relaunches** (seen 2026-11-07, the day after archiving v2.0). `pluginkit -mAvvv -i com.EvenBetterRYM.Extension` showed the only registered copy was the archive's temporary build (`DerivedData/.../ArchiveIntermediates/.../InstallationBuildProductsLocation/Applications/EvenBetterRYM.app`), which Xcode deletes after archiving, so it pointed at nothing. The fix was to unregister it (`lsregister -u <path>`, `pluginkit -r <appex>`), then register the installed copy (`pluginkit -a /Applications/EvenBetterRYM.app/Contents/PlugIns/EvenBetterRYM\ Extension.appex`, `lsregister -f -R /Applications/EvenBetterRYM.app`). `lsregister` is at `/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister`. Check this after each archive: it happened again after archiving v2.1 on 2026-11-14, when `pluginkit` listed the archive's `ArchiveIntermediates/.../EvenBetterRYM.app` alongside the App Store copy. And again after archiving v2.4 on 2026-11-30, when the archive also put the App Store copy back in `pluginkit`'s list after it had been removed for local testing; removing the archive's entry left only `/Applications`. Since 2026-11-07 the user runs the App Store copy day to day. As of 2026-11-10 it sits at the plain `/Applications/EvenBetterRYM.app` (root-owned, with `_MASReceipt`); there is no `EvenBetterRYM 2.app` anymore. A local Xcode build for testing becomes a second copy of the app, so see the two-copies gotcha below, and quit the local build when you're done testing.

**Gotcha: the plain `xcodebuild … build` above now fails with `remove failed … you don't have permission`** (seen 2026-11-10). The project has `DEPLOYMENT_LOCATION = YES` with `INSTALL_PATH = /Applications` (via `~/.xcode-dstroot-root`), so it tries to overwrite the root-owned App Store copy. `Build/Products/Debug/EvenBetterRYM.app` is also just a symlink into that install, so it can't be used as an output either. Build into a separate folder instead:
```sh
OUT=~/Library/Developer/Xcode/DerivedData/EvenBetterRYM-haaqbweouvaqkpfiputlivormmob/Build/Products/Debug-local
xcodebuild -project EvenBetterRYM/EvenBetterRYM.xcodeproj -scheme "EvenBetterRYM (macOS)" \
  -configuration Debug DEPLOYMENT_LOCATION=NO CONFIGURATION_BUILD_DIR="$OUT" build
open "$OUT/EvenBetterRYM.app"
```
Launching it registers that copy's extension, but the App Store copy can stay registered too (both were listed on 2026-11-14, and Safari kept running the App Store one), so see the two-copies gotcha. To test the local build reliably, quit Safari, `pluginkit -r` the App Store appex, then open the local app and Safari. That wasn't always enough: on 2026-11-29, with `pluginkit` listing only the local appex, a relaunched Safari still started the App Store copy's native helper (`ps` showed `/Applications/EvenBetterRYM.app/.../EvenBetterRYM Extension`). Also running `lsregister -u /Applications/EvenBetterRYM.app`, killing that helper, and `pluginkit -a`/`lsregister -f -R` on the local app before reopening Safari fixed it. Check the helper's path with `ps` after every relaunch. When done testing, re-register the App Store copy with the `pluginkit -a`/`lsregister -f -R` commands above, and `pluginkit -r`/`lsregister -u` the local copy so Safari doesn't pick it.

**Gotcha: linker error `Open() failed, errno=2 … EvenBetterRYM.debug.dylib` under `~/.xcode-dstroot-root/Applications/`** (seen 2026-10-01). At that moment `/Applications/EvenBetterRYM.app` was missing entirely. The likely cause, inferred and not reproduced, is that the installed app was deleted while Xcode's incremental build still considered its debug dylib up to date. A CLI `xcodebuild … build` right afterward relinked and succeeded. If it recurs, try Product → Clean Build Folder, then rebuild.

## Debugging: reaching the extension's own pages in Safari

To open any extension-internal page directly (background page, or the
`import-check` debug page below) in the macOS Safari app: Safari > Develop
menu > select the extension ("EvenBetterRYM for Safari") > pick the
background page to open its Web Inspector. In that inspector's Console, run
`browser.runtime.getURL("path/to/file.html")` to get the full
`safari-web-extension://<uuid>/...` URL, then paste that into a normal
Safari tab. The UUID is unique per install and isn't discoverable any other
way from the UI. Checked (2026-08-14) whether this UUID can be made stable
across rebuilds so it wouldn't need re-fetching each time — no supported way
found; it's assigned by macOS's own extension registration system
(`pluginkit`/Launch Services), not by anything in the extension's manifest
or bundle config, and Apple doesn't document the assignment behavior. Not
worth re-investigating without new evidence; the background-script
auto-console-log below is the actual mitigation.

**The user's userscripts also edit RYM pages.** They run in the Userscripts app, from `~/Library/Containers/com.userscripts.macos.Userscripts-Extension/Data/Documents/scripts/`; the user's own repo of them is `../Userscripts` (pushed to `ArkfallBravo/Userscripts`), and the installed copy isn't always the newest one there (the installed "Click on track or album name to google it" is the `BACKUP COPY` version). When an RYM element the extension expects is missing or flashes and disappears, check them before debugging the extension: on 2026-11-26 that script's `.album_title.innerHTML = …` deleted the `[AlbumNNN]` box (fixed there in `befbf8a`). `getReleaseTitleData` reads the title from `.album_title`'s own text nodes and its `.artist`, so a script that wraps or replaces the title text can also make the reference-link buttons disappear.

Remember `dist/` regenerating (`npm run build:safari`) is **not** picked up
by a running Safari session until the `EvenBetterRYM (macOS)` target is
rebuilt/relaunched in Xcode — this trips people up because the file/URL
looks like it should just work after a plain `npm run build:safari`.

### `src/modules/import-check/` debug page

An extension-internal page (wired in via `additionalInputs.html` in
`vite.config.ts`, the same mechanism `@samrum/vite-plugin-web-extension`
uses for the popup) that calls services' `resolve()`/`search()` directly,
without navigating to rateyourmusic.com or anywhere else. It exists because
of a specific problem hit while debugging a Beatport import failure that
only reproduced in the macOS Safari app (see `docs/archive/import-debugging-2026-07-08.md`): driving the real
"Import" form with Selenium/`safaridriver` (kept under `e2e/`, per explicit
user choice, even though unused) triggers Cloudflare's bot challenge on
navigation, since Safari's remote-automation mode sets `navigator.webdriver`
and Cloudflare detects it — this happens on the RYM page itself, not just on
Cloudflare-fronted target sites, making full-page automation a dead end here.
Calling a service function directly from a page that never navigates
anywhere sidesteps that entirely.

`app.tsx` renders three independent panels, each in its own file:
- `import-panel.tsx` — the original resolve check: one URL per `RESOLVABLES`
  service, entered as a textarea of service-name → URL pairs. The default
  URLs (a specific "The World of Monnom Black" various-artists release, one
  URL per service) came from `e2e/urls.json` (gitignored, personal test
  data) — baking them into this file means they're tracked in git now,
  unlike the gitignored copy.
- `search-panel.tsx` — the autofind check, added to triage "autofind link"
  failures (the stream-links module's `service.search()` icons): a single
  artist/title pair run against every `SEARCHABLES` service (the ones with a
  `search()`, currently 8 — Apple Music, Bandcamp, SoundCloud, Spotify,
  YouTube, Deezer, Qobuz, Tidal), rendering each match's URL as a clickable
  link (not just PASS/FAIL) so a confidently-wrong match is visible, not
  just a thrown error.
- `saved-cases-panel.tsx`: "Run all" runs every release in
  `autofind-cases.ts` against each ticked service, one release at a time,
  after clearing cached search results (`search-cache.ts`). Services with
  a hand-checked link in a case get PASS / WRONG LINK / MISSED
  (`autofind-verdict.ts`); the rest show as unchecked. "Copy results"
  copies the run as JSON.

The panels share `check-runner.ts`'s `runChecks()` — the same
parallel-run/`OneShot`-per-key pattern the resolve panel originally had
inline, generalized so the search panel didn't reimplement it. Note for
interpreting search-panel results: every `SEARCHABLES.search()` is
`withCache`-wrapped (`src/shared/utils/cache.ts`), and a **successful**
match is cached in `browser.storage.local` for 1 hour keyed by the exact
`{artist, title}` pair — failures and not-found results are never cached, so
a currently-broken finder always re-hits the network, but re-running the
same pair right after fixing something can still show the old cached URL.
Also: Spotify/Tidal/YouTube's finders need `.env`'s
`VITE_SPOTIFY_ID`/`SECRET`, `VITE_TIDAL_ID`/`SECRET`, `VITE_YOUTUBE_KEY`
respectively — a missing key fails that finder for a reason unrelated to the
finder's own logic, worth ruling out before treating a fail as a real bug.

**Gated behind `VITE_DEBUG_TOOLS` so it doesn't ship**: `npm run build:safari`
(and plain `npm run build`) never include this page — `vite.config.ts` only
adds the `additionalInputs.html` entry when `env.VITE_DEBUG_TOOLS === "true"`,
so with the flag unset the page is absent from `dist/` entirely, not just
unlinked. `npm run build:safari:debug` sets the flag inline (same pattern as
`MANIFEST_VERSION`/`EXTENSION_DISPLAY_NAME` in `build:safari`) to produce a
build that includes it. The background script also logs the debug page's
`browser.runtime.getURL(...)` to its own console on startup, gated on the
same `import.meta.env.VITE_DEBUG_TOOLS` check, so you don't have to type the
`browser.runtime.getURL("src/modules/import-check/index.html")` one-liner by
hand each time — open the background page's Web Inspector (see above) and
the URL is already printed. Easier still, a debug build's toolbar popup has a "🛠️ Debug panel" row under the GitHub | RYM List | Donate footer that opens the page in a new tab (`browser.tabs.create`). The debug build also names the extension "EvenBetterRYM for Safari DEBUG", so it's distinguishable in Safari's Develop menu. The flag check and page path live in `src/shared/debug-tools.ts` (`hasDebugTools()`, `importCheckPagePath`), shared by the background log, the popup row and `vite.config.ts`. The path has to be the on-disk `dist/` path
(`src/modules/import-check/index.html`, matching the
`additionalInputs.html` entry and the resulting `web_accessible_resources`
entry in the built `manifest.json`) rather than a shorter `import-check/...`
path — using the shorter form once produced Safari's "Safari Can't Find the
File" / `NSURLErrorDomain -1100`, since it pointed at a resource that
doesn't exist in the bundle. Because the check is a compile-time-constant comparison,
Vite dead-code-eliminates the console.log call, the popup row and the import-check
module from a plain `build`/`build:safari` — confirmed by grepping the
built `dist/assets/` for the log string and for `import-check` files after
each build variant, not just by reading the source.

The Safari app's App Store Connect listing needs a Privacy Policy URL. This is hosted as a static page on a dedicated `gh-pages` branch (root `index.html`, orphan branch — no shared history with `main`), published via GitHub Pages at `https://arkfallbravo.github.io/even-better-rym/`. Kept on its own branch rather than in `main`'s `docs/` folder (which holds internal architecture notes like `codebase.md`/`plan.md`, not public content) so `main`'s tree/history stays free of unrelated public-facing HTML. To update the policy text, edit `index.html` on the `gh-pages` branch directly and push — it is not part of the Vite build or `dist/`.

## App Store Connect metadata (macOS/iOS "EvenBetterRYM for Safari" listing)

These values live only in App Store Connect's web UI, not in this repo, so they're recorded here in case the listing needs to be recreated or updated for a future version:

- **Copyright**: `2026 Helena Simson` — matches the name the Apple Developer account is registered under.
- **Support URL**: `https://github.com/ArkfallBravo/even-better-rym/issues` — no dedicated support site, so this points at the repo's issue tracker (same pattern as the privacy policy's contact link). Issues were off on the fork (GitHub's default for forks) until 2026-11-30, so this link didn't work before then; turning them off again would break it.
- **Age Ratings → Capabilities**: `Unrestricted Web Access` = No (the app is a Safari Web Extension whose content scripts only run on rateyourmusic.com per `manifest.ts`'s `content_scripts` matches — no in-app browser); `User-Generated Content` = No (the extension reformats/enhances RYM's existing page content but doesn't itself host, aggregate, or redistribute user-created content as part of its own feature set).
- **Content Rights**: "Yes, it contains, shows, or accesses third-party content, and I have the necessary rights" — the extension displays RYM page content and fetches metadata/embeds from streaming services (Spotify, Apple Music, Bandcamp, Discogs, Tidal, YouTube, etc.) via each service's official public API.

**Tracking what changed since the last submission**: the commit that was actually on `main` when the v1.0 build was submitted for App Store review (2026-07-28) is tagged `app-store-v1.0-submission` (pushed to origin, points at `5d776223`). For a future version's "What's New" text, diff from there — `git log app-store-v1.0-submission..main` — rather than guessing how far back to look. When a new version is submitted, tag that new submission point too (following the same `app-store-vX.Y-submission` naming) so the chain stays unbroken.

**Shipped versions.** v1.3 (build 12) is live on the App Store, submitted around 2026-09-06 (the Xcode repo's `4473f69` bump), per the user. It is tagged `app-store-v1.3-submission` on `0942e7c` (pushed to origin), the fork's `main` tip at that bump. The commit was inferred from timestamps, not confirmed as the submitted build. v1.1 and v1.2 have no tags either. v2.0 (build 13) is live on the App Store (the user installed it from there on 2026-11-07), tagged `app-store-v2.0-submission` on `d4a91cf` (pushed). v2.1 (build 14), a bug-fix release for Safari's Spotify autofind and the toolbar icon's per-page enabled/disabled state, was submitted on 2026-11-14, approved on 2026-11-15, and tagged `app-store-v2.1-submission` on `9f3f217`. v2.2 (build 15), the vote-based autofind plus upstream 3.2.0 and 3.3.0, was submitted on 2026-11-15 after 2.1's approval, tagged `app-store-v2.2-submission` on `36c6a2f`, and was live by 2026-11-17 (the installed App Store copy read 2.2); its release notes are in `app store submission stuff/whats-new.txt` (each version's notes cover only what's new since the previous version). v2.3 (build 16), the voted-down autofind plus upstream's changes through #237 (discography filters, Discogs search, top-releases link, reference-links redesign), was submitted on 2026-11-26 and tagged `app-store-v2.3-submission` on `9d507c7`; it also replaced the App Store description with one covering every feature. v2.4 (build 17), upstream 3.4.0 and 3.4.1 (track tags, release themes, wishlist shuffle, multi-issue ratings) plus the keyless Safari YouTube search, the Safari changelog and App Store version number, was submitted on 2026-11-30 and tagged `app-store-v2.4-submission` on `763ced7` (`main` was fast-forwarded to it the same day and `sync-upstream-3.4.0` archived; the Xcode repo's bump is `294f6df`, pushed). It's the first version whose extension reports the App Store number (2.4, down from 3.3.0). 2.0 was chosen over 1.4 on 2026-11-06 because it's the biggest update yet and drops macOS 11. The user wants the macOS deployment target as low as possible, to support as many users as possible for as long as possible (2026-11-06), so revert Xcode's "recommended settings" bump to 14.0 if it reappears. v1.3 shipped at 11.0, but the installed Xcode refuses to build below 12.0 (an error, not a warning), so v2.0 uses 12.0, which drops only macOS 11 (decided 2026-11-06). Record each submission here and tag it at the time, because new sessions only see the docs and git.

**Working drafts of the App Store Connect description and "What's New" text** live in `app store submission stuff/` as `app-store-description.txt` and `whats-new.txt`. Since v2.3 the description lists every popup feature, grouped under headings that roughly follow `featureGroups` in `src/shared/pages.ts`, at about 3,000 of App Store Connect's 4,000 characters; when a sync adds a feature, add a bullet to the next version's staged copy (the old description had fallen to 15 of 40 features). Version numbers follow the convention the user kept for v2.3: bump the middle number when a release adds features, the last only for a fixes-only release. That directory also holds the macOS screenshot PNGs and replaced the previously git-tracked `screenshots/` dir (removed in commit `6e6ab63`). The top-level files in `app store submission stuff/` are tracked in git. A per-version subfolder (e.g. `app store submission stuff/v1.2/`) is used to stage the next submission's in-progress screenshots/drafts before they're promoted to the top level — that subfolder is `.gitignore`d (pattern per version, e.g. `app store submission stuff/v1.2/`) so in-progress staging doesn't get committed prematurely; add a new pattern for each version as it starts.

**Producing a `*_2560x1600.png` macOS screenshot** (the App Store's required macOS screenshot size): the user's own two-command `sips` pipeline is the canonical method — don't re-derive a crop/scale transform independently, even if the result looks bordered:
```sh
sips -Z 2560 <source>.png --out <source>_2560.png
sips --cropOffset 0 71 --cropToHeightWidth 1600 2560 <source>_2560.png --out <source>_2560x1600.png
```
Verified byte-for-byte identical (0.0 mean pixel diff) against the existing `mac_add_release_2560_1600.png` reference. The `cropOffset 0 71` is calibrated to this project's window screenshots specifically — captured Safari window position/size has been pixel-identical across every source screenshot checked so far (same `content bbox` in raw captures regardless of page content). Reusing these exact two commands is safe as long as future screenshots keep that same window position/size; the output legitimately has an uneven black margin around the window (61px top / 49px bottom / 20px left / 162px right) — that is not a bug to fix, it's what the established pipeline produces.

## GitHub repo notes

`ArkfallBravo/even-better-rym` is itself a fork (of `kknq`'s repo). When opening a PR via the GitHub web UI, it defaults the **base repository** dropdown to the upstream fork parent (`kknq/...`), not `ArkfallBravo/even-better-rym` — if the PR is meant to land in this repo's own `main`, both the base repository and base branch dropdowns need to be set explicitly, or the PR silently proposes merging into the wrong repo entirely.

**Preparing an upstream PR.** The fork has drifted far from `upstream/main` (fork-only Apple Music per-track artists, credits auto-fill, native settings, `/simplify` refactors), so don't cherry-pick fork commits wholesale. Create the branch from `upstream/main` and port only what the feature needs (done this way for the tracklist artist-link picker, 2026-10-02). Things found while doing it:
- `git switch -c <branch> upstream/main` makes the branch track `upstream/main`, so a bare `git push` targets kknq's repo. Push with `git push -u origin <branch>`.
- Upstream has no CI workflows, no `build:safari` script, no `CLAUDE.md`/`docs/`, and doesn't use this fork's file-header blocks. Don't create docs on an upstream-based branch, since they'd show up in the PR diff. Switch to a fork branch first to update `docs/` or run `/preserve`.
- On an upstream-based checkout, `npm run lint` fails on untracked local reference files (`Release Editing - Rate Your Music*.html`, `e2e/`, etc.) that upstream's `.gitignore`/`biome.json` don't exclude. Run `biome check`/`tsc`/`eslint` on the changed paths instead. Since 2026-10-06 the fork's `.gitignore` rules are also copied into `.git/info/exclude` (local, never committed), so `git status` and the status line's simplify count skip those files on every branch; the saved RYM pages alone had added about 7,000 lines to the count. Whether that also fixes `npm run lint` is unchecked. If the fork's `.gitignore` gains a rule, add it there too.
- **Upstream's `runScript` is async** (checked 2026-10-06). It asks the background script to run the code with `browser.scripting.executeScript` in the page's main world and returns a promise. The fork's `runScript` injects a `<script>` synchronously instead. Ported code that reads the DOM after a `runScript` call (filed-under edits, the tracklist's advanced/simple switch) has to await it, and run successive calls one at a time.
- Upstream's settings modules (e.g. `shared/stream-links/settings.ts`) read and write `~/shared/utils/storage` directly, where the fork uses `stored-settings`. A patch from the fork applies cleanly, but its tests' mocks need upstream's names (`vi.mock("../utils/storage")`, `storage.get`); seen porting the stream-links off switch on 2026-11-17.
- Upstream's `~/shared/utils/dom` imports its messaging module, which loads `webextension-polyfill` and throws under vitest. A test whose module imports `dom` needs `vi.mock("~/shared/utils/dom", ...)`, like `applemusic/search.test.ts`'s `vi.mock` of `fetch`.
- **Testing an upstream-based branch in Safari:** `MANIFEST_VERSION=2 npx vite build`, then the usual `xcodebuild` from the Safari rebuild section. Upstream lacks the native-settings code, so feature toggles may behave differently. This replaces the app in `/Applications`, so rebuild from the fork (`npm run build:safari` + `xcodebuild`) afterward. Upstream also lacks the fork's Safari download fallback (`background/download.ts` calls `browser.downloads.download`, which Safari doesn't have), so image downloads spin forever in that build; that isn't a regression from the branch's changes.

The user always prefers archiving a finished branch to deleting it (restated 2026-11-15). **Archived branches** live under `refs/archive/<name>` (`git for-each-ref refs/archive`), so they stay in the repo but out of branch lists and switch menus. Archive with `git update-ref refs/archive/<b> refs/heads/<b> && git branch -D <b>`; restore with `git switch -c <b> refs/archive/<b>`. For a branch already merged into the current branch, lowercase `git branch -d` is enough and refuses an unmerged one. Their `origin` copies were left in place, where they exist. Twelve merged branches were archived this way on 2026-10-11, including `artist-pickers`, `sync-upstream` and `sync-upstream-2.8`, `guest-credits` on 2026-10-12 (never pushed, so it has no `origin` copy), `sync-upstream-3.1` on 2026-11-06 (also never pushed), `sync-upstream-3.3` on 2026-11-15 (never pushed; merged into `main` for v2.2), `sync-upstream-3.4.0` on 2026-11-30 (never pushed; fast-forwarded into `main` for v2.4), and the three chart-shortcuts branches on 2026-11-06: `chart-shortcuts-customization` (squashed onto `main` as `a45c823`, so `-D` was needed), `chart-shortcuts-upstream` (closed PR #72) and `chart-shortcuts-upstream-update` (merged PR #73).

There was previously a branch ruleset on `main` named "Reckon comprehension (managed)" (a third-party GitHub App requiring a status check before merge/push) — it was deleted via `gh api -X DELETE repos/ArkfallBravo/even-better-rym/rulesets/<id>` on 2026-07-28 because it blocked direct pushes to `main` and the user didn't want it. `main` currently has no required-status-check ruleset; if one reappears unexpectedly, check `gh api repos/ArkfallBravo/even-better-rym/rulesets` before assuming it needs a PR workflow to satisfy it.

`chart-searchbar` diverged from `main` at `10b8f106` and has since kept its own independent `docs/plan.md`/`docs/todo.md` entries in parallel with `main`'s (e.g. both branches separately documented the same Beatport/Qobuz/Melon import-failure investigation from 2026-07-28, in different wording). Cherry-picking `main` fixes onto `chart-searchbar` (or vice versa) reliably conflicts in these two doc files even when the code changes apply cleanly — resolve by keeping both sides' unique content (append rather than pick one), except where one side's wording is simply an earlier/unresolved draft of what the other side already resolved (e.g. "not yet investigated" vs "**Resolved** ..." for the same issue) — keep the resolved version in that case. Always double check `git status`/`git rev-parse --abbrev-ref HEAD` before and after each cherry-pick in a multi-commit sequence — mid-sequence branch state can silently reset between tool calls.

**Bringing `chart-searchbar`'s work to `main` (done 2026-08-06, squashed as `f96852bd`):** `git cherry -v main chart-searchbar` found 20 commits not equivalent to anything on `main`, but 3 of those (pull-credits auto-import, Qobuz locale fix, Melon host permission) were excluded — diffing each pair's code changes only (excluding the three doc files) showed the actual code was identical to what `main` had already independently landed, just narrated differently in docs; only the remaining 17 chart-shortcuts feature/docs commits were cherry-picked. A nastier doc-conflict shape than the paragraph above describes turned up partway through: one commit's conflict block contained a **wholesale duplicate** of a block already merged earlier in the same cherry-pick sequence (not just similar wording) — worth grepping a distinctive phrase from a conflict block against the rest of the file before assuming both sides are unique content to keep. After all 17 applied cleanly, the resulting commits were squashed into one (`git reset --soft <original main tip>` + single commit) per the user's preference — the full granular 17-commit history stays on `chart-searchbar` untouched.

That squash also surfaced two lint-config gaps, now fixed: (1) `biome.json`'s `files.includes` had no exclusion for the non-source reference-dump files `chart-searchbar` had committed (`apple_music_source.html`, `charts_source.html`, a saved GitHub-issue HTML page) — Biome was linting them as real markup and raising ~230 spurious a11y errors; excluding them by exact filename fixed it. Biome's glob syntax requires literal `[`/`]` in a filename to be escaped as `\[`/`\]` (`Character class [] are not supported` otherwise) — the uBlock issue HTML's `[Safari]` prefix needed this. (2) Separately, `npm run lint` (`biome check && tsc && eslint`) was already failing on `main` *before* this work, unrelated to it — `src/modules/hide-votes/app.ts` has a pre-existing Biome error, and Biome has no `vcs.useIgnoreFile` config so it also scans gitignored paths (`.claude/settings.local.json`, the untracked `EvenBetterRYM/` dir) and flags issues there too. Since `biome check` runs first in the chain, that pre-existing failure was silently blocking `tsc`/`eslint` from ever running as part of `npm run lint` — run them directly on specific changed files to verify cleanliness when this happens rather than trusting the chained command's exit code.

## Architecture

### Feature module pattern

Each feature lives in its own directory under `src/modules/`. Every module follows:
- `main.ts` — entry point injected by a `content_scripts` entry in `src/manifest.ts`. Wraps everything in a top-level `await runModule('key', async () => { ... })`.
- `app.ts` / `app.tsx` — the actual feature logic or root Preact component.

`runModule` (`src/shared/page-settings.ts`) checks the feature's enabled/disabled toggle (via `getModuleEnabled`, which round-trips through the background script) before running the callback, and swallows errors from `callback()` (e.g. a module failing because an expected DOM element isn't present on some page layout is expected, not fatal).

Adding a module requires wiring it in three places: a `content_scripts` entry in `src/manifest.ts`, a `PageKey` + label/hint entry in `src/shared/pages.ts`, and the module directory itself.

When a module needs to suppress RYM's own native event handling on an element, replace the `on*` property handler (`input.onkeyup = ...`) rather than `addEventListener` — RYM assigns its own handlers via the `on*` properties, so `addEventListener` only adds a second listener alongside the original instead of taking it over, and both fire. Save the original handler reference first and conditionally forward to it so RYM's own behavior still runs once your module's own state no longer needs to intercept it. (`src/modules/chart-shortcuts/app.ts` used to be the example of this pattern via `suppressNativeKeyUp`/`suppressNativeBlur`, overriding the chart-builder search input so its own suggestion overlay could take over — but that overlay turned out to actively fight RYM's own native dropdown rather than coexist with it; see the `chart-shortcuts` redesign entry in `docs/archive/chart-shortcuts-and-chart-searchbar-2026-07-08.md`, which removes the overlay and those two functions entirely.)

RYM's own chart-builder search widget (`RYMbrowser`, from `cdn.sonemic.net/dist/rym25/js/ui/browser.js`, not part of this repo) is what actually owns the `ui_browser_*` DOM ids (`ui_browser_input_page_charts_settings`, `ui_browser_list_page_charts_settings`, `ui_browser_list_contents_page_charts_settings`) that `chart-shortcuts` reads/writes — these are RYM's own element ids, not ones this codebase created, so any module touching them is touching native UI state, not a sandbox of its own. Useful internals if a future module needs to integrate with this widget rather than replace it: `RYMbrowser.currentResultSet["<id>"]` holds the exact `{results: [...]}` JSON currently rendered in that widget's list (same shape as `/api/1/browse/music/`'s response); `RYMbrowser.path["<id>"]` is the sub-browse navigation stack (empty = showing top-level search results, non-empty = the user has clicked into "Browse sub-genres/descriptors" and the list now holds sub-items); and `RYMbrowser.addBrowserItem(id, filterType, itemId, name)` just forwards to `RYMchart.addBrowserItem(filterType, itemId, name)` (the same function this module already calls directly) before clearing the input and nav path.

Content scripts execute in an isolated JS world: they share the DOM with the page but have their own separate `window`, so a page-defined global (e.g. `window.RYMchart`, `window.streamingPreferences`) is always `undefined` from inside a content script's own code, no matter how long you wait for it — this is not a timing issue, and checking `typeof window.X` in the devtools console won't reproduce it, since the console runs in the page's own world. This bit `chart-shortcuts` directly: an early version called `window.RYMchart.addBrowserItem(...)` straight from `app.ts` and silently no-opped, even though a companion Tampermonkey userscript doing the exact same call (unsandboxed, running in the page's real world via `@grant none`) worked fine. To reach a page global, use `runScript()` (`src/shared/utils/dom.ts`) to inject a `<script>` tag whose contents execute in the page's real world. For a fire-and-forget call with no return value, build the whole operation (including any transient monkey-patching, like temporarily no-op'ing a callback to suppress an unwanted side effect) as one self-contained injected script (see `applyItem`/`updateChart`/`patchRYMChartRemoval` in `chart-shortcuts/app.ts`). To read a value back into the content script, dispatch a `CustomEvent` with the value as `.detail` from the injected script and listen for it via `document.addEventListener` (see `getStreamingPreferences` in `stream-links/use-page-data.ts`).

### RYM's "Insert link to artist or work" popup (release-edit page)

The tracklist artist-link picker (`release-submission/use-cases/artist-link-picker.tsx`) drives RYM's own popup instead of a custom search UI. Its internals, confirmed in Safari on 2026-10-01:
- The page-world `openShortcut(element)` opens the popup beside `element` and loads `/go/search2?type=shortcutartist&func=` into the `#shortcutsearchframe` iframe (`openArtistLinkPopup`, `closeShortcutPopup` in `utils/page-functions.ts`). That frame is same-origin, so the content script can reach `frame.contentDocument`.
- The frame holds a GET form with `#searchterm` and hidden `searchtype=a`, `searchdest=a`, `func=`. Filling `#searchterm` and calling `form.submit()` runs the search (`prefillArtistSearch` in `utils/shortcut-popup.ts`).
- Each result row is `<div onclick="window.parent.createShortcut('a', 'NNN');return false;">`. **In the user's Safari these inline handlers never run, even in RYM's own popup with the extension's picker uninvolved.** The suspected cause is RYM's CSP blocking `unsafe-inline`, though AdGuard or the userscript manager, both of which inject into the frame, haven't been ruled out. So the picker reads the id from the clicked row's `onclick` attribute text with a capture-phase listener on the frame's document, re-attached on every frame `load` (`watchArtistResultClicks`). Don't rely on `createShortcut` running or on `patchCreateShortcut`'s `EbrArtistShortcutInsertedEvent` for this popup.
- On the release-edit page, `createShortcut` doesn't close the popup, so the picker closes it itself.

### RYM's simple tracklist rows (release-edit page)

The tracklist artist picker reads and writes RYM's simple tracklist directly (`release-submission/utils/simple-tracklist.ts`). From the saved page and RYM's `cdn.sonemic.net/dist/rym25/js/legacy/basereq.js`, confirmed in Safari on 2026-10-09:
- Rows are `<tr id="track_N">` siblings of the hidden template `#track_base` inside `#tracks_simp`, with inputs `track_track_numberN`, `track_track_titleN` and `track_track_lengthN` after a delete-button cell. `divClone` inserts new rows before `#track_base`, and row ids can have gaps, so key tracks by position (plus occurrence for repeats), not by `N`.
- `goSimple()` (the Simple button) runs `clearAllRows` and rebuilds every row from `#track_advanced`, trimming each field. Anything injected into a row is lost on each advanced/simple round trip, so re-add it from a `MutationObserver` on `#track_base`'s parent (childList only, so the injected content doesn't retrigger it). Compare titles against the trimmed input value.
- When only titles change, write them straight into the title inputs instead of round-tripping, so focus and injected content survive.
- The Reset button sits in a span appended to the length cell and absolutely positioned past its right edge (the cell is made `position: relative`). An extra `td` adds a column, and an inline span wraps under the time.

### RYM's "File under performer" list (release-edit page)

The release-artist picker (`release-submission/use-cases/release-artist-picker.tsx`) edits this list through RYM's own functions. Internals, from the saved `Release Editing - Rate Your Music.html` and confirmed in Safari on 2026-10-06:
- Each artist is an `li.sortable_filed_under_performer` (id `filed_under_performer_N`) inside `#filed_under_performerx`, holding an input whose value is `[ArtistNNN]` and a `.filed_under_artist_preview` with the name. RYM credits the artists in list order, and `addFiledUnder` always appends, so after adding, reorder the `li`s and call `updateFiledUnderOrder('performer')` (`utils/filed-under.ts`).
- Add and remove with the page-world `addFiledUnder('performer', id, name)` and `deleteFiledUnder(N, 'performer')` through `runScript`. Don't use `selectShortcut(..., "filedunder")` for this: its `label` parameter defaults to `''`, so it calls `addFiledUnder('', ...)`. The delete links are `javascript:` hrefs, which CSP blocks when clicked from the content script.
- On an issue, RYM copies the parent's artists into the list, and `updateFiledUnderCoalesce` hides all of `#section_filed_under` while "credited in the same manner as the parent issue" (`#filed_under_same_as_parent_yes`) is selected. Anything that must stay visible in that mode has to sit outside that section.
- Unlike the shortcut popup, clicking a result in this section's own search list (`/go/searchcredits` in `#filed_underperformerlist`) does add the artist in the user's Safari.
- `addFiledUnder`'s duplicate check compares each input's `[ArtistNNN]` value with the bare id, so it never matches: picking an artist who's already listed adds a second copy (confirmed with debug logs in Safari, 2026-10-07). The picker removes later copies (`removeRepeatedFiledUnderEntries`). The user can also remove entries at any time, so the picker watches every list change, not just additions (`watchFiledUnderChanges`).

Apple Music's album page has one `"subtitleLinks"` entry per distinct artist on each track, and it's empty on tracks by the album artists. The album header is the first `subtitleLinks` in the track-lockup script (`getAlbumHeaderArtists`). Never search the whole script for "Various Artists": recommended albums further down the page carry their own `subtitleLinks`, and one of them once marked a non-VA release as Various Artists.

### RYM's credits list (release-edit page)

The guest-credit picker (`release-submission/use-cases/guest-credit-picker.tsx`) edits the credits list through RYM's own functions. From the saved `Release Editing - Rate Your Music.html`, confirmed in Safari on 2026-10-12:
- `addCredit('a', id, name)` appends an `li.sortable_credit` inside `#creditsx`, with inputs `credits_artist_N`, `credits_roles_N` and `credits_tracks_N`, where N is the page's `credits_num`. The picker reads the new line's number from the last `#creditsx` line's id, since `addCredit` doesn't return it.
- `addCredit('a', 'XXX', name)` is RYM's manual "unlinked credit" line, and the artist name is typed into `credits_artist_N`. Whether RYM accepts that plain name on submit is unchecked.
- `deleteCredit(N)` removes a line. Its `javascript:` links are blocked by CSP from the content script, so call it through `runScript`.
- On upstream's async `runScript`, these calls must be awaited before the new line number is read, or the picker reads the old list.

### Page key registry (`src/shared/pages.ts`)

Single source of truth mapping each `PageKey` to: its URL path prefix (`pages`), popup toggle label (`pageLabels`), popup description (`pageHints`), and which named popup group it's listed under (`featureGroups`, from upstream's popup redesign; it replaced the old URL-prefix `pageGroupLabels`). `globalPageKeys` marks keys (`searchBar`, `hideRatings`, `hideReviews`) whose toggle state shouldn't affect the toolbar icon shown by the background script.

### Background script message routing (`src/modules/background/index.ts`)

Single `browser.runtime.onMessage` listener dispatches on a discriminated `message.type` (defined in `src/shared/utils/messaging.ts`): `storageSet`, `settingsGetAll`, `settingsSet`, `jsonSettingGet`, `jsonSettingSet` are tab-less messages (from the popup); everything else is tab-scoped and routed through `getResponse`/`getScriptResponse` to handlers in `download.ts`, `fetch.ts`, `script.ts`. The background script also maintains an in-memory `settingsCache` (hydrated from native settings) and updates the toolbar icon per-tab based on whether the current page's feature is enabled — it reads `settingsCache` directly here rather than calling `getModuleEnabled`, to avoid a message round-trip back to itself. Every tab-less handler's response chain has a `.catch` fallback so it always calls `sendResponse` — without one, a rejected native call (e.g. `settingsSet`/`jsonSettingSet` on any build with no native host, i.e. non-Safari) means the caller's `await` hangs forever instead of failing.

`fetch.ts` exists because some cross-origin requests (auth token exchange, API calls without CORS headers) must run from the background script's context rather than a content script.

### Non-boolean settings and the native mirror (`src/shared/utils/stored-settings.ts`)

`native-settings.ts`'s `settings.getAll`/`settings.setOne` pair is boolean-and-`PageKey`-shaped end to end (down to the Swift handler's `as? Bool` guard), so it only carries feature toggles. Every other preference (chart-shortcut bindings, hide-ratings/reviews/votes visibility, the missing-links display type) goes through one keyed JSON channel instead: `getStoredSetting`/`setStoredSetting`/`subscribeToStoredSetting` in `stored-settings.ts`, the background's `jsonSettingGet`/`jsonSettingSet` messages, and Swift's `json.get`/`json.set`, which store the JSON string in `UserDefaults` under `json.<key>` — outside the `pages.` prefix, since `handleGetAll` only scans `pages.` keys for bools and would drop anything else. Any new non-boolean setting should use `getStoredSetting`/`setStoredSetting` rather than `~/shared/utils/storage` directly, or Safari's "clear history" will wipe it. This includes upstream's: when a sync brings in a setting that writes `storage` directly, move it onto `stored-settings` (and its `browser.storage.onChanged` watcher onto `subscribeToStoredSetting`) as part of the merge, per the user's decision on 2026-11-14. If a settings module's pure helpers are unit-tested, import `stored-settings` with a dynamic `import()` inside the async getter/setter (as `visibility/settings.ts` does), because loading it pulls in `webextension-polyfill`, which throws in vitest. The background script can't use `stored-settings`, since it would be messaging itself. A setting it reads goes through its own `createMirroredSettings` built on `nativeGetJsonSetting`/`nativeSetJsonSetting` and `storage`, as `background/debug-settings.ts` does for the extensive-logging flag (2026-11-28).

The read/write rules live in the pure `mirrored-setting.ts` (tested with in-memory stores): reads prefer the native copy and heal `storage.local` from it; a native miss with a local value copies it to native (that's how pre-mirror settings get migrated); writes hit `storage.local` first (the source of truth, works with no native host on Chrome/Firefox) and then best-effort mirror to native. The background's `.catch` fallbacks for these two messages carry an `error` field, so "no native host" reads as a failure rather than as a missing value.

`subscribeToStoredSetting` gives an already-running content script a live update when the popup changes a setting. It doesn't use `browser.storage.onChanged`, which was found (2026-08-22) to never fire in a content script's context for a popup write on this Safari build (confirmed with temporary logging: the write was correct and a reload picked it up, but the listener never ran). Instead, on every `jsonSettingSet` the background broadcasts a `JsonSettingUpdatedMessage` (`messaging.ts`; one-way, no `id`, outside the request/response union) to every open `*://*.rateyourmusic.com/*` tab via `browser.tabs.sendMessage`, before the native write and regardless of whether it succeeds, so it works on Chrome/Firefox too. Use this, not `storage.onChanged`, for any setting that needs live cross-context sync.

`chart-shortcuts/binding.ts` keys combos off `event.code`, not `event.key`, specifically because `event.key` is shift-dependent (shift+1 reports `"!"` on a US layout) — this is the same reasoning to reuse for any other keyboard-shortcut-recording UI added to this codebase. Tradeoff: `event.code` is physical-position-based, so on a non-QWERTY layout the recorded/displayed key won't match the physical keycap label — the same tradeoff VS Code and browsers make for the same reason.

`binding.ts`'s `isMacPlatform` (real `navigator.platform` detection) exists as a module-level export, but `formatCombo` takes platform as an explicit `mac: boolean = isMacPlatform` parameter rather than reading the module constant directly inside the function. This is deliberate, not stylistic: baking platform detection into a value computed once at module load makes the function's output depend on whatever machine happens to run it, and Node's own `navigator.platform` reports the real host OS (confirmed 2026-08-22: Node 22 on this Mac dev machine reports `"MacIntel"`), so vitest tests for the non-Mac label set started failing purely because the test suite happened to run on a Mac — not because the code was wrong. Any future platform-conditional formatting function in this codebase should take the platform as an explicit parameter with a real-detection default, the same way, so tests can pin it independent of the host machine.

Rendering Mac's native modifier glyphs (`⌃⌥⇧⌘`) needs more than the right Unicode code points: `src/modules/popup/styles.ts`'s shortcut `chip` style originally used a monospace font (`ui-monospace, SFMono-Regular, monospace`), which doesn't carry San Francisco's custom glyph art for those code points and fell back to a flat "^"-style caret, visibly different from Safari's own menu rendering (which uses the system UI font). Switched to the same `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` stack already used by the popup's `root` style, which fixed the glyph shapes. Even after that fix, removing the space between glyphs (to match native macOS's tight packing, e.g. `⇧⌘N`) looked "more squished" than genuine native menus per the user's own visual comparison — so some rendering-metrics gap beyond just font-family remains between this extension's rendering context and native macOS menu rendering, not fully diagnosed. Shipped with a space between glyphs (`⌘ ⇧ O`) as the accepted compromise; revisit only if pixel-exact native fidelity is specifically wanted (see `docs/todo.md`).

### Popup sizing (`src/modules/popup/`)

Extension popups (Safari confirmed, likely Chrome/Firefox too) don't expose a normal CSS viewport: the browser first measures the page's natural, unconstrained content size, then separately clamps the *visible* popover to its own max height without giving that clamped region real scroll chrome. That means `height: 100%` on `html`/`body` has no definite containing block to resolve against and silently falls back to content size — it does nothing. The working pattern (see `app.tsx`'s `styles.root`) is a hardcoded pixel `maxHeight` (600, the standard extension-popup max) plus `overflow: hidden` on the root flex column, with the scrollable region (`styles.list`) as a flex child using `flex: 1; minHeight: 0; overflowY: "auto"`. Every direct child of that scrollable flex column also needs `flexShrink: 0` (see `styles.card`) — otherwise flexbox's default `flex-shrink: 1` compresses them to fit the clamped space instead of overflowing, which looks like rows overlapping/being crushed rather than a missing scrollbar, and is easy to misdiagnose as a scroll-input problem. Diagnose this class of bug by comparing `element.scrollHeight` to `element.clientHeight` in the popup's Web Inspector console: equal values mean content is being compressed (a flex-shrink problem), not clipped-with-no-scroll (which would show `scrollHeight > clientHeight`).

Known tradeoff: the 600px cap is hardcoded, not measured per-display. It was chosen because it matched the actual clamp observed when debugging on an external monitor, but on smaller/larger displays the browser's real cap may differ — worth revisiting if a future display shows either wasted empty space (real cap > 600) or a cap already reached below 600.

### Streaming service integrations (`src/shared/services/`)

Each service (`spotify/`, `bandcamp/`, `discogs/`, etc.) implements a subset of the `Service` interface (`types.ts`): always `{ id, name, icon, regex }`, plus optionally `Searchable` (artist/title → URL), `Resolvable` (URL → full `ResolveData` metadata), `Embeddable` (URL → embed HTML). `services/index.ts` aggregates all services into `SERVICES` and derives `SEARCHABLES`/`RESOLVABLES`/`EMBEDDABLES` via type-guard filters — features query these arrays rather than importing individual services, so adding a new service only requires implementing it and adding it to the `SERVICES` array. Keyed API quotas are shared by every user: a key in `.env` is built into the App Store copy (confirmed 2026-11-29 by finding the `.env` YouTube key in the installed v2.3 bundle), and Google Cloud counts quota per project, "shared across all applications and IP addresses". YouTube's Data API gives `search.list` its own 100 calls a day (midnight Pacific reset, invalid requests counted, 403 `quotaExceeded` when spent, which users only see as a failed icon). So on 2026-11-29 YouTube autofind moved off the Data API (which the fork had switched to in `1239ea1`, 2026-05-10, reason unrecorded) back to upstream's keyless `youtube.com/results` scrape; the key now only resolves YouTube links. Upstream's direct fetch fails in Safari: YouTube answers any request carrying `Sec-Fetch-Site: cross-site` with a "No results found" page (`backgroundPromoRenderer`), isolated with curl by adding headers one at a time, and Safari sends that header on every extension fetch, which scripts can't change. So on Safari only (`youtube/results-page.ts`, same `safari-web-extension://` check as Spotify's routing), the background loads a hidden `https://www.youtube.com/robots.txt` frame (it allows framing; `/results` sends `X-Frame-Options: SAMEORIGIN`) with the request id and query in its hash, and the `youtube-search` content script inside it fetches `/results` same-origin and posts the HTML back to the extension origin (`background/youtube-results-page.ts`, `youtube-search/`). Matching replies by id and origin, not `event.source`: a handshake that compared `event.source` with `frame.contentWindow` never completed in Safari. The frame fetch must use `credentials: "include"`: with cookies omitted, YouTube answered after two to five searches with a same-URL 302 loop ("too many HTTP redirects", fetch "Load failed") that a relaunch only briefly reset; with cookies, all 25 saved cases found videos. The user checked that those searches didn't land in their own YouTube history (2026-11-29). The frame needs youtube.com allowed for the extension in Safari's website settings; the user's had it revoked, which gave "frame did not respond". Prefer a keyless search when one works in Safari. Service icons are co-located per-service (`services/spotify/icon.tsx`, `icon-found.tsx`, `icon-notfound.tsx`); only generic UI icons live in `shared/icons/`.

### Vote history data (`src/modules/vote-history/data/`)

`genres.ts` and `descriptors.ts` are generated files, refreshed via `npm run refresh-genres` / `refresh-descriptors` / `refresh-all`, which run `scripts/vote_history_refresh.py` against manually-downloaded `.htm` pages from RYM's admin queue (see README for the exact URLs) — not something to hand-edit.
