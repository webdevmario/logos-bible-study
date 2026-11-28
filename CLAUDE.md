# Logos Bible Study

React 19 + Vite Bible reader: chapters, notes, bookmarks, reading plans, topics, Greek word
studies, keyword search. No backend; everything personal lives in localStorage. Public repo
(`webdevmario/logos-bible-study`): no secrets or personal details in commits.

## Run and deploy

- Dev: `npm run dev` (port 5173). Checks: `npm run lint`, `npm run test:run`, `npm run build` (same as CI).
- Hosted on the Mac mini (`shady-mac-mini`): https://shady-mac-mini.taila545c3.ts.net:8451 (tailnet only).
  - `npm run deploy` builds and rsyncs `dist/` to `~/Sites/logos-bible-study/`. Hard-reload after; the
    bundle name (`assets/index-<hash>.js`) changes on every build, so check it to confirm the new build is live.
  - LaunchAgent `com.webdevmario.logos-bible-study` (copy in `deploy/`, installed in
    `~/Library/LaunchAgents/`) runs `python3 -m http.server 5570 --bind 127.0.0.1` on
    `~/Sites/logos-bible-study`. Same pattern as Recall (:8449) and Word Quest.
  - `tailscale serve --bg --https=8451 http://127.0.0.1:5570` adds HTTPS on the tailnet.
  - Logs: `~/Library/Logs/logos-bible-study.log`.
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

## Gotchas

- bible-api.com rate-limits hard (about 15 requests per 30 s) and goes down at times (it was refusing
  all connections on 2026-11-28). Never fire many chapter requests in parallel; `prefetchChapters`
  is sequential with a 2.1 s pause and has no caller now.
- The README still describes a PWA / workbox service worker. There is none (no plugin in
  `package.json` or `vite.config.js`); the only cache is an in-memory `Map` for the session.
- ESLint reports ~27 `no-unused-vars` warnings for components used only in JSX (the config has no
  React plugin). They are false positives; CI only fails on errors.
- OEB-US is incomplete (no Genesis, for example); those chapters show "Could not load chapter".
- AI Study (`src/pages/AIStudyPage.jsx`) is switched off with `AI_STUDY_ENABLED = false`. The
  original code called api.anthropic.com from the browser with no key, so it could never work. An
  API key must never go in client code, `.env` files baked into the build, or this public repo.

## Open work

Priority order. Last updated 2026-11-28.

1. **Waiting on Mario: merge PRs.** App fixes + hosting: webdevmario/logos-bible-study#1 (branch `revive-logos`).
   Tile: webdevmario/springboard#9. Live already runs the `revive-logos` build (bundle
   `index-9U40Xh1n.js`); after merging, `git switch main && git pull && npm run deploy`.
2. **Waiting on Mario: AI Study.** Pick one: (a) leave it hidden/off, or (b) add a small local server
   on the Mac mini that holds the Anthropic key (Keychain or a non-committed env file) and proxies
   `/api/ai-study` for the page, served on the same origin. (b) also needs a current model id.
3. **Proposed improvements** (not built; pick any):
   - Remember the last book, chapter and translation across reloads (now every visit starts at
     "Select a book").
   - Phone navigation: the 10 top-nav icons scroll sideways in a 150 px strip, so half are hidden.
     A bottom tab bar with 4-5 main views plus "More" would fit better. On a narrow desktop pane the
     last item ("Resources") is cut off too.
   - Real offline support (vite-plugin-pwa with a CacheFirst rule for both text APIs), which the
     README already promises. That would also let "Preload chapters" come back safely.
   - Bookmarks view lists references only; make them open the verse and show its text.
   - Cross-reference chips don't navigate anywhere yet.
   - Fix the README (PWA claim, search source, AI Study state) and add `eslint-plugin-react` so lint
     warnings mean something.
   - Delete the root `index.jsx` (70 KB, an older single-file version; nothing imports it).
