import { today, type Book, type Format, type Status } from './model';
import { normalize } from '../search/text';

/**
 * Changes a status and fills in started or finished with today's date.
 * A date that is already there is never overwritten.
 */
export function withStatus(book: Book, status: Status, format: Format | null = book.format, now = new Date()): Book {
  if (status !== 'wishlist' && !format) throw new Error('Only wishlist books may have no format');
  const next: Book = { ...book, status, format, updatedAt: now.toISOString() };
  if (status === 'active' && !next.started) next.started = today(now);
  if (status === 'finished' && !next.finished) next.finished = today(now);
  return next;
}

export function statusLabel(book: Pick<Book, 'status' | 'format'>): string {
  switch (book.status) {
    case 'wishlist': return 'Wishlist';
    case 'active': return book.format === 'listen' ? 'Listening' : 'Reading';
    case 'finished': return 'Finished';
    case 'stopped': return 'Stopped';
  }
}

/** Where on the star row was tapped, as a score from 0.5 to 5. */
export function ratingFromPosition(x: number, width: number, stars = 5): number {
  const pos = Math.min(Math.max(x / width, 0), 0.9999) * stars;
  const index = Math.floor(pos);
  const half = pos - index < 0.5 ? 0.5 : 1;
  return index + half;
}

export function ratingLabel(rating: number | null): string {
  if (rating == null) return 'Not rated';
  return `${rating} ${rating === 1 ? 'star' : 'stars'}`;
}

/** Average of the rated books, rounded to the nearest half star. */
export function averageRating(books: Book[]): number | null {
  const rated = books.map((b) => b.rating).filter((r): r is number => r != null);
  if (!rated.length) return null;
  return Math.round((rated.reduce((a, b) => a + b, 0) / rated.length) * 2) / 2;
}

export function seriesKey(name: string): string {
  return normalize(name);
}

function finishedOrder(a: Book, b: Book): number {
  return (b.finished ?? '').localeCompare(a.finished ?? '') || b.updatedAt.localeCompare(a.updatedAt);
}

export interface ShelfItem {
  /** The book shown in front. */
  front: Book;
  /** All finished books of the series, newest first. One book when it is no stack. */
  books: Book[];
  isStack: boolean;
  rating: number | null;
}

/** Finished books, with two or more of one series shown as one stack. */
export function finishedShelf(books: Book[]): ShelfItem[] {
  const finished = books.filter((b) => !b.deleted && b.status === 'finished').sort(finishedOrder);
  const groups = new Map<string, Book[]>();
  const items: ShelfItem[] = [];
  for (const b of finished) {
    if (!b.series) {
      items.push({ front: b, books: [b], isStack: false, rating: b.rating });
      continue;
    }
    const key = seriesKey(b.series.name);
    const group = groups.get(key);
    if (group) {
      group.push(b);
      continue;
    }
    const list = [b];
    groups.set(key, list);
    items.push({ front: b, books: list, isStack: false, rating: null });
  }
  for (const item of items) {
    item.isStack = item.books.length > 1;
    item.rating = item.isStack ? averageRating(item.books) : item.front.rating;
  }
  return items;
}

export type SortKey = 'recent' | 'rating' | 'title';

export function sortShelf(items: ShelfItem[], key: SortKey): ShelfItem[] {
  const list = [...items];
  if (key === 'rating') list.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1) || finishedOrder(a.front, b.front));
  if (key === 'title') list.sort((a, b) => shelfTitle(a).localeCompare(shelfTitle(b)));
  return list;
}

export function shelfTitle(item: ShelfItem): string {
  return item.isStack && item.front.series ? item.front.series.name : item.front.title;
}

/** "2 of 5" for a stack, using the series length when it is known. */
export function stackLabel(item: ShelfItem): string {
  const total = item.books.find((b) => b.series?.total)?.series?.total ?? null;
  return total ? `${item.books.length} of ${total}` : `${item.books.length} books`;
}

export interface Volume {
  number: number | null;
  book: Book | null;
}

/** The volumes of a series in the library, with numbered gaps when the length is known. */
export function seriesVolumes(books: Book[], book: Book): Volume[] {
  if (!book.series) return [];
  const key = seriesKey(book.series.name);
  const inSeries = books.filter((b) => !b.deleted && b.series && seriesKey(b.series.name) === key);
  const total = Math.max(0, ...inSeries.map((b) => b.series!.total ?? 0));
  const byNumber = new Map<number, Book>();
  const unnumbered: Book[] = [];
  for (const b of inSeries) {
    const n = b.series!.number;
    if (n == null) { unnumbered.push(b); continue; }
    const existing = byNumber.get(n);
    // Two formats of one volume: show the one being opened, else the furthest along.
    if (!existing || b.id === book.id || (existing.id !== book.id && progress(b) > progress(existing))) byNumber.set(n, b);
  }
  const highest = Math.max(total, ...byNumber.keys());
  const volumes: Volume[] = [];
  for (let n = 1; n <= highest; n++) {
    const b = byNumber.get(n);
    if (b) volumes.push({ number: n, book: b });
    else if (total) volumes.push({ number: n, book: null });
  }
  return [...volumes, ...unnumbered.map((b) => ({ number: null, book: b }))];
}

function progress(b: Book): number {
  return { wishlist: 0, stopped: 1, active: 2, finished: 3 }[b.status];
}

/** The next volume of the series, if it is in the library and not finished. */
export function nextVolume(books: Book[], book: Book): Book | null {
  const s = book.series;
  if (!s || s.number == null) return null;
  const key = seriesKey(s.name);
  const candidates = books.filter((b) => !b.deleted && b.id !== book.id && b.series && seriesKey(b.series.name) === key && b.series.number === s.number! + 1 && b.status !== 'finished');
  return candidates.find((b) => b.format === book.format) ?? candidates[0] ?? null;
}

/** An entry with the same title and format, if there is one. */
export function findDuplicate(books: Book[], title: string, format: Format | null): Book | null {
  const t = normalize(title);
  return books.find((b) => !b.deleted && normalize(b.title) === t && (b.format === format || b.format == null || format == null)) ?? null;
}

/** Newest change wins, per book. Used for restoring and, later, syncing. */
export function mergeBooks(local: Book[], incoming: Book[]): Book[] {
  const map = new Map(local.map((b) => [b.id, b]));
  for (const b of incoming) {
    const mine = map.get(b.id);
    if (!mine || b.updatedAt > mine.updatedAt) map.set(b.id, b);
  }
  return [...map.values()];
}
