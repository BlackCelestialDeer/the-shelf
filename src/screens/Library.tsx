import { useMemo, useState } from 'preact/hooks';
import { finishedShelf, shelfTitle, sortShelf, stackLabel, statusLabel, type ShelfItem, type SortKey } from '../data/logic';
import type { Book } from '../data/model';
import { useLibrary } from '../data/store';
import { Cover } from '../ui/Cover';
import { ChevronDownIcon, FormatIcon, GearIcon, SortIcon } from '../ui/icons';
import { Menu } from '../ui/Sheet';
import { navigate } from '../ui/router';
import { StarRow } from '../ui/Stars';
import { takeLanding } from '../ui/shelfState';
import { Settings } from './Settings';

type Filter = 'all' | 'read' | 'listen';
const sortLabels: Record<SortKey, string> = { recent: 'Recent', rating: 'Rating', title: 'Title' };

// Kept for the session, so coming back from a book keeps the same view.
let lastFilter: Filter = 'all';
let lastSort: SortKey = 'recent';

function chunk<T>(list: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

export function Library() {
  const { books } = useLibrary();
  const [filter, setFilterState] = useState<Filter>(lastFilter);
  const [sort, setSortState] = useState<SortKey>(lastSort);
  const [sortOpen, setSortOpen] = useState(false);
  const [stoppedOpen, setStoppedOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [landing] = useState(takeLanding);

  const setFilter = (f: Filter) => { lastFilter = f; setFilterState(f); };
  const setSort = (s: SortKey) => { lastSort = s; setSortState(s); setSortOpen(false); };

  const visible = books.filter((b) => filter === 'all' || b.format === filter);
  // Most recently started first; books started the same day keep the order they were added in.
  const active = visible
    .map((b, i) => ({ b, i }))
    .filter(({ b }) => b.status === 'active')
    .sort((x, y) => (y.b.started ?? y.b.added).localeCompare(x.b.started ?? x.b.added) || x.i - y.i)
    .map(({ b }) => b);
  const finished = useMemo(() => sortShelf(finishedShelf(visible), sort), [books, filter, sort]);
  const stopped = visible.filter((b) => b.status === 'stopped');

  return (
    <main class="screen with-nav">
      <header class="screen-header">
        <h1>Library</h1>
        <button class="round-button" aria-label="Settings" onClick={() => setSettingsOpen(true)}><GearIcon /></button>
      </header>

      <div class="controls">
        <div class="segmented" role="radiogroup" aria-label="Show">
          {(['all', 'read', 'listen'] as Filter[]).map((f) => (
            <button key={f} role="radio" aria-checked={filter === f} class={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : f === 'read' ? 'Read' : 'Listen'}
            </button>
          ))}
        </div>
        <div class="menu-anchor">
          <button class="text-button" aria-haspopup="menu" aria-expanded={sortOpen} onClick={() => setSortOpen(!sortOpen)}>
            <SortIcon size={18} /> {sortLabels[sort]}
            <span class="visually-hidden">, change sorting</span>
          </button>
          {sortOpen && (
            <Menu align="right" value={sort} onPick={setSort} onClose={() => setSortOpen(false)}
              options={(Object.keys(sortLabels) as SortKey[]).map((k) => ({ value: k, label: sortLabels[k] }))} />
          )}
        </div>
      </div>

      {active.length > 0 ? (
        <section aria-label="Reading and listening" class="active-shelf">
          <div class={`active-scroll ${active.length > 2 ? 'scrolls' : ''}`}>
            <div class="active-track">
            {active.map((b) => (
              <a key={b.id} href={`#/book/${b.id}`} class="active-item" onClick={(e) => { e.preventDefault(); navigate(`#/book/${b.id}`); }}>
                <div class="active-cover">
                  <Cover url={b.cover.url} title={b.title} author={b.author} format={b.format} width={156} class={landing === b.id ? 'landing' : ''} decorative />
                </div>
                <div class="item-text">
                  <p class="item-title">{b.title}</p>
                  <p class="item-author">{b.author}</p>
                  <p class="item-status"><FormatIcon of={b.format} size={18} /> {statusLabel(b)}</p>
                </div>
              </a>
            ))}
            </div>
          </div>
        </section>
      ) : (
        <p class="empty-line">{filter === 'all' ? 'Nothing on the go. Start a book from your wishlist.' : `Nothing to ${filter === 'read' ? 'read' : 'listen to'} right now.`}</p>
      )}

      {finished.length > 0 && (
        <section aria-labelledby="finished-heading">
          <h2 id="finished-heading" class="section-title">Finished</h2>
          {chunk(finished, 3).map((row, i) => (
            <div class="grid-shelf three" key={i}>
              <div class="grid-row">
                {row.map((item) => <FinishedItem key={item.front.id} item={item} landing={landing} />)}
              </div>
            </div>
          ))}
        </section>
      )}

      {stopped.length > 0 && (
        <section class="stopped">
          <button class="disclosure" aria-expanded={stoppedOpen} onClick={() => setStoppedOpen(!stoppedOpen)}>
            <span>Stopped</span>
            <span class="disclosure-count">{stopped.length}</span>
            <ChevronDownIcon size={18} class={stoppedOpen ? 'flip' : ''} />
          </button>
          {stoppedOpen && (
            <ul class="list">
              {stopped.map((b) => <StoppedRow key={b.id} book={b} />)}
            </ul>
          )}
        </section>
      )}

      {settingsOpen && <Settings onClose={() => setSettingsOpen(false)} />}
    </main>
  );
}

function FinishedItem({ item, landing }: { item: ShelfItem; landing: string | null }) {
  const b = item.front;
  const open = (e: Event) => { e.preventDefault(); navigate(`#/book/${b.id}`); };
  const label = item.isStack ? `${shelfTitle(item)}, ${stackLabel(item)}` : `${b.title} by ${b.author}`;
  return (
    <div class="grid-item">
      <a href={`#/book/${b.id}`} class="grid-cover-link" onClick={open} aria-label={label}>
        <div class={`grid-cover ${item.isStack ? 'stack' : ''} ${b.format === 'listen' ? 'is-square' : ''}`}>
          <Cover url={b.cover.url} title={b.title} author={b.author} format={b.format} width="100%" class={landing === b.id ? 'landing' : ''} decorative />
        </div>
      </a>
      <div class="item-text small">
        <a href={`#/book/${b.id}`} onClick={open} class="item-title" tabIndex={-1}>{shelfTitle(item)}</a>
        <p class="item-author">{item.isStack ? stackLabel(item) : b.author}</p>
        {item.rating != null || item.isStack ? (
          <div class="item-stars"><StarRow rating={item.rating} size={15} /></div>
        ) : (
          <button class="rate-it" onClick={() => navigate(`#/finish/${b.id}`)}>
            <StarRow rating={null} size={15} /> <span>Rate it</span>
          </button>
        )}
      </div>
    </div>
  );
}

function StoppedRow({ book }: { book: Book }) {
  return (
    <li>
      <a href={`#/book/${book.id}`} class="list-row" onClick={(e) => { e.preventDefault(); navigate(`#/book/${book.id}`); }}>
        <Cover url={book.cover.url} title={book.title} format={book.format} width={44} decorative />
        <span class="list-text">
          <span class="list-title">{book.title}</span>
          <span class="list-sub">{book.author}</span>
        </span>
      </a>
    </li>
  );
}
