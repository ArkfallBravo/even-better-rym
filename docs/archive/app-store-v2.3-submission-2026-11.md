# App Store v2.3 submission (2026-11-26)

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
  the tag; promote the notes to the top-level `whats-new.txt` and the
  rewritten description (`v2.3/app-store-description.txt`, grouped like
  the popup's `featureGroups` because the old one listed 15 of 40
  features; 3,059 bytes against the 4,000-character limit) to the
  top-level `app-store-description.txt`; record the
  submission in `CLAUDE.md`'s "Shipped versions".

Submitted by the user on 2026-11-26, archived at 18:08 (`EvenBetterRYM
(macOS) 11-26-26, 18.08.xcarchive`, version 2.3, build 16) from `dist/`
built at 18:07 with `background-CtV3pf6H.js`, the same file as in the
`.xcarchive`. Tagged `app-store-v2.3-submission` on `9d507c7` (pushed);
`main` had only doc changes after `c8b0d9a`. The notes and description were
promoted to the top-level `whats-new.txt` and `app-store-description.txt`.
After the archive, `pluginkit` again listed the archive's temporary copy
(already deleted by Xcode); it was unregistered and the App Store copy
re-registered, leaving that as the only registered copy. The user asked
whether to call it 2.2.1 instead; kept 2.3, since it adds features (a
patch number would read as fixes only).
