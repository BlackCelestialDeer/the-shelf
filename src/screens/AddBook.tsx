import { useEffect, useRef, useState } from 'preact/hooks';
import { findDuplicate, statusLabel, withStatus } from '../data/logic';
import { makeBook, type Format } from '../data/model';
import { save, useLibrary } from '../data/store';
import { searchBooks } from '../search/results';
import { parseSeriesFromTitle } from '../search/text';
import type { SearchResult } from '../search/types';
import { BookForm, seriesFromForm, type BookFormValue } from '../ui/BookForm';
import { Cover } from '../ui/Cover';
import { BookIcon, BookmarkIcon, CheckIcon, CloseIcon, FormatIcon, HeadphonesIcon, SearchIcon } from '../ui/icons';
import { goBack, navigate } from '../ui/router';

type Destination = 'wishlist' | 'read' | 'listen';
type SearchState = { kind: 'idle' } | { kind: 'loading' } | { kind: 'error' } | { kind: 'done'; results: SearchResult[]; source: 'apple' | 'openLibrary' };

const emptyForm: BookFormValue = { title: '', author: '', format: 'read', seriesName: '', seriesNumber: '', seriesTotal: '', coverUrl: null };

/** Removes "(Series, Book 2)" from a title once it has been read as series details. */
function cleanTitle(title: string): string {
  return parseSeriesFromTitle(title) ? title.replace(/\s*\([^()]*\)\s*$/, '').trim() : title;
}

