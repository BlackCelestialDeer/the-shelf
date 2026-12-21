import { createQueue, getJson } from './http';
import type { SearchOutcome, SearchResult } from './types';

interface OpenLibraryDoc {
  key?: string;
  title?: string;
  author_name?: string[];
  cover_i?: number;
  subject?: string[];
  series?: string[];
}

// Open Library asks for about one request a second.
const enqueue = createQueue(1100);

export function openLibrarySearchUrl(title: string, author: string): string {
  const p = new URLSearchParams({ title, author, limit: '10', fields: 'key,title,author_name,cover_i,subject,series' });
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
    genres: (doc.subject ?? []).slice(0, 6),
    series: doc.series?.length ? { name: doc.series[0], number: null, from: 'field' } : null,
    narrator: null,
  };
}

export function searchOpenLibrary(title: string, author: string): Promise<SearchOutcome> {
  return enqueue(async () => {
    const start = performance.now();
    const res = await getJson<{ docs: OpenLibraryDoc[] }>(openLibrarySearchUrl(title, author), { jsonpParam: 'callback' });
    return {
      results: (res.data.docs ?? []).map(mapOpenLibraryDoc),
      method: res.method,
      fetchRefused: res.fetchRefused,
      ms: Math.round(performance.now() - start),
    };
  });
}
