import { ALL_BOOKS } from "./books";

export function parsePassage(reference) {
  const parts = reference.match(/^(.+?)\s+(\d+)(?::(\d+)(?:[-–]\d+)?)?$/);
  if (!parts) return null;
  const name = parts[1].replace(/^Psalm$/i, "Psalms");
  const book = ALL_BOOKS.find((item) => item.name.toLowerCase() === name.toLowerCase());
  const chapter = Number(parts[2]);
  if (!book || chapter < 1 || chapter > book.chapters) return null;
  return { book, chapter, verse: Number(parts[3]) || null };
}
