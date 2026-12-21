export type Format = 'read' | 'listen';
export type Status = 'wishlist' | 'active' | 'finished' | 'stopped';
export type Tag = 'world' | 'characters' | 'story' | 'narrator';

export interface Series {
  name: string;
  number: number | null;
  total: number | null;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  /** null only on the wishlist, meaning either. */
  format: Format | null;
  status: Status;
  series: Series | null;
  cover: { url: string | null; source: 'apple' | 'openLibrary' | 'own' | null };
  narrator: string | null;
  genres: string[];
  /** null or 0.5 to 5 in steps of 0.5. */
  rating: number | null;
  tags: Tag[];
  note: string;
  /** Dates as YYYY-MM-DD. */
  added: string;
  started: string | null;
  finished: string | null;
  sourceIds: { apple: string | null; openLibrary: string | null };
  updatedAt: string;
  deleted: boolean;
}

export const SCHEMA = 1;

export function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function today(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function makeBook(fields: Partial<Book> & Pick<Book, 'title' | 'author'>, now = new Date()): Book {
  return {
    id: newId(),
    format: null,
    status: 'wishlist',
    series: null,
    cover: { url: null, source: null },
    narrator: null,
    genres: [],
    rating: null,
    tags: [],
    note: '',
    added: today(now),
    started: null,
    finished: null,
    sourceIds: { apple: null, openLibrary: null },
    updatedAt: now.toISOString(),
    deleted: false,
    ...fields,
  };
}
