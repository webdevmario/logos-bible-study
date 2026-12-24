# Logos Bible Study

A clean, readable web-based Bible study application built with React + Vite. Designed for personal deep study with tools for annotation, Greek word analysis, cross-references, reading plans, topical search, and translation comparison.

## Quick start

```bash
npm install
npm run dev        # → http://localhost:5173
```

## Scripts

| Command | What it does |
|---------|-------------|
| `npm run dev` | Start local dev server with HMR |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |
| `npm run lint:fix` | Auto-fix lint issues |
| `npm run format` | Format everything with Prettier |
| `npm run format:check` | Check formatting without writing |
| `npm test` | Run the tests once |
| `npm run test:watch` | Run the tests as files change |
| `npm run validate` | Lint, formatting and tests (GitHub runs it too) |

## Project structure

```
src/
├── main.jsx                     Entry point (React + Router + Context)
├── App.jsx                      App shell, top nav, view routing
├── api/
│   └── bibleApi.js              Fetch layer with memory cache, abort support, prefetch
├── components/
│   ├── Icon.jsx                 SVG icon system (25+ icons)
│   ├── LoadingSpinner.jsx
│   ├── NoteModal.jsx            Modal for adding/editing verse notes
│   ├── Sidebar.jsx              Book navigation (OT/NT)
│   └── VerseDisplay.jsx         Verse rendering with bookmark, notes, cross-refs
├── constants/
│   ├── books.js                 66 books with author, date, genre metadata
│   ├── crossReferences.js       50+ curated cross-reference mappings + lookup utility
│   ├── greekStudies.js          8 word families with Strong's numbers
│   ├── readingPlans.js          8 structured plans with progress persistence
│   ├── resources.js             Study tools + YouTube channels
│   ├── topics.js                Topical verse collections by emotion/situation
│   └── translations.js          Available Bible translations
├── context/
│   └── AppContext.jsx           Centralized app state (navigation, notes, bookmarks)
├── hooks/
│   ├── useBookmarks.js
│   ├── useCustomResources.js    User-added study links
│   ├── useLocalStorage.js       Generic localStorage-backed state
│   ├── useNotes.js
│   └── useReadingHistory.js
├── pages/
│   ├── AIStudyPage.jsx          Disabled study prototype
│   ├── BookmarksPage.jsx
│   ├── GreekStudyPage.jsx       Original language word studies
│   ├── NotesPage.jsx
│   ├── ReadingPlansPage.jsx     8 plans with daily tracking and a genre guide
│   ├── ReaderPage.jsx           Chapter reader with verse actions
│   ├── ResourcesPage.jsx       Study tools, YouTube, custom resources
│   ├── SearchPage.jsx           Full-text Bible search
│   ├── TopicsPage.jsx           "What does the Bible say about..." with navigate-to-verse
│   └── TranslationsPage.jsx
├── styles/
│   ├── editorial.css            Type, color and spacing tokens for both themes
│   ├── study.css                Study tools and reading plans
│   └── global.css               Reader layout and controls
└── __tests__/
    ├── hooks.test.js            10 tests (localStorage, bookmarks, notes)
    └── crossReferences.test.js  5 tests (lookup, ranges, edge cases)
```

## Features

### Core reading
- Illustrated reader with local Source Serif 4 and DM Sans fonts, four text sizes and focus mode
- Searchable book index and chapter picker. The reader remembers the last chapter and translation.
- Book metadata panel (author, date, genre, testament)
- Automatic dark mode based on system preference

### Study tools
- Select any verse to save it, write a note or follow a related passage where available.
- Search for keywords or jump straight to a reference like `Psalm 23:4` with Cmd/Ctrl + K.
- **Greek word studies** — 8 word families (love, faith, sin, grace, peace, spirit, truth, salvation) with Strong's numbers, transliterations, and usage notes
- **Topical search** — curated verses organized by emotions and life situations with "read in context" navigation and return-to-topic flow
- **Full-text search** with keyword highlighting
- **Translation comparison** — WEB, KJV, BBE, OEB with translation philosophy notes

### Reading plans
- 8 plans: Bible highlights (30 days), Gospel of John (21), Psalms (30), Proverbs (31), Romans (16), Genesis (50), Life of Jesus (28), New Testament (87)
- Day-by-day progress tracking persisted in localStorage
- Read through each day’s chapters and return to that day in the plan.

### Personal tools
- Verse bookmarking with dedicated bookmarks view
- Note-taking on any verse with edit/delete
- Reading history (last 50 chapters)
- Custom resource links (add your own study sites, YouTube channels, etc.)

### Loading and storage

[Genesis 1 in the World English Bible](https://bible-api.com/Genesis%201?translation=web) is bundled with the app. Other chapters need a connection on first use in each session. A memory cache avoids repeat downloads. There is no service worker.

Notes, bookmarks, history, preferences, personal resources and reading progress stay in local storage for this browser and origin. New bookmarks include a snapshot in the translation used when saving. Old bookmarks still open the passage.

## Tooling

| Tool | Purpose |
|------|---------|
| Vite 7 | Dev server, build, HMR |
| Oxlint | Linting with the shared rules |
| Prettier | Code formatting |
| Vitest + Testing Library | Unit tests in jsdom |
| GitHub Actions | CI pipeline (lint → test → build) |

## API

[bible-api.com](https://bible-api.com) provides chapters and topic previews. [bolls.life](https://bolls.life) provides keyword search and fallback chapters for WEB and KJV. Keyword searches in BBE and OEB use WEB. AI Study is disabled.

### Upgrade paths for Bible data
- Self-host [bible-api source](https://github.com/seven1m/bible_api)
- [HelloAO Free Use Bible API](https://bible.helloao.org/) — 1000+ translations, no limits
- [API.Bible](https://scripture.api.bible/) — 2500+ translations, free key
- [ESV API](https://api.esv.org/) — ESV text, non-commercial

## Roadmap

- [ ] URL-based routing with react-router (deep-linkable views)
- [ ] Hebrew word studies (Old Testament original language)
- [ ] Commentary integration (Matthew Henry — public domain)
- [ ] Verse-by-verse translation comparison side-by-side
- [ ] Expand cross-reference database (Treasury of Scripture Knowledge has 300k+ entries)
- [ ] Timeline view — chronological placement of books and events
- [ ] Multi-user support with cloud sync
- [ ] Interlinear text display (Greek/Hebrew inline with English)
- [ ] Audio Bible integration
- [ ] Export notes to Markdown / PDF

## License

MIT — application code is open source. Bible text copyright varies by translation (all translations via the API are public domain).
