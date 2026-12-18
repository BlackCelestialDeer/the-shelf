import { describe, expect, it } from 'vitest';
import { mapAppleItem } from './apple';
import { pickBest } from './match';
import { mapOpenLibraryDoc } from './openLibrary';
import { enlargeAppleArtwork, normalize, parseSeriesFromTitle } from './text';
import type { SearchResult } from './types';

const r = (title: string, author = 'George R. R. Martin'): SearchResult => ({
  source: 'apple', sourceId: title, kind: 'book', title, author,
  coverUrl: null, coverFallbackUrl: null, genres: [], series: null, narrator: null,
});

describe('normalize', () => {
  it('drops accents, punctuation and a leading article', () => {
    expect(normalize('The Lord of the Rings')).toBe('lord of the rings');
    expect(normalize('Émile & Co.')).toBe('emile and co');
  });
});

describe('parseSeriesFromTitle', () => {
  it('reads "(Series, Book N)"', () => {
    expect(parseSeriesFromTitle('A Clash of Kings (A Song of Ice and Fire, Book 2)')).toEqual({ name: 'A Song of Ice and Fire', number: 2, from: 'title' });
  });
  it('reads "(Series #N)"', () => {
    expect(parseSeriesFromTitle('Throne of Glass (Throne of Glass #1)')).toEqual({ name: 'Throne of Glass', number: 1, from: 'title' });
  });
  it('reads ": Book N of the Series"', () => {
    expect(parseSeriesFromTitle('A Game of Thrones: Book 1 of A Song of Ice and Fire')).toEqual({ name: 'A Song of Ice and Fire', number: 1, from: 'title' });
  });
  it('reads ": Series, Book N"', () => {
    expect(parseSeriesFromTitle('The Hunger Games: The Hunger Games Trilogy, Book 1')).toEqual({ name: 'The Hunger Games', number: 1, from: 'title' });
  });
  it('returns null without series text', () => {
    expect(parseSeriesFromTitle('Dune')).toBeNull();
  });
});

describe('enlargeAppleArtwork', () => {
  it('changes the size in the address', () => {
    expect(enlargeAppleArtwork('https://is1-ssl.mzstatic.com/image/thumb/Pub/v4/ab/cd/source/100x100bb.jpg'))
      .toBe('https://is1-ssl.mzstatic.com/image/thumb/Pub/v4/ab/cd/source/1200x1200bb.jpg');
  });
  it('leaves an unknown address alone', () => {
    expect(enlargeAppleArtwork('https://example.com/cover')).toBe('https://example.com/cover');
  });
});

describe('pickBest', () => {
  it('prefers the exact title over summaries and box sets', () => {
    const list = [r('Summary of A Clash of Kings'), r('A Song of Ice and Fire Box Set'), r('A Clash of Kings (A Song of Ice and Fire, Book 2)')];
    expect(pickBest(list, 'A Clash of Kings', 'George R. R. Martin').best?.title).toBe('A Clash of Kings (A Song of Ice and Fire, Book 2)');
  });
  it('requires the author', () => {
    const list = [r('Dune', 'Someone Else')];
    const m = pickBest(list, 'Dune', 'Frank Herbert');
    expect(m.best).toBeNull();
    expect(m.closest?.title).toBe('Dune');
  });
  it('prefers an exact match over a longer title', () => {
    const list = [r('Dune Messiah', 'Frank Herbert'), r('Dune', 'Frank Herbert')];
    expect(pickBest(list, 'Dune', 'Frank Herbert').best?.title).toBe('Dune');
  });
});

describe('mappers', () => {
  it('maps an Apple audiobook', () => {
    const m = mapAppleItem({ wrapperType: 'audiobook', collectionId: 7, collectionName: 'The Hunger Games', artistName: 'Suzanne Collins', artworkUrl100: 'https://x/100x100bb.jpg', primaryGenreName: 'Kids & Young Adults' }, 'audiobook');
    expect(m).toMatchObject({ kind: 'audiobook', title: 'The Hunger Games', coverUrl: 'https://x/1200x1200bb.jpg', coverFallbackUrl: 'https://x/100x100bb.jpg', genres: ['Kids & Young Adults'], narrator: null });
  });
  it('maps an Open Library result without inventing a format', () => {
    const m = mapOpenLibraryDoc({ key: '/works/OL1W', title: 'Dune', author_name: ['Frank Herbert'], cover_i: 42 });
    expect(m).toMatchObject({ kind: null, coverUrl: 'https://covers.openlibrary.org/b/id/42-L.jpg?default=false', series: null, genres: [] });
  });
  it('leaves the Open Library cover empty when there is none', () => {
    expect(mapOpenLibraryDoc({ title: 'X' }).coverUrl).toBeNull();
  });
});
