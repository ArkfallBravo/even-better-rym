# Upstream sync through #237 (2026-11-26)

- Upstream sync through #237 (`upstream/main` `5608a94`, 2026-11-26), on
  branch `sync-upstream-3.4` from `main` `0617efc`. Tested in Safari by the
  user on 2026-11-26 and merged into `main`.
  Brings in 9 upstream changes: Discogs search and carousel fixes,
  Wikipedia non-English patches, discography filters, a top-releases
  button on artist pages, the reference-links redesign, non-Latin search
  fallback, a follow status on the followers list, multiple-slash
  tokenizing, timeline scaling, and suggested-credit ordering. Resolutions:
  - `tokenize.ts` `splitPhrases`: upstream's index loop (its slash-run fix
    has to advance the index) with the fork's emoticon skip inside it. A
    slash run gets a trailing space only when something follows (the
    fork's `a/` fix). Both sides' tests kept.
  - `page-settings.test.ts`: upstream's popup-groups test ported to the
    fork's `toggles` mock (native settings, not `storage`).
  - `background/index.ts`, `messaging.ts`, `read-results.ts`,
    `use-page-data.ts`: imports only. The fork keeps its own native-settings
    imports, drops upstream's keybindings message, and drops the now-unused
    `normalizeSearchText` in `read-results.ts`.
  - `discography-filters/settings.ts` moved from `storage` and
    `storage.onChanged` onto `stored-settings` and
    `subscribeToStoredSetting`, per the 2026-11-14 rule; same keys and
    signatures, so `app.ts` is unchanged.
  - Deleted 13 iCloud ` 2.` copies of new files (all byte-identical).
  Checks: Biome, `tsc`, 2094 tests pass. ESLint reports two errors that
  are also on `main` (`hide-ratings/app.test.ts:57`,
  `timeline/graph.ts:389`), in files the merge didn't touch.
  The branch was archived under `refs/archive/sync-upstream-3.4` (never
  pushed).
  Found while testing: the `[AlbumNNN]` box was missing because the user's
  "Click on track or album name to google it" userscript replaced
  `.album_title`'s `innerHTML`. Fixed in the user's `Userscripts` repo
  (`befbf8a`), not here.

