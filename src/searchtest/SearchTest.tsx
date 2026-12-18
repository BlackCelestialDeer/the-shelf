import { useEffect, useMemo, useState } from 'preact/hooks';
import { startingLibrary } from '../data/startingLibrary';
import type { AppleStore } from '../search/apple';
import { Backdrop, type BackdropBook } from './Backdrop';
import { Cover } from './Cover';
import { appleJobs, clearCache, jobLabel, openLibraryJobs, runJob, storeNames, type CoverInfo, type Job } from './jobs';
import { resultsAsText, summarize } from './summary';
import './searchtest.css';

const stores: AppleStore[] = ['us', 'gb', 'nl'];

const statusLabel = (b: (typeof startingLibrary)[number]) => {
  const format = b.format === 'read' ? 'Book' : b.format === 'listen' ? 'Audiobook' : 'Book or audiobook';
  const status = b.status === 'active' ? (b.format === 'listen' ? 'Listening' : 'Reading') : b.status === 'finished' ? 'Finished' : 'Wishlist';
  return `${format}, ${status}`;
};

export function SearchTest() {
  const [store, setStore] = useState<AppleStore>('us');
  const [jobs, setJobs] = useState<Record<string, Job>>({});
  const [covers, setCovers] = useState<Record<string, CoverInfo>>({});
  const [loadedSrc, setLoadedSrc] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState<BackdropBook | null>(null);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'manual'>('idle');

  const start = (list: Job[]) => {
    setJobs((prev) => ({ ...prev, ...Object.fromEntries(list.map((j) => [j.id, { ...j, state: 'loading' as const }])) }));
    for (const j of list) runJob(j).then((done) => setJobs((prev) => ({ ...prev, [done.id]: done })));
  };

  useEffect(() => { start([...openLibraryJobs(), ...appleJobs('us')]); }, []);

  const chooseStore = (s: AppleStore) => {
    setStore(s);
    const list = appleJobs(s);
    if (!jobs[list[0].id]) start(list);
  };

  const searchAgain = () => {
    clearCache();
    const visited = stores.filter((s) => jobs[appleJobs(s)[0].id]);
    setCovers({});
    setLoadedSrc({});
    setJobs({});
    start([...openLibraryJobs(), ...visited.flatMap(appleJobs)]);
  };

  const allJobs = Object.values(jobs).sort((a, b) => a.id.localeCompare(b.id));
  const summaries = useMemo(() => summarize(allJobs, covers), [jobs, covers]);
  const busy = allJobs.some((j) => j.state === 'loading');

  const copy = async () => {
    const text = resultsAsText(allJobs, covers);
    try {
      await navigator.clipboard.writeText(text);
      setCopyState('copied');
    } catch {
      setCopyState('manual');
    }
  };

  const openPreview = (job: Job) => {
    const best = job.match?.best;
    const src = loadedSrc[job.id];
    if (best && src) setPreview({ title: startingLibrary[job.bookIndex].title, author: startingLibrary[job.bookIndex].author, src });
  };

  // The first cover that has loaded, preferring A Clash of Kings as in the mockups.
  const firstPreviewJob = allJobs
    .filter((j) => loadedSrc[j.id] && (j.source === 'openLibrary' || j.store === store))
    .sort((a, b) => Number(b.bookIndex === 1) - Number(a.bookIndex === 1))[0];

  return (
    <main class="page">
      <header class="page-header">
        <h1>Search test</h1>
        <p class="lede">The six starting books, looked up in Apple and Open Library. Tap any cover to see it as a book page background.</p>
      </header>

      <div class="toolbar">
        <div class="segmented" role="radiogroup" aria-label="Apple store">
          {stores.map((s) => (
            <button key={s} role="radio" aria-checked={store === s} class={store === s ? 'on' : ''} onClick={() => chooseStore(s)}>
              {storeNames[s]}
            </button>
          ))}
        </div>
        <span class="toolbar-note" aria-live="polite">{busy ? 'Searching' : 'Apple store'}</span>
      </div>

      <section class="card summary" aria-label="Summary">
        {summaries.map((g) => (
          <div class="summary-group" key={g.key}>
            <h2>{g.label}</h2>
            <dl>
              <div><dt>Found</dt><dd>{g.found} of {g.total}{g.done < g.total ? `, ${g.total - g.done - g.failed} waiting` : ''}{g.failed ? `, ${g.failed} failed` : ''}</dd></div>
              <div><dt>Request</dt><dd>{g.methods}</dd></div>
              <div><dt>Covers</dt><dd>{g.coverLoaded} loaded, typical {g.coverTypical}{g.key !== 'openLibrary' && g.coverLoaded ? `, enlarged ${g.enlargedWorked} of ${g.coverLoaded}` : ''}</dd></div>
              <div><dt>Genres</dt><dd>{g.genres} of {g.found}</dd></div>
              <div><dt>Series</dt><dd>{g.series} of {g.found}{g.series ? `, ${g.seriesFromField} from a real field` : ''}</dd></div>
              <div><dt>Narrator</dt><dd>{g.narrator} of {g.found}</dd></div>
            </dl>
            {g.errors.map((e) => <p class="error" key={e}>{e}</p>)}
          </div>
        ))}
        <div class="summary-actions">
          <button class="button primary" onClick={copy} disabled={busy}>{copyState === 'copied' ? 'Copied' : 'Copy results'}</button>
          <button class="button" onClick={searchAgain} disabled={busy}>Search again</button>
        </div>
        {copyState === 'manual' && (
          <textarea class="manual-copy" readOnly value={resultsAsText(allJobs, covers)} aria-label="Results as text" onFocus={(e) => (e.currentTarget as HTMLTextAreaElement).select()} />
        )}
        <button class="button wide" disabled={!firstPreviewJob} onClick={() => firstPreviewJob && openPreview(firstPreviewJob)}>
          Preview a book page background
        </button>
      </section>

      {startingLibrary.map((book, i) => {
        const rows = allJobs.filter((j) => j.bookIndex === i && (j.source === 'openLibrary' || j.store === store))
          .sort((a, b) => (a.source === b.source ? (a.kind ?? '').localeCompare(b.kind ?? '') * -1 : a.source === 'apple' ? -1 : 1));
        return (
          <section class="book" key={book.title} aria-labelledby={`book-${i}`}>
            <h2 id={`book-${i}`}>{book.title}</h2>
            <p class="book-meta">{book.author}. {statusLabel(book)}</p>
            <div class="card rows">
              {rows.map((job) => (
                <ResultRow
                  key={job.id}
                  job={job}
                  cover={covers[job.id]}
                  onCoverInfo={(info) => setCovers((p) => ({ ...p, [job.id]: info }))}
                  onLoadedSrc={(src) => setLoadedSrc((p) => ({ ...p, [job.id]: src }))}
                  onOpen={() => openPreview(job)}
                />
              ))}
            </div>
          </section>
        );
      })}

      <p class="footnote">Results are kept for this visit, so switching stores does not search twice. Apple allows about 20 searches a minute, so searches are spaced out.</p>

      {preview && <Backdrop book={preview} onClose={() => setPreview(null)} />}
    </main>
  );
}

