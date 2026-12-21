import { searchApple } from './apple';
import { searchOpenLibrary } from './openLibrary';
import type { SearchResult } from './types';

/**
 * One search for "Add a book": Apple books and audiobooks together, interleaved
 * so both formats of the best match sit near the top. Open Library only when Apple finds nothing.
 */
export async function searchBooks(query: string, signal: AbortSignal): Promise<{ results: SearchResult[]; source: 'apple' | 'openLibrary' }> {
  let apple: SearchResult[] = [];
  try {
    const [books, audio] = await Promise.all([searchApple(query, 'book', signal), searchApple(query, 'audiobook', signal)]);
    apple = interleave(books.results, audio.results);
  } catch (err) {
    if (signal.aborted) throw err;
  }
  if (apple.length) return { results: apple, source: 'apple' };
  const ol = await searchOpenLibrary(query, signal);
  return { results: ol.results, source: 'openLibrary' };
}

function interleave<T>(a: T[], b: T[]): T[] {
  const out: T[] = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i]) out.push(a[i]);
    if (b[i]) out.push(b[i]);
  }
  return out;
}
