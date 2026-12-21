import { searchApple } from '../search/apple';
import { pickBest } from '../search/match';
import { normalize } from '../search/text';
import type { Book } from './model';

/**
 * Looks up real covers for the starting books. Only an exact title match is used,
 * so a wrong edition or a single volume is never picked. Otherwise the cover stays empty.
 */
export async function* findStartingCovers(books: Book[]): AsyncGenerator<{ id: string; fields: Partial<Book> }> {
  for (const book of books) {
    if (book.cover.url) continue;
    const kind = book.format === 'listen' ? 'audiobook' : 'book';
    try {
      const { results } = await searchApple(`${book.title} ${book.author}`, kind);
      const best = pickBest(results, book.title, book.author).best;
      if (!best?.coverUrl) continue;
      const exact = normalize(best.title.replace(/\([^)]*\)/g, '').replace(/:.*$/, '')) === normalize(book.title);
      if (!exact) continue;
      yield {
        id: book.id,
        fields: {
          cover: { url: best.coverUrl, source: 'apple' },
          genres: best.genres,
          sourceIds: { ...book.sourceIds, apple: best.sourceId },
        },
      };
    } catch {
      // No connection or refused: leave the cover empty.
    }
  }
}
