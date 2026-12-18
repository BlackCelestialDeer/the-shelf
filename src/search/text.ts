import type { SeriesInfo } from './types';

/** Lowercase, without accents, punctuation or a leading article. */
export function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/^(the|a|an) /, '');
}

export function lastName(author: string): string {
  const parts = normalize(author).split(' ');
  return parts[parts.length - 1] ?? '';
}

/**
 * Finds series details written into a title, such as
 * "A Clash of Kings (A Song of Ice and Fire, Book 2)" or "Dune: Dune Chronicles, Book 1".
 */
export function parseSeriesFromTitle(title: string): SeriesInfo | null {
  const patterns = [
    /\(([^()]*?)[,:]?\s*(?:Book|Volume|Vol\.?|Part|#)\s*(\d+)[^()]*\)/i,
    /[:(]\s*(?:Book|Volume|Vol\.?)\s*(\d+)\s+(?:of|in)\s+(?:the\s+)?([^():]+?)\)?$/i,
    /:\s*([^:]+?),\s*(?:Book|Volume|Vol\.?)\s*(\d+)\s*$/i,
  ];
  for (const [i, re] of patterns.entries()) {
    const m = title.match(re);
    if (!m) continue;
    const [name, num] = i === 1 ? [m[2], m[1]] : [m[1], m[2]];
    const cleanName = name.replace(/\b(series|trilogy|saga)\b\s*$/i, '').trim().replace(/[,:]$/, '').trim();
    return { name: cleanName || null, number: Number(num), from: 'title' };
  }
  return null;
}

/** Asks Apple for a larger cover by changing the size in the address. Undocumented. */
export function enlargeAppleArtwork(url: string, size = 1200): string {
  return url.replace(/\/\d+x\d+[a-z]*\.(jpg|jpeg|png|webp)$/i, `/${size}x${size}bb.jpg`);
}
