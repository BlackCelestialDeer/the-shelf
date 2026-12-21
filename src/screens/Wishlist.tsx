import { useLibrary } from '../data/store';
import { Cover } from '../ui/Cover';
import { PlusIcon } from '../ui/icons';
import { navigate } from '../ui/router';

export function Wishlist() {
  const { books } = useLibrary();
  // In the order they were added, so a new wish lands next to "Add a book".
  const wishlist = books.filter((b) => b.status === 'wishlist');
  const cells: ({ kind: 'book'; id: string } | { kind: 'add' })[] = [...wishlist.map((b) => ({ kind: 'book' as const, id: b.id })), { kind: 'add' }];
  const rows: (typeof cells)[] = [];
  for (let i = 0; i < cells.length; i += 2) rows.push(cells.slice(i, i + 2));

  return (
    <main class="screen with-nav">
      <header class="screen-header">
        <h1>Wishlist</h1>
      </header>
      {rows.map((row, i) => (
        <div class="grid-shelf two" key={i}>
          <div class="grid-row">
            {row.map((cell) => {
              if (cell.kind === 'add') {
                return (
                  <div class="grid-item" key="add">
                    <button class="add-tile" onClick={() => navigate('#/add')}>
                      <PlusIcon size={24} />
                      <span>Add a book</span>
                    </button>
                  </div>
                );
              }
              const b = wishlist.find((w) => w.id === cell.id)!;
              const open = (e: Event) => { e.preventDefault(); navigate(`#/book/${b.id}`); };
              return (
                <div class="grid-item" key={b.id}>
                  <a href={`#/book/${b.id}`} class="grid-cover-link" onClick={open} aria-label={`${b.title} by ${b.author}`}>
                    <div class={`grid-cover ${b.format === 'listen' ? 'is-square' : ''}`}>
                      <Cover url={b.cover.url} title={b.title} author={b.author} format={b.format} width="100%" decorative />
                    </div>
                  </a>
                  <div class="item-text">
                    <a href={`#/book/${b.id}`} onClick={open} class="item-title" tabIndex={-1}>{b.title}</a>
                    <p class="item-author">{b.author}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </main>
  );
}