interface RowProps {
  job: Job;
  cover?: CoverInfo;
  onCoverInfo: (info: CoverInfo) => void;
  onLoadedSrc: (src: string) => void;
  onOpen: () => void;
}

function ResultRow({ job, cover, onCoverInfo, onLoadedSrc, onOpen }: RowProps) {
  const best = job.match?.best ?? null;
  const label = jobLabel(job);
  const square = job.kind === 'audiobook';

  if (job.state === 'loading' || job.state === 'waiting') {
    return (
      <div class="row">
        <div class={`thumb placeholder ${square ? 'square' : ''}`} aria-hidden="true" />
        <div class="row-body"><p class="row-source">{label}</p><p class="row-muted">Searching</p></div>
      </div>
    );
  }
  if (job.state === 'error') {
    return (
      <div class="row">
        <div class={`thumb placeholder ${square ? 'square' : ''}`} aria-hidden="true" />
        <div class="row-body"><p class="row-source">{label}</p><p class="row-status bad">Failed</p><p class="row-muted">{job.error}</p></div>
      </div>
    );
  }
  if (!best) {
    return (
      <div class="row">
        <div class={`thumb placeholder ${square ? 'square' : ''}`} aria-hidden="true" />
        <div class="row-body">
          <p class="row-source">{label}</p>
          <p class="row-status bad">Not found</p>
          <p class="row-muted">{job.match?.closest ? `Closest: ${job.match.closest.title}` : 'No results'}</p>
        </div>
      </div>
    );
  }

  const coverText = !best.coverUrl ? 'Missing'
    : !cover ? 'Loading'
    : cover.failed ? 'Failed to load'
    : `${cover.width} × ${cover.height}${cover.usedFallback ? ', original size only' : ''}`;
  const kindText = best.kind === 'audiobook' ? 'Audiobook' : best.kind === 'book' ? 'Book' : 'Not stated';
  const seriesText = best.series
    ? `${best.series.name ?? 'Name missing'}${best.series.number ? `, ${best.series.number}` : ''}${best.series.from === 'title' ? ' (from title)' : ''}`
    : 'Missing';

  return (
    <div class="row">
      <div class="thumb-box">
        {best.coverUrl ? (
          <button class="thumb-button" onClick={onOpen} disabled={!cover || cover.failed} aria-label={`Preview ${best.title} as a book page background`}>
            <Cover url={best.coverUrl} fallbackUrl={best.coverFallbackUrl} alt={`Cover of ${best.title}`} class={`thumb ${square ? 'square' : ''}`} onInfo={onCoverInfo} onLoadedSrc={onLoadedSrc} />
          </button>
        ) : (
          <div class={`thumb placeholder ${square ? 'square' : ''}`} role="img" aria-label="No cover" />
        )}
      </div>
      <div class="row-body">
        <p class="row-source">{label}<span class="row-status good">Found</span></p>
        <p class="row-title">{best.title}</p>
        <p class="row-author">{best.author}</p>
        <dl class="fields">
          <div><dt>Format</dt><dd>{kindText}</dd></div>
          <div><dt>Cover</dt><dd>{coverText}</dd></div>
          <div><dt>Genres</dt><dd>{best.genres.length ? best.genres.join(', ') : 'Missing'}</dd></div>
          <div><dt>Series</dt><dd>{seriesText}</dd></div>
          <div><dt>Narrator</dt><dd>{best.narrator ?? 'Missing'}</dd></div>
        </dl>
      </div>
    </div>
  );
}
