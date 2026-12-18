export type Format = 'read' | 'listen' | null;
export type Status = 'wishlist' | 'active' | 'finished' | 'stopped';

export interface StartingBook {
  title: string;
  author: string;
  series: { name: string; number: number } | null;
  format: Format;
  status: Status;
}

/** The six books from PLAN.md, "Starting library". */
export const startingLibrary: StartingBook[] = [
  { title: 'A Game of Thrones', author: 'George R. R. Martin', series: { name: 'A Song of Ice and Fire', number: 1 }, format: 'read', status: 'finished' },
  { title: 'A Clash of Kings', author: 'George R. R. Martin', series: { name: 'A Song of Ice and Fire', number: 2 }, format: 'read', status: 'active' },
  { title: 'The Hunger Games', author: 'Suzanne Collins', series: { name: 'The Hunger Games', number: 1 }, format: 'listen', status: 'active' },
  { title: 'Dune', author: 'Frank Herbert', series: { name: 'Dune', number: 1 }, format: null, status: 'wishlist' },
  { title: 'Throne of Glass', author: 'Sarah J. Maas', series: { name: 'Throne of Glass', number: 1 }, format: null, status: 'wishlist' },
  { title: 'The Lord of the Rings', author: 'J. R. R. Tolkien', series: null, format: null, status: 'wishlist' },
];
