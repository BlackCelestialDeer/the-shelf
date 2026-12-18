import { createQueue, getJson } from './http';
import { enlargeAppleArtwork, parseSeriesFromTitle } from './text';
import type { MediaKind, SearchOutcome, SearchResult } from './types';

export type AppleStore = 'us' | 'gb' | 'nl';

interface AppleItem {
  wrapperType?: string;
  kind?: string;
  trackId?: number;
  collectionId?: number;
  trackName?: string;
  collectionName?: string;
  artistName?: string;
  artworkUrl60?: string;
  artworkUrl100?: string;
  genres?: string[];
  primaryGenreName?: string;
}

// Apple allows about 20 searches a minute.
const enqueue = createQueue(3100);
/** Once a normal request is refused, go straight to the script callback. */
let preferJsonp = false;

export function appleSearchUrl(term: string, kind: MediaKind, store: AppleStore): string {
  const media = kind === 'book' ? 'ebook' : 'audiobook';
  const p = new URLSearchParams({ term, media, entity: media, country: store, lang: 'en_us', limit: '10' });
  return `https://itunes.apple.com/search?${p}`;
}

export function mapAppleItem(item: AppleItem, kind: MediaKind): SearchResult {
  const title = (kind === 'book' ? item.trackName : item.collectionName) ?? item.trackName ?? item.collectionName ?? '';
  const art = item.artworkUrl100 ?? item.artworkUrl60 ?? null;
  const genres = (item.genres ?? (item.primaryGenreName ? [item.primaryGenreName] : [])).filter((g) => g !== 'Books');
  return {
    source: 'apple',
    sourceId: String(item.trackId ?? item.collectionId ?? ''),
    kind,
    title,
    author: item.artistName ?? '',
    coverUrl: art ? enlargeAppleArtwork(art) : null,
    coverFallbackUrl: art,
    genres,
    series: parseSeriesFromTitle(title),
    // Apple's search results have no narrator field.
    narrator: null,
  };
}

export function searchApple(term: string, kind: MediaKind, store: AppleStore): Promise<SearchOutcome> {
  return enqueue(async () => {
    const start = performance.now();
    const res = await getJson<{ results: AppleItem[] }>(appleSearchUrl(term, kind, store), { jsonpParam: 'callback', preferJsonp });
    if (res.fetchRefused) preferJsonp = true;
    return {
      results: (res.data.results ?? []).map((i) => mapAppleItem(i, kind)),
      method: res.method,
      fetchRefused: res.fetchRefused,
      ms: Math.round(performance.now() - start),
    };
  });
}
