import { lastName, normalize } from './text';
import type { SearchResult } from './types';

const NOT_THE_BOOK = /\b(summary|study guide|analysis|workbook|box(ed)? set|collection|companion|coloring|colouring|sparknotes|cliffsnotes|quiz|trivia|graphic novel|lessons)\b/i;

export interface Match {
  best: SearchResult | null;
  /** The first result, shown when nothing matched. */
  closest: SearchResult | null;
}

/** Picks the result that is the wanted book, not a summary or a box set. */
export function pickBest(results: SearchResult[], title: string, author: string): Match {
  const want = normalize(title);
  const surname = lastName(author);
  let best: SearchResult | null = null;
  let bestScore = 0;
  for (const r of results) {
    if (NOT_THE_BOOK.test(r.title)) continue;
    if (surname && !normalize(r.author).includes(surname)) continue;
    const got = normalize(r.title.replace(/\([^)]*\)/g, ''));
    let score = 0;
    if (got === want) score = 3;
    else if (got.startsWith(want + ' ') || got.startsWith(want)) score = 2;
    else if (got.includes(want)) score = 1;
    if (score > bestScore) {
      best = r;
      bestScore = score;
    }
  }
  return { best, closest: results[0] ?? null };
}
