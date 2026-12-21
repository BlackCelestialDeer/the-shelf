import { useEffect, useState } from 'preact/hooks';
import { getMeta, loadBooks, putBooks, replaceAll, setMeta } from './db';
import type { Book } from './model';
import { startingLibrary } from './startingLibrary';
import { findStartingCovers } from './covers';

/**
 * The library in memory. Every change is written to IndexedDB at once;
 * the interface never waits for it.
 */
let books: Book[] = [];
let ready = false;
let saveError: string | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function persist(changed: Book[]) {
  putBooks(changed).then(
    () => { if (saveError) { saveError = null; emit(); } },
    (err) => { saveError = err instanceof Error ? err.message : String(err); emit(); },
  );
}

export async function initStore(): Promise<void> {
  try {
    const seeded = await getMeta<boolean>('seeded');
    if (seeded) {
      books = await loadBooks();
    } else {
      books = startingLibrary();
      await replaceAll(books);
      await setMeta('seeded', true);
      fetchStartingCovers();
    }
  } catch (err) {
    // Storage refused (private browsing, for example): keep working in memory.
    saveError = err instanceof Error ? err.message : String(err);
    books = startingLibrary();
  }
  ready = true;
  emit();
}

async function fetchStartingCovers() {
  for await (const update of findStartingCovers(books)) {
    const current = books.find((b) => b.id === update.id);
    if (current && !current.cover.url) save({ ...current, ...update.fields, updatedAt: new Date().toISOString() });
  }
}

export function save(book: Book) {
  const i = books.findIndex((b) => b.id === book.id);
  books = i === -1 ? [...books, book] : books.map((b) => (b.id === book.id ? book : b));
  emit();
  persist([book]);
}

export function remove(book: Book) {
  // Deleted books stay in the data, so another device doesn't bring them back.
  save({ ...book, deleted: true, updatedAt: new Date().toISOString() });
}

export async function startOver() {
  books = startingLibrary();
  emit();
  await replaceAll(books).catch(() => undefined);
  fetchStartingCovers();
}

export function getBook(id: string): Book | undefined {
  return books.find((b) => b.id === id && !b.deleted);
}

export function useLibrary() {
  const [, setTick] = useState(0);
  useEffect(() => {
    const l = () => setTick((t) => t + 1);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);
  return { books: books.filter((b) => !b.deleted), all: books, ready, saveError };
}
