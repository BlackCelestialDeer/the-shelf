export type SourceName = 'apple' | 'openLibrary';
export type MediaKind = 'book' | 'audiobook';
export type RequestMethod = 'fetch' | 'jsonp';

export interface SeriesInfo {
  name: string | null;
  number: number | null;
  /** Where it came from: a real data field, or parsed out of the title text. */
  from: 'field' | 'title';
}

export interface SearchResult {
  source: SourceName;
  sourceId: string;
  /** null when the source does not say (Open Library). */
  kind: MediaKind | null;
  title: string;
  author: string;
  coverUrl: string | null;
  /** Used when the enlarged cover address fails. */
  coverFallbackUrl: string | null;
  genres: string[];
  series: SeriesInfo | null;
  narrator: string | null;
}

export interface SearchOutcome {
  results: SearchResult[];
  /** The method that delivered the answer. */
  method: RequestMethod;
  /** True when a normal browser request was tried first and refused. */
  fetchRefused: boolean;
  ms: number;
}
