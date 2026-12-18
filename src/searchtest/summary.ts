import { startingLibrary } from '../data/startingLibrary';
import { groupKey, groupLabel, jobLabel, type CoverInfo, type Job } from './jobs';

export interface GroupSummary {
  key: string;
  label: string;
  total: number;
  done: number;
  failed: number;
  found: number;
  methods: string;
  coverLoaded: number;
  coverTypical: string;
  enlargedWorked: number;
  genres: number;
  series: number;
  seriesFromField: number;
  narrator: number;
  errors: string[];
}

function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
}

export function summarize(jobs: Job[], covers: Record<string, CoverInfo>): GroupSummary[] {
  const groups = new Map<string, Job[]>();
  for (const j of jobs) groups.set(groupKey(j), [...(groups.get(groupKey(j)) ?? []), j]);
  return [...groups.entries()].map(([key, list]) => {
    const done = list.filter((j) => j.state === 'done');
    const found = done.filter((j) => j.match?.best);
    const best = found.map((j) => j.match!.best!);
    const loaded = found.map((j) => covers[j.id]).filter((c): c is CoverInfo => !!c && !c.failed);
    const fetchOk = done.filter((j) => j.outcome?.method === 'fetch').length;
    const jsonpOk = done.filter((j) => j.outcome?.method === 'jsonp').length;
    const methods = !done.length ? 'Not known yet'
      : jsonpOk === 0 ? 'Normal request works'
      : fetchOk === 0 ? 'Normal request refused, script callback works'
      : `Mixed: ${fetchOk} normal, ${jsonpOk} script callback`;
    return {
      key,
      label: groupLabel(key),
      total: list.length,
      done: done.length,
      failed: list.filter((j) => j.state === 'error').length,
      found: found.length,
      methods,
      coverLoaded: loaded.length,
      coverTypical: loaded.length ? `${median(loaded.map((c) => c.width))} × ${median(loaded.map((c) => c.height))}` : 'None',
      enlargedWorked: loaded.filter((c) => !c.usedFallback).length,
      genres: best.filter((b) => b.genres.length).length,
      series: best.filter((b) => b.series).length,
      seriesFromField: best.filter((b) => b.series?.from === 'field').length,
      narrator: best.filter((b) => b.narrator).length,
      errors: [...new Set(list.filter((j) => j.error).map((j) => j.error!))],
    };
  });
}

/** Plain text for pasting back into the chat. */
export function resultsAsText(jobs: Job[], covers: Record<string, CoverInfo>): string {
  const lines = [`The Shelf search test, ${new Date().toISOString()}`, `Device: ${navigator.userAgent}`, ''];
  for (const g of summarize(jobs, covers)) {
    lines.push(
      `${g.label}: ${g.found} of ${g.total} found, ${g.failed} failed. ${g.methods}.`,
      `  Covers loaded ${g.coverLoaded}, typical ${g.coverTypical}, enlarged address worked ${g.enlargedWorked}. Genres ${g.genres}, series ${g.series} (${g.seriesFromField} from a field), narrator ${g.narrator}.`,
    );
    for (const e of g.errors) lines.push(`  Error: ${e}`);
  }
  lines.push('');
  for (const j of jobs) {
    const book = startingLibrary[j.bookIndex].title;
    const head = `${jobLabel(j)} | ${book}:`;
    if (j.state === 'error') { lines.push(`${head} failed (${j.error})`); continue; }
    if (j.state !== 'done') { lines.push(`${head} not run`); continue; }
    const b = j.match?.best;
    if (!b) { lines.push(`${head} not found${j.match?.closest ? `, closest "${j.match.closest.title}"` : ''}`); continue; }
    const c = covers[j.id];
    const cover = !b.coverUrl ? 'none' : !c ? 'loading' : c.failed ? 'failed' : `${c.width}×${c.height}${c.usedFallback ? ' (original size)' : ''}`;
    const series = b.series ? `${b.series.name ?? '?'} ${b.series.number ?? ''} (${b.series.from})`.trim() : 'none';
    lines.push(`${head} "${b.title}" by ${b.author}; cover ${cover}; genres ${b.genres.join(', ') || 'none'}; series ${series}; narrator ${b.narrator ?? 'none'}; ${j.outcome?.method}`);
  }
  return lines.join('\n');
}
