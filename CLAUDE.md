# Logos Bible Study

React 19 + Vite Bible reader: chapters, notes, bookmarks, reading plans, topics, Greek word
studies, keyword search. No backend; everything personal lives in localStorage. Public repo
(`webdevmario/logos-bible-study`): no secrets or personal details in commits.

## Run and deploy

- Dev: `npm run dev` (port 5173). Checks: `npm run validate`, then `npm run build` (same as CI).
- Hosted on the Mac mini (`shady-mac-mini`): https://shady-mac-mini.taila545c3.ts.net:8451 (tailnet only).
  - Deploys and the LaunchAgent use devkit (`~/Documents/development/projects/devkit`, private; its tools
    are on PATH in `~/.local/bin`). Moved onto it 2026-12-07.
  - `npm run deploy` builds and runs `deploy-static logos-bible-study`, which copies `dist/` to `~/Sites/logos-bible-study/`
    and prints the bundle name. Hard-reload after; compare that bundle name (`assets/index-<hash>.js`)
    with `curl -s http://127.0.0.1:5570/`.
  - LaunchAgent `com.webdevmario.logos-bible-study` (template in `scripts/launchd/`) runs devkit's `serve-spa` on
    127.0.0.1:5570 for `~/Sites/logos-bible-study`. Install or reinstall after changing the template:
    `install-agent com.webdevmario.logos-bible-study`.
  - `tailscale serve --bg --https=8451 http://127.0.0.1:5570` adds HTTPS on the tailnet.
  - Logs: `~/Library/Logs/logos-bible-study/serve.log`.
- Springboard tile: Reading category in `~/Documents/development/projects/springboard/public/apps.json`.

## Code standards

Rules: `~/Documents/claude/projects/code-standards/core.md`. `npm run format` writes the shared Prettier formatting (110
characters). `npm run validate` runs lint (Oxlint, shared rules; ESLint is gone), formatting and tests before every commit, and
GitHub runs it plus the build on every PR. The app is plain JavaScript, so there's no type check.

- Failures say so: `SaveNotice` when the browser refuses to save, `ErrorScreen` instead of a blank page.
- `useLocalStorage` picks up what other tabs save, so two open tabs don't undo each other. The translation and text size stay
  per tab (`followTabs: false`).

## Design and usability rules

Design: `~/Documents/claude/projects/design-md/core.md` + the Logos editorial style in `src/styles/editorial.css`.

- The chapter is the first screen. Keep the pine masthead, paper margins, Source Serif 4 text and
  original valley engraving. DM Sans is for controls. Keep both typefaces local and test both themes.
- Keep the book index separate from the reading scroll area. At 960px and below, use the Books
  dialog and labeled bottom tabs. Check long names at 320px and on both sides of 960px.
- Keep verse numbers in the margin. Save, note and cross-reference actions share a native dialog.
  Keep the whole verse keyboard accessible and put markers inline so they never overlap the next line.
- Preserve the existing bookmark strings and plan IDs. New bookmarks store a separate text snapshot
  in `logos_previews`. A bookmark without a preview still opens the exact verse.
- The New Testament plan keeps its old storage ID and the original 87 three-chapter assignments.
  Count actual readings for progress.

## How it works

- Text: `src/api/bibleApi.js`. Genesis 1 (WEB) is bundled in `src/constants/genesis1.json`. Other chapters come from bible-api.com (WEB, KJV, BBE, OEB-US). If that
  fails, WEB and KJV fall back to bolls.life (book number = position in `ALL_BOOKS` + 1; KJV text
  has Strong's `<S>` tags that `cleanText` strips). Keyword search uses bolls.life `/v2/find`
  because bible-api.com has no search; BBE and OEB searches run against the WEB.
- State: `src/context/AppContext.jsx`. Notes, bookmarks, history and custom resources use
  `useLocalStorage` (`logos_*` keys; reads and writes go through `src/storage.js`); plan progress is `logos_plan_<id>` in `src/constants/readingPlans.js`.
  Data is per browser and per origin: the tailnet site, localhost dev and each phone are separate.
- React Router stores views and reading positions in browser history state at the same URL.
  A fresh visit starts with the latest successful chapter from `logos_history` or Genesis 1.
  Translation and type size are stored separately. Search results live in memory.
- Reading plans, topics, cross-references and Greek studies are static data in `src/constants/`.
  - The "Bible highlights" plan is in `highlightsPlan.js`; its days have a `note` (intro) that other plans don't.
  - `genres.js` is the "Books by type of writing" guide on the Plans page. The wording is our own. Don't
    paste in Bible Gateway's genre chart: it's copyrighted and this repo is public.
- Reading from a plan goes through `navigateInPlan`, which keeps the day's passages in `returnTo.reading` so
  the reader can offer the next chapter. `openPlan` remembers which plan and day to go back to.

## Gotchas

- bible-api.com rate-limits hard (about 15 requests per 30 s) and goes down at times (it was refusing
  all connections on 2026-11-28). Never fire many chapter requests in parallel; `prefetchChapters`
  is sequential with a 2.1 s pause and has no caller now.
- bible-api.com reads "Philemon 1" as verse 1, because the book has one chapter. `fetchChapter` sends
  `single_chapter_book_matching=indifferent` to get the whole chapter; keep it.
- There is no service worker. The API cache is an in-memory `Map` for the session.
- OEB-US is incomplete (no Genesis, for example); those chapters show "Could not load chapter".
- AI Study (`src/pages/AIStudyPage.jsx`) is switched off with `AI_STUDY_ENABLED = false`. The
  original code called api.anthropic.com from the browser with no key, so it could never work. An
  API key must never go in client code, `.env` files baked into the build, or this public repo.

## Open work

Priority order. Last updated 2026-12-24.

1. **AI Study stays off** (Mario decided 2026-11-28). Don't build the key-holding local server unless
   he asks again; if he does, it must keep the key out of the client, the build and this repo.
2. **Proposed improvements** (not built; pick any):
   - Offline support for additional chapters. Keep API rate limits in mind.
   - "Phrases you already know" topic section: famous lines ("nothing new under the sun") and where they
     come from, in KJV wording (suggested 2026-12-23).
3. **Code standards** (2026-12-24): shared settings, failure messages and tab syncing (branch `claude/standards`).
   Dependencies are up to date (2026-12-24).
