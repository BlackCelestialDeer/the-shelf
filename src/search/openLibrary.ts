import { getJson } from './http';
import type { SearchResult } from './types';

interface OpenLibraryDoc {
  key?: string;
  title?: string;
  author_name?: string[];
  cover_i?: number;
  subject?: string[];
}

export function openLibrarySearchUrl(q: string): string {
  const p = new URLSearchParams({ q, limit: '12', fields: 'key,title,author_name,cover_i,subject' });
  return `https://openlibrary.org/search.json?${p}`;
}

export function mapOpenLibraryDoc(doc: OpenLibraryDoc): SearchResult {
  // default=false makes a missing cover fail instead of returning a blank image.
  const cover = (size: string) => (doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-${size}.jpg?default=false` : null);
  return {
    source: 'openLibrary',
    sourceId: doc.key ?? '',
    kind: null,
    title: doc.title ?? '',
    author: doc.author_name?.[0] ?? '',
    coverUrl: cover('L'),
    coverFallbackUrl: cover('M'),
    // Open Library subjects are too messy to keep.
    genres: [],
    series: null,
    narrator: null,
  };
}

/** The backup, used only when Apple finds nothing. */
export async function searchOpenLibrary(q: string, signal?: AbortSignal): Promise<{ results: SearchResult[] }> {
  const res = await getJson<{ docs: OpenLibraryDoc[] }>(openLibrarySearchUrl(q), { signal });
  return { results: (res.data.docs ?? []).map(mapOpenLibraryDoc) };
}
