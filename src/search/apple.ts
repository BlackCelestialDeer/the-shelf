import { getJson } from './http';
import { enlargeAppleArtwork, parseSeriesFromTitle } from './text';
import type { MediaKind, SearchResult } from './types';

/** The search test showed no difference between stores; US has the largest English catalogue. */
const STORE = 'us';

interface AppleItem {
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

export function appleSearchUrl(term: string, kind: MediaKind): string {
  const media = kind === 'book' ? 'ebook' : 'audiobook';
  const p = new URLSearchParams({ term, media, entity: media, country: STORE, lang: 'en_us', limit: '12' });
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
    narrator: null,
  };
}

export async function searchApple(term: string, kind: MediaKind, signal?: AbortSignal): Promise<{ results: SearchResult[] }> {
  const res = await getJson<{ results: AppleItem[] }>(appleSearchUrl(term, kind), { jsonpParam: 'callback', signal });
  return { results: (res.data.results ?? []).map((i) => mapAppleItem(i, kind)) };
}
