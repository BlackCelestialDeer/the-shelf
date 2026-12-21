import { searchApple, type AppleStore } from '../search/apple';
import { pickBest, type Match } from '../search/match';
import { searchOpenLibrary } from '../search/openLibrary';
import type { MediaKind, SearchOutcome } from '../search/types';
import { startingLibrary, type StartingBook } from '../data/startingLibrary';

export type JobState = 'waiting' | 'loading' | 'done' | 'error';

export interface Job {
  id: string;
  bookIndex: number;
  source: 'apple' | 'openLibrary';
  kind: MediaKind | null;
  store: AppleStore | null;
  state: JobState;
  outcome?: SearchOutcome;
  match?: Match;
  error?: string;
}

export interface CoverInfo {
  width: number;
  height: number;
  /** True when the enlarged address failed and the original was used. */
  usedFallback: boolean;
  failed: boolean;
}

export const storeNames: Record<AppleStore, string> = { us: 'US', gb: 'UK', nl: 'NL' };

/** Only what is necessary: the format he uses, or both for wishlist books. */
export function kindsFor(book: StartingBook): MediaKind[] {
  if (book.format === 'read') return ['book'];
  if (book.format === 'listen') return ['audiobook'];
  return ['book', 'audiobook'];
}

export function jobLabel(job: Job): string {
  if (job.source === 'openLibrary') return 'Open Library';
  const store = job.store ? storeNames[job.store] : '';
  return `Apple ${job.kind === 'audiobook' ? 'Audiobooks' : 'Books'}, ${store}`;
}

export function groupKey(job: Job): string {
  return job.source === 'openLibrary' ? 'openLibrary' : `apple-${job.store}`;
}

export function groupLabel(key: string): string {
  if (key === 'openLibrary') return 'Open Library';
  return `Apple, ${storeNames[key.slice(6) as AppleStore]} store`;
}

export function appleJobs(store: AppleStore): Job[] {
  return startingLibrary.flatMap((book, bookIndex) =>
    kindsFor(book).map((kind) => ({
      id: `apple-${store}-${kind}-${bookIndex}`,
      bookIndex, source: 'apple' as const, kind, store, state: 'waiting' as const,
    })),
  );
}

export function openLibraryJobs(): Job[] {
  return startingLibrary.map((_, bookIndex) => ({
    id: `openLibrary-${bookIndex}`,
    bookIndex, source: 'openLibrary' as const, kind: null, store: null, state: 'waiting' as const,
  }));
}

const CACHE_PREFIX = 'the-shelf:searchtest:';

export function clearCache() {
  for (const key of Object.keys(sessionStorage)) {
    if (key.startsWith(CACHE_PREFIX)) sessionStorage.removeItem(key);
  }
}

export async function runJob(job: Job): Promise<Job> {
  const book = startingLibrary[job.bookIndex];
  const cacheKey = CACHE_PREFIX + job.id;
  try {
    let outcome: SearchOutcome;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      outcome = JSON.parse(cached) as SearchOutcome;
    } else {
      outcome = job.source === 'apple'
        ? await searchApple(`${book.title} ${book.author}`, job.kind!, job.store!)
        : await searchOpenLibrary(book.title, book.author);
      sessionStorage.setItem(cacheKey, JSON.stringify(outcome));
    }
    return { ...job, state: 'done', outcome, match: pickBest(outcome.results, book.title, book.author) };
  } catch (err) {
    return { ...job, state: 'error', error: err instanceof Error ? err.message : String(err) };
  }
}
