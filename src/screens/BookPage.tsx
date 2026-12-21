import { useEffect, useRef, useState } from 'preact/hooks';
import { seriesVolumes, statusLabel, withStatus } from '../data/logic';
import type { Book, Format, Status } from '../data/model';
import { getBook, remove, save, useLibrary } from '../data/store';
import { Artwork } from '../ui/Artwork';
import { Cover } from '../ui/Cover';
import { BookIcon, CheckIcon, ChevronDownIcon, ChevronLeftIcon, FormatIcon, HeadphonesIcon, MoreIcon, PlusIcon } from '../ui/icons';
import { goBack, navigate } from '../ui/router';
import { Confirm, Menu } from '../ui/Sheet';
import { StarRow } from '../ui/Stars';
import { EditSheet } from './EditSheet';

type StatusChoice = Status | 'finish';

export function BookPage({ id }: { id: string }) {
  const { books, ready } = useLibrary();
  const book = getBook(id);
  const [statusOpen, setStatusOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (!book) {
    return (
      <main class="screen">
        <p class="empty-line">{ready ? 'This book is no longer in your library.' : ''}</p>
        {ready && <button class="button" onClick={() => navigate('#/', { replace: true })}>Go to the library</button>}
      </main>
    );
  }

  const start = (format: Format) => save(withStatus(book, 'active', format));
  const pickStatus = (choice: StatusChoice) => {
    setStatusOpen(false);
    if (choice === 'finish') navigate(`#/finish/${book.id}`);
    else if (choice !== book.status) save(withStatus(book, choice));
  };

  const statusOptions: { value: StatusChoice; label: string }[] = [
    { value: 'wishlist', label: 'Wishlist' },
    { value: 'active', label: book.format === 'listen' ? 'Listening' : 'Reading' },
    { value: book.status === 'finished' ? 'finished' : 'finish', label: 'Finished' },
    { value: 'stopped', label: 'Stopped' },
  ];

  return (
    <main class="book-page">
      <Artwork url={book.cover.url} />
      <div class="book-content">
        <div class="book-top">
          <button class="glass-round" aria-label="Back" onClick={() => goBack()}><ChevronLeftIcon /></button>
          <div class="menu-anchor">
            <button class="glass-round" aria-label="More options" aria-haspopup="menu" aria-expanded={moreOpen} onClick={() => setMoreOpen(!moreOpen)}><MoreIcon /></button>
            {moreOpen && (
              <Menu align="right" onClose={() => setMoreOpen(false)}
                options={[{ value: 'edit', label: 'Edit' }, { value: 'delete', label: 'Delete' }]}
                onPick={(v) => { setMoreOpen(false); if (v === 'edit') setEditing(true); else setDeleting(true); }} />
            )}
          </div>
        </div>

        <div class="book-cover">
          <Cover url={book.cover.url} title={book.title} author={book.author} format={book.format} width={book.format === 'listen' ? 236 : 180} class="big-cover" />
        </div>
        <h1 class="book-title">{book.title}</h1>
        <p class="book-author">{book.author}</p>

        <div class="book-actions">
          {book.status === 'wishlist' ? (
            <>
              <button class={`action ${book.format !== 'listen' ? 'primary' : ''}`} onClick={() => start('read')}><BookIcon size={20} />Start reading</button>
              <button class={`action ${book.format === 'listen' ? 'primary' : ''}`} onClick={() => start('listen')}><HeadphonesIcon size={20} />Start listening</button>
            </>
          ) : (
            <>
              <div class="menu-anchor grow">
                <button class="action" aria-haspopup="menu" aria-expanded={statusOpen} onClick={() => setStatusOpen(!statusOpen)}>
                  <span>{statusLabel(book)}</span><ChevronDownIcon size={18} />
                  <span class="visually-hidden">, change status</span>
                </button>
                {statusOpen && <Menu value={book.status === 'finished' ? 'finished' : book.status} options={statusOptions} onPick={pickStatus} onClose={() => setStatusOpen(false)} />}
              </div>
              {book.status === 'active' && (
                <button class="action primary" onClick={() => navigate(`#/finish/${book.id}`)}><CheckIcon size={20} />Finish book</button>
              )}
              {book.status === 'finished' && (
                <button class="action primary" onClick={() => navigate(`#/finish/${book.id}`)} aria-label={book.rating == null ? 'Rate it' : `Rated ${book.rating} stars, change rating`}>
                  {book.rating == null ? 'Rate it' : <StarRow rating={book.rating} size={16} gap={2} />}
                </button>
              )}
              {book.status === 'stopped' && (
                <button class="action primary" onClick={() => save(withStatus(book, 'active'))}>
                  <FormatIcon of={book.format} size={20} />{book.format === 'listen' ? 'Listen again' : 'Read again'}
                </button>
              )}
            </>
          )}
        </div>

        {book.series && <SeriesCard books={books} book={book} />}
        {book.format === 'listen' && (
          <InlineField label="Add the narrator" value={book.narrator ?? ''} placeholder="Narrator"
            onSave={(v) => save({ ...book, narrator: v.trim() || null, updatedAt: new Date().toISOString() })} />
        )}
        <NoteField book={book} />
      </div>

      {editing && <EditSheet book={book} onClose={() => setEditing(false)} />}
      {deleting && (
        <Confirm title={`Delete ${book.title}?`} message="It is removed from your library." action="Delete" destructive
          onCancel={() => setDeleting(false)}
          onConfirm={() => { remove(book); setDeleting(false); goBack(); }} />
      )}
    </main>
  );
}

function SeriesCard({ books, book }: { books: Book[]; book: Book }) {
  const s = book.series!;
  const volumes = seriesVolumes(books, book);
  const position = s.number != null ? (s.total ? `${s.number} of ${s.total}` : `Book ${s.number}`) : '';
  return (
    <section class="glass-card series-card" aria-label={`Series: ${s.name}`}>
      <div class="series-head">
        <h2>{s.name}</h2>
        {position && <span>{position}</span>}
      </div>
      <div class="series-row">
        {volumes.map((v, i) => {
          if (!v.book) {
            return (
              <div class="volume" key={`n${v.number}`}>
                <div class="volume-placeholder" role="img" aria-label={`Book ${v.number}, not in your library`}>{v.number}</div>
                <div class="volume-mark" />
              </div>
            );
          }
          const b = v.book;
          const current = b.id === book.id;
          return (
            <a key={b.id ?? i} href={`#/book/${b.id}`} class={`volume ${current ? 'current' : ''}`} aria-current={current ? 'page' : undefined}
              aria-label={`${b.title}, ${statusLabel(b)}`}
              onClick={(e) => { e.preventDefault(); if (!current) navigate(`#/book/${b.id}`, { replace: true }); }}>
              <Cover url={b.cover.url} title={b.title} format={b.format} width={54} decorative />
              <div class="volume-mark">
                {b.status === 'finished' && <CheckIcon size={16} strokeWidth={2.4} />}
                {b.status === 'active' && <FormatIcon of={b.format} size={16} strokeWidth={2} />}
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}

function InlineField({ label, value, placeholder, onSave }: { label: string; value: string; placeholder: string; onSave: (v: string) => void }) {
  const [open, setOpen] = useState(!!value);
  const [text, setText] = useState(value);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { setText(value); if (value) setOpen(true); }, [value]);
  if (!open) {
    return (
      <button class="glass-row" onClick={() => { setOpen(true); setTimeout(() => ref.current?.focus(), 0); }}>
        <span>{label}</span><PlusIcon size={20} />
      </button>
    );
  }
  return (
    <label class="glass-field">
      <span class="glass-field-label">{placeholder}</span>
      <input ref={ref} value={text} placeholder={placeholder}
        onInput={(e) => setText((e.currentTarget as HTMLInputElement).value)}
        onBlur={() => { if (text !== value) onSave(text); if (!text.trim()) setOpen(false); }} />
    </label>
  );
}

function NoteField({ book }: { book: Book }) {
  const [open, setOpen] = useState(!!book.note);
  const [text, setText] = useState(book.note);
  const ref = useRef<HTMLTextAreaElement>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => { setText(book.note); }, [book.id]);

  const commit = (value: string) => {
    const current = getBook(book.id);
    if (current && current.note !== value) save({ ...current, note: value, updatedAt: new Date().toISOString() });
  };
  const resize = () => {
    const el = ref.current;
    if (el) { el.style.height = 'auto'; el.style.height = `${el.scrollHeight}px`; }
  };
  useEffect(resize, [open, text]);

  return (
    <div class="note">
      {open ? (
        <label class="glass-field">
          <span class="glass-field-label">Note</span>
          <textarea ref={ref} value={text} rows={2} placeholder="What do you want to remember?"
            onInput={(e) => {
              const v = (e.currentTarget as HTMLTextAreaElement).value;
              setText(v);
              clearTimeout(timer.current);
              timer.current = window.setTimeout(() => commit(v), 600);
            }}
            onBlur={() => { clearTimeout(timer.current); commit(text); if (!text.trim()) setOpen(false); }} />
        </label>
      ) : (
        <button class="glass-row" onClick={() => { setOpen(true); setTimeout(() => ref.current?.focus(), 0); }}>
          <span>Add a note</span><PlusIcon size={20} />
        </button>
      )}
      <p class="note-hint">Notes are public</p>
    </div>
  );
}