export function AddBook({ initialQuery }: { initialQuery: string }) {
  const { books } = useLibrary();
  const [mode, setMode] = useState<'search' | 'manual'>('search');
  const [query, setQuery] = useState(initialQuery);
  const [state, setState] = useState<SearchState>({ kind: 'idle' });
  const [picked, setPicked] = useState<SearchResult | null>(null);
  const [seriesName, setSeriesName] = useState('');
  const [seriesNumber, setSeriesNumber] = useState('');
  const [form, setForm] = useState<BookFormValue>(emptyForm);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { if (!initialQuery) inputRef.current?.focus(); }, []);

  // Search when typing pauses for 400 ms; an outdated search is cancelled.
  useEffect(() => {
    const q = query.trim();
    setPicked(null);
    if (q.length < 2) { setState({ kind: 'idle' }); return; }
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      setState({ kind: 'loading' });
      searchBooks(q, ctrl.signal).then(
        (r) => setState({ kind: 'done', ...r }),
        () => { if (!ctrl.signal.aborted) setState({ kind: 'error' }); },
      );
    }, 400);
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, [query]);

  const pick = (r: SearchResult) => {
    setPicked(r);
    const s = r.series;
    setSeriesName(s?.name ?? '');
    setSeriesNumber(s?.number?.toString() ?? '');
  };

  const finish = (dest: Destination) => navigate(dest === 'wishlist' ? '#/wishlist' : '#/', { replace: true });

  const addPicked = (dest: Destination) => {
    if (!picked) return;
    const format: Format | null = picked.kind === 'audiobook' ? 'listen' : picked.kind === 'book' ? 'read' : dest === 'wishlist' ? null : dest;
    const name = seriesName.trim();
    const num = Number(seriesNumber);
    let book = makeBook({
      title: cleanTitle(picked.title),
      author: picked.author,
      format,
      series: name ? { name, number: seriesNumber.trim() && num > 0 ? num : null, total: null } : null,
      cover: { url: picked.coverUrl, source: picked.coverUrl ? picked.source : null },
      genres: picked.genres,
      sourceIds: { apple: picked.source === 'apple' ? picked.sourceId : null, openLibrary: picked.source === 'openLibrary' ? picked.sourceId : null },
    });
    if (dest !== 'wishlist') book = withStatus(book, 'active', format);
    save(book);
    finish(dest);
  };

  const addManual = (dest: Destination) => {
    const format: Format | null = dest === 'wishlist' ? form.format : dest;
    let book = makeBook({
      title: form.title.trim(),
      author: form.author.trim(),
      format,
      series: seriesFromForm(form),
      cover: { url: form.coverUrl, source: form.coverUrl ? 'own' : null },
    });
    if (dest !== 'wishlist') book = withStatus(book, 'active', format);
    save(book);
    finish(dest);
  };

  const pickedFormat: Format | null = picked ? (picked.kind === 'audiobook' ? 'listen' : picked.kind === 'book' ? 'read' : null) : null;
  const manualFormat = form.format;
  const duplicate = mode === 'search'
    ? (picked ? findDuplicate(books, cleanTitle(picked.title), pickedFormat) : null)
    : (form.title.trim() ? findDuplicate(books, form.title, manualFormat) : null);

  const showPanel = mode === 'manual' ? !!form.title.trim() : !!picked;
  // A book result can't be listened to and the other way round; Open Library doesn't say, so both are open.
  const allowRead = mode === 'manual' ? manualFormat !== 'listen' : pickedFormat !== 'listen';
  const allowListen = mode === 'manual' ? manualFormat !== 'read' : pickedFormat !== 'read';
  const add = mode === 'manual' ? addManual : addPicked;

  return (
    <main class={`screen add-screen ${showPanel ? 'with-panel' : ''}`}>
      <header class="screen-header">
        <h1 class="add-title">{mode === 'manual' ? 'Add it yourself' : 'Add a book'}</h1>
        <button class="round-button" aria-label="Close" onClick={() => goBack()}><CloseIcon size={20} /></button>
      </header>

      {mode === 'search' ? (
        <>
          <label class="search-field">
            <SearchIcon size={20} />
            <span class="visually-hidden">Search by title or author</span>
            <input ref={inputRef} type="search" value={query} placeholder="Title or author" enterKeyHint="search" autocomplete="off" autocorrect="off" spellcheck={false}
              onInput={(e) => setQuery((e.currentTarget as HTMLInputElement).value)} />
            {query && <button class="clear-button" aria-label="Clear search" onClick={() => { setQuery(''); inputRef.current?.focus(); }}><CloseIcon size={14} strokeWidth={2.6} /></button>}
          </label>

          <div aria-live="polite" class="search-status">
            {state.kind === 'loading' && <p class="muted-line">Searching</p>}
            {state.kind === 'error' && <p class="muted-line">Search isn't available right now. You can add it yourself.</p>}
            {state.kind === 'done' && state.results.length === 0 && <p class="muted-line">Nothing found for "{query.trim()}".</p>}
            {state.kind === 'done' && state.source === 'openLibrary' && state.results.length > 0 && <p class="muted-line">Apple found nothing. These come from Open Library.</p>}
          </div>

          {state.kind === 'done' && state.results.length > 0 && (
            <ul class="results" role="listbox" aria-label="Results">
              {state.results.map((r) => {
                const on = picked === r;
                const fmt: Format | null = r.kind === 'audiobook' ? 'listen' : r.kind === 'book' ? 'read' : null;
                return (
                  <li key={`${r.source}-${r.kind}-${r.sourceId}`}>
                    <button class={`result ${on ? 'on' : ''}`} role="option" aria-selected={on} onClick={() => pick(r)}>
                      <span class="result-cover"><Cover url={r.coverUrl} title={r.title} format={fmt} width={fmt === 'listen' ? 60 : 56} decorative /></span>
                      <span class="result-text">
                        <span class="result-title">{cleanTitle(r.title)}</span>
                        <span class="result-author">{r.author}</span>
                        <span class="result-kind">
                          {r.kind ? <><FormatIcon of={fmt} size={16} />{r.kind === 'audiobook' ? 'Audiobook' : 'Book'}</> : 'Book or audiobook'}
                        </span>
                      </span>
                      {on && <CheckIcon size={22} />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <button class="text-button add-yourself" onClick={() => { setMode('manual'); setForm({ ...emptyForm, title: query.trim() }); }}>
            Can't find it? Add it yourself
          </button>
        </>
      ) : (
        <>
          <BookForm value={form} onChange={setForm} allowEither showTotal={false} />
          <button class="text-button add-yourself" onClick={() => setMode('search')}>Back to search</button>
        </>
      )}

      {showPanel && (
        <div class="bottom-panel" role="region" aria-label="Where does it go?">
          {mode === 'search' && (
            <div class="panel-series">
              <label class="panel-input grow">
                <span class="visually-hidden">Series, optional</span>
                <input value={seriesName} placeholder="Series (optional)" onInput={(e) => setSeriesName((e.currentTarget as HTMLInputElement).value)} />
              </label>
              <label class="panel-input number">
                <span class="visually-hidden">Number in series</span>
                <input value={seriesNumber} placeholder="No." inputMode="numeric" onInput={(e) => setSeriesNumber((e.currentTarget as HTMLInputElement).value)} />
              </label>
            </div>
          )}
          {duplicate && (
            <p class="duplicate">{duplicate.status === 'wishlist' ? 'This title is already on your wishlist.' : `This title is already in your library as ${statusLabel(duplicate)}.`}</p>
          )}
          <p class="panel-question">Where does it go?</p>
          <div class="destinations">
            <button class="destination primary" onClick={() => add('wishlist')}><BookmarkIcon size={20} />Wishlist</button>
            <button class="destination" disabled={!allowRead} onClick={() => add('read')}><BookIcon size={20} />Reading</button>
            <button class="destination" disabled={!allowListen} onClick={() => add('listen')}><HeadphonesIcon size={20} />Listening</button>
          </div>
        </div>
      )}
    </main>
  );
}
