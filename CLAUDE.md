# Logos Bible Study

React 19 + Vite Bible reader: chapters, notes, bookmarks, reading plans, topics, Greek word
studies, keyword search. No backend; everything personal lives in localStorage. Public repo
(`webdevmario/logos-bible-study`): no secrets or personal details in commits.

## Run and deploy

- Dev: `npm run dev` (port 5173). Checks: `npm run lint`, `npm run test:run`, `npm run build` (same as CI).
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

## How it works

- Text: `src/api/bibleApi.js`. Chapters come from bible-api.com (WEB, KJV, BBE, OEB-US). If that
  fails, WEB and KJV fall back to bolls.life (book number = position in `ALL_BOOKS` + 1; KJV text
  has Strong's `<S>` tags that `cleanText` strips). Keyword search uses bolls.life `/v2/find`
  because bible-api.com has no search; BBE and OEB searches run against the WEB.
- State: `src/context/AppContext.jsx`. Notes, bookmarks, history and custom resources use
  `useLocalStorage` (`logos_*` keys); plan progress is `logos_plan_<id>` in `src/constants/readingPlans.js`.
  Data is per browser and per origin: the tailnet site, localhost dev and each phone are separate.
- Navigation is a view switch in context (`activeView`), not URL routes, so a static server is enough.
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
- The README still describes a PWA / workbox service worker. There is none (no plugin in
  `package.json` or `vite.config.js`); the only cache is an in-memory `Map` for the session.
- ESLint reports ~27 `no-unused-vars` warnings for components used only in JSX (the config has no
  React plugin). They are false positives; CI only fails on errors.
- OEB-US is incomplete (no Genesis, for example); those chapters show "Could not load chapter".
- AI Study (`src/pages/AIStudyPage.jsx`) is switched off with `AI_STUDY_ENABLED = false`. The
  original code called api.anthropic.com from the browser with no key, so it could never work. An
  API key must never go in client code, `.env` files baked into the build, or this public repo.

## Open work

Priority order. Last updated 2026-12-23.

1. **AI Study stays off** (Mario decided 2026-11-28). Don't build the key-holding local server unless
   he asks again; if he does, it must keep the key out of the client, the build and this repo.
2. **Proposed improvements** (not built; pick any):
   - Remember the last book, chapter and translation across reloads (now every visit starts at
     "Select a book").
   - Phone navigation: the 10 top-nav icons scroll sideways in a 150 px strip, so half are hidden.
     A bottom tab bar with 4-5 main views plus "More" would fit better. On a narrow desktop pane the
     last item ("Resources") is cut off too.
   - Real offline support (vite-plugin-pwa with a CacheFirst rule for both text APIs), which the
     README already promises. That would also let "Preload chapters" come back safely.
   - Bookmarks view lists references only; make them open the verse and show its text.
   - Cross-reference chips don't navigate anywhere yet.
   - "Phrases you already know" topic section: famous lines ("nothing new under the sun") and where they
     come from, in KJV wording (suggested 2026-12-23).
   - "New Testament in 90 days" only has 87 days of readings, so it can never reach 100%.
   - Fix the README (PWA claim, search source, AI Study state) and add `eslint-plugin-react` so lint
     warnings mean something.
   - Delete the root `index.jsx` (70 KB, an older single-file version; nothing imports it).
