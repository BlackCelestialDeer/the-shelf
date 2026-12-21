import { makeBook, type Book } from './model';

/** The six books he started with. Dates stay empty: never guess them. */
export function startingLibrary(now = new Date()): Book[] {
  const asoiaf = 'A Song of Ice and Fire';
  return [
    makeBook({ title: 'A Game of Thrones', author: 'George R. R. Martin', series: { name: asoiaf, number: 1, total: 5 }, format: 'read', status: 'finished' }, now),
    makeBook({ title: 'A Clash of Kings', author: 'George R. R. Martin', series: { name: asoiaf, number: 2, total: 5 }, format: 'read', status: 'active' }, now),
    makeBook({ title: 'The Hunger Games', author: 'Suzanne Collins', series: { name: 'The Hunger Games', number: 1, total: null }, format: 'listen', status: 'active' }, now),
    makeBook({ title: 'Dune', author: 'Frank Herbert', series: { name: 'Dune', number: 1, total: null }, status: 'wishlist' }, now),
    makeBook({ title: 'Throne of Glass', author: 'Sarah J. Maas', series: { name: 'Throne of Glass', number: 1, total: null }, status: 'wishlist' }, now),
    makeBook({ title: 'The Lord of the Rings', author: 'J. R. R. Tolkien', status: 'wishlist' }, now),
  ];
}
