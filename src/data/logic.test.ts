import { describe, expect, it } from 'vitest';
import { averageRating, findDuplicate, finishedShelf, mergeBooks, nextVolume, ratingFromPosition, seriesVolumes, sortShelf, stackLabel, statusLabel, withStatus } from './logic';
import { makeBook, type Book } from './model';
import { startingLibrary } from './startingLibrary';

const day1 = new Date('2026-12-20T10:00:00Z');
const day2 = new Date('2026-12-21T10:00:00Z');
const asoiaf = (n: number, extra: Partial<Book> = {}) =>
  makeBook({ title: `Volume ${n}`, author: 'George R. R. Martin', format: 'read', series: { name: 'A Song of Ice and Fire', number: n, total: 5 }, ...extra }, day1);

describe('withStatus', () => {
  it('fills in started and finished with today', () => {
    const b = makeBook({ title: 'X', author: 'Y', format: 'read' }, day1);
    const active = withStatus(b, 'active', 'read', day1);
    expect(active.started).toBe('2026-12-20');
    const done = withStatus(active, 'finished', 'read', day2);
    expect(done.finished).toBe('2026-12-21');
    expect(done.started).toBe('2026-12-20');
  });
  it('never overwrites a date that is already there', () => {
    const b = { ...makeBook({ title: 'X', author: 'Y', format: 'read' }), started: '2026-01-01', finished: '2026-02-01' };
    const again = withStatus(withStatus(b, 'active', 'read', day2), 'finished', 'read', day2);
    expect(again.started).toBe('2026-01-01');
    expect(again.finished).toBe('2026-02-01');
  });
  it('refuses an active book without a format', () => {
    expect(() => withStatus(makeBook({ title: 'X', author: 'Y' }), 'active', null)).toThrow();
  });
  it('shows active as Reading or Listening', () => {
    expect(statusLabel({ status: 'active', format: 'listen' })).toBe('Listening');
    expect(statusLabel({ status: 'active', format: 'read' })).toBe('Reading');
  });
});

describe('ratingFromPosition', () => {
  // Five equal slots of 100 px.
  it('gives a half for the left half of a star', () => {
    expect(ratingFromPosition(330, 500)).toBe(3.5);
    expect(ratingFromPosition(370, 500)).toBe(4);
  });
  it('never goes below 0.5 or above 5', () => {
    expect(ratingFromPosition(-20, 500)).toBe(0.5);
    expect(ratingFromPosition(0, 500)).toBe(0.5);
    expect(ratingFromPosition(600, 500)).toBe(5);
  });
});

describe('finishedShelf', () => {
  it('shows one finished book of a series as a normal book', () => {
    const items = finishedShelf([asoiaf(1, { status: 'finished', finished: '2026-12-01' })]);
    expect(items).toHaveLength(1);
    expect(items[0].isStack).toBe(false);
  });
  it('stacks two or more, newest in front, with the average rating', () => {
    const books = [
      asoiaf(1, { status: 'finished', finished: '2026-12-01', rating: 5 }),
      asoiaf(2, { status: 'finished', finished: '2026-12-10', rating: 3.5 }),
      makeBook({ title: 'Dune', author: 'Frank Herbert', format: 'read', status: 'finished', finished: '2026-12-05' }),
    ];
    const items = finishedShelf(books);
    expect(items).toHaveLength(2);
    const stack = items.find((i) => i.isStack)!;
    expect(stack.front.series?.number).toBe(2);
    expect(stackLabel(stack)).toBe('2 of 5');
    expect(stack.rating).toBe(4.5);
  });
  it('sorts by rating and by title', () => {
    const books = [
      makeBook({ title: 'B', author: 'x', format: 'read', status: 'finished', rating: 2 }),
      makeBook({ title: 'A', author: 'x', format: 'read', status: 'finished', rating: 4 }),
      makeBook({ title: 'C', author: 'x', format: 'read', status: 'finished' }),
    ];
    expect(sortShelf(finishedShelf(books), 'rating').map((i) => i.front.title)).toEqual(['A', 'B', 'C']);
    expect(sortShelf(finishedShelf(books), 'title').map((i) => i.front.title)).toEqual(['A', 'B', 'C']);
  });
  it('averages to the nearest half star', () => {
    expect(averageRating([asoiaf(1, { rating: 4 }), asoiaf(2, { rating: 4.5 }), asoiaf(3)])).toBe(4.5);
    expect(averageRating([asoiaf(1)])).toBeNull();
  });
});

describe('series', () => {
  it('lists volumes with numbered gaps when the length is known', () => {
    const one = asoiaf(1, { status: 'finished' });
    const two = asoiaf(2, { status: 'active' });
    const vols = seriesVolumes([one, two], two);
    expect(vols.map((v) => v.number)).toEqual([1, 2, 3, 4, 5]);
    expect(vols.filter((v) => v.book).length).toBe(2);
  });
  it('shows no gaps when the length is unknown', () => {
    const b = makeBook({ title: 'HG', author: 'SC', format: 'listen', series: { name: 'The Hunger Games', number: 1, total: null } });
    expect(seriesVolumes([b], b)).toHaveLength(1);
  });
  it('finds the next volume when it is in the library', () => {
    const two = asoiaf(2, { status: 'active' });
    const three = asoiaf(3, { status: 'wishlist', format: null });
    expect(nextVolume([two, three], two)?.id).toBe(three.id);
    expect(nextVolume([two], two)).toBeNull();
  });
});

describe('findDuplicate', () => {
  it('warns for the same title and format, not for another format', () => {
    const books = [makeBook({ title: 'Dune', author: 'FH', format: 'read' })];
    expect(findDuplicate(books, 'dune', 'read')).not.toBeNull();
    expect(findDuplicate(books, 'Dune', 'listen')).toBeNull();
  });
  it('ignores deleted books', () => {
    const books = [{ ...makeBook({ title: 'Dune', author: 'FH', format: 'read' }), deleted: true }];
    expect(findDuplicate(books, 'Dune', 'read')).toBeNull();
  });
});

describe('mergeBooks', () => {
  it('keeps the newest change per book', () => {
    const a = makeBook({ title: 'A', author: 'x' }, day1);
    const newer = { ...a, note: 'new', updatedAt: day2.toISOString() };
    const other = makeBook({ title: 'B', author: 'x' }, day1);
    expect(mergeBooks([a], [newer, other]).find((b) => b.id === a.id)?.note).toBe('new');
    expect(mergeBooks([newer], [a]).find((b) => b.id === a.id)?.note).toBe('new');
    expect(mergeBooks([a], [other])).toHaveLength(2);
  });
});

describe('startingLibrary', () => {
  it('has the six books with empty dates and no format on the wishlist', () => {
    const books = startingLibrary(day1);
    expect(books).toHaveLength(6);
    expect(books.every((b) => b.started === null && b.finished === null && b.added === '2026-12-20')).toBe(true);
    expect(books.filter((b) => b.status === 'wishlist').every((b) => b.format === null)).toBe(true);
  });
});
