import genesis from "../constants/genesis1.json";
import { ALL_BOOKS } from "../constants/books";

const BASE_URL = "https://bible-api.com";

/**
 * Fallback source. bible-api.com rate-limits (about 15 requests per 30 s) and
 * has outages; bolls.life serves the same public-domain WEB and KJV texts and
 * has a real keyword search, which bible-api.com does not.
 */
const BOLLS_URL = "https://bolls.life";
const BOLLS_TRANSLATIONS = { web: "WEB", kjv: "KJV" };

/**
 * In-memory cache to avoid redundant network requests within the same session.
 */
const memoryCache = new Map();

/**
 * Fetch JSON with in-memory caching and abort support.
 */
async function cachedFetch(url, { signal } = {}) {
  if (memoryCache.has(url)) {
    return memoryCache.get(url);
  }
  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`API request failed: ${res.status} ${res.statusText}`);
  }
  const data = await res.json();
  memoryCache.set(url, data);
  return data;
}

/** bolls.life text can carry Strong's numbers (<S>123</S>) and other markup. */
function cleanText(text) {
  return String(text || "")
    .replace(/<S>\d+<\/S>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function bookNumber(bookName) {
  const i = ALL_BOOKS.findIndex((b) => b.name === bookName);
  return i === -1 ? null : i + 1;
}

async function fetchChapterFromBolls(bookName, chapter, translation, options) {
  const code = BOLLS_TRANSLATIONS[translation];
  const num = bookNumber(bookName);
  if (!code || !num) return null;
  const rows = await cachedFetch(`${BOLLS_URL}/get-text/${code}/${num}/${chapter}/`, options);
  if (!Array.isArray(rows) || rows.length === 0) return null;
  return {
    reference: `${bookName} ${chapter}`,
    verses: rows.map((r) => ({
      book_name: bookName,
      chapter,
      verse: r.verse,
      text: cleanText(r.text),
    })),
    translation_id: translation,
  };
}

/**
 * Fetch a single chapter of a book. Tries bible-api.com first, then bolls.life
 * (WEB and KJV only) if that fails.
 * @param {string} bookName - e.g. "Genesis"
 * @param {number} chapter - chapter number
 * @param {string} translation - translation id, e.g. "web"
 * @param {object} options - { signal: AbortSignal }
 */
export async function fetchChapter(bookName, chapter, translation = "web", options = {}) {
  const ref = `${bookName} ${chapter}`;
  // The opening page is bundled so first visits need no API request.
  if (bookName === "Genesis" && chapter === 1 && translation === "web") {
    return {
      reference: ref,
      translation_id: translation,
      verses: genesis.map((text, i) => ({ book_name: bookName, chapter, verse: i + 1, text })),
    };
  }
  // Without this option, "Philemon 1" means verse 1, not the whole one-chapter book.
  const url = `${BASE_URL}/${encodeURIComponent(ref)}?translation=${translation}&single_chapter_book_matching=indifferent`;
  try {
    return await cachedFetch(url, options);
  } catch (e) {
    if (e.name === "AbortError") throw e;
    const fallback = await fetchChapterFromBolls(bookName, chapter, translation, options).catch(
      (err) => {
        if (err.name === "AbortError") throw err;
        return null;
      },
    );
    if (fallback) return fallback;
    throw e;
  }
}

/**
 * Fetch a specific verse or verse range.
 * @param {string} reference - e.g. "John 3:16" or "Romans 8:28-30"
 * @param {string} translation
 * @param {object} options
 */
export async function fetchVerse(reference, translation = "web", options = {}) {
  const url = `${BASE_URL}/${encodeURIComponent(reference)}?translation=${translation}`;
  return cachedFetch(url, options);
}

/**
 * Keyword search via bolls.life (bible-api.com has no search endpoint).
 * Translations bolls.life lacks are searched in the WEB.
 * Returns { verses: [{ book_name, chapter, verse, text }], total, searchedIn }.
 * @param {string} query
 * @param {string} translation
 * @param {object} options
 */
export async function searchBible(query, translation = "web", options = {}) {
  const code = BOLLS_TRANSLATIONS[translation] || "WEB";
  const params = new URLSearchParams({
    search: query,
    match_case: "false",
    match_whole: "true",
    limit: "100",
    page: "1",
  });
  const res = await fetch(`${BOLLS_URL}/v2/find/${code}?${params}`, { signal: options.signal });
  if (!res.ok) {
    throw new Error(`Search failed: ${res.status}`);
  }
  const data = await res.json();
  const verses = (data.results || [])
    .map((r) => {
      const book = ALL_BOOKS[r.book - 1];
      if (!book) return null;
      return { book_name: book.name, chapter: r.chapter, verse: r.verse, text: cleanText(r.text) };
    })
    .filter(Boolean);
  return { verses, total: data.total ?? verses.length, searchedIn: code };
}

/**
 * Prefetch chapters into the in-memory cache, one at a time with a pause
 * between requests so bible-api.com's rate limit isn't tripped.
 * @param {Array<{book: string, chapter: number}>} passages
 * @param {string} translation
 */
export async function prefetchChapters(passages, translation = "web", { delayMs = 2100 } = {}) {
  let cached = 0;
  for (const { book, chapter } of passages) {
    try {
      await fetchChapter(book, chapter, translation);
      cached += 1;
    } catch {
      // keep going; a failed chapter loads normally when opened
    }
    if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
  }
  return { total: passages.length, cached };
}

/**
 * Clear the in-memory cache.
 */
export function clearMemoryCache() {
  memoryCache.clear();
}
