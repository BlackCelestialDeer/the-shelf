import { useEffect } from 'preact/hooks';
import { useLibrary } from './data/store';
import { AddBook } from './screens/AddBook';
import { BookPage } from './screens/BookPage';
import { Finish } from './screens/Finish';
import { Library } from './screens/Library';
import { Wishlist } from './screens/Wishlist';
import { BookmarkIcon, PlusIcon, ShelfIcon } from './ui/icons';
import { navigate, useRoute } from './ui/router';

export function App() {
  const route = useRoute();
  const { ready } = useLibrary();
  const withNav = route.name === 'library' || route.name === 'wishlist';

  // Book pages and the finish moment have artwork behind the status bar.
  useEffect(() => {
    document.documentElement.classList.toggle('on-art', route.name === 'book' || route.name === 'finish');
  }, [route.name]);

  if (!ready) return <div class="loading" aria-busy="true" />;

  return (
    <>
      {route.name === 'library' && <Library />}
      {route.name === 'wishlist' && <Wishlist />}
      {route.name === 'book' && <BookPage key={route.id} id={route.id} />}
      {route.name === 'finish' && <Finish key={route.id} id={route.id} />}
      {route.name === 'add' && <AddBook initialQuery={route.query} />}
      {withNav && (
        <nav class="tab-bar" aria-label="Main">
          <div class="tabs">
            <a href="#/" class={`tab ${route.name === 'library' ? 'on' : ''}`} aria-current={route.name === 'library' ? 'page' : undefined}
              onClick={(e) => { e.preventDefault(); if (route.name !== 'library') navigate('#/', { replace: true }); }}>
              <ShelfIcon size={20} />Library
            </a>
            <a href="#/wishlist" class={`tab ${route.name === 'wishlist' ? 'on' : ''}`} aria-current={route.name === 'wishlist' ? 'page' : undefined}
              onClick={(e) => { e.preventDefault(); if (route.name !== 'wishlist') navigate('#/wishlist', { replace: true }); }}>
              <BookmarkIcon size={20} />Wishlist
            </a>
          </div>
          <button class="fab" aria-label="Add a book" onClick={() => navigate('#/add')}><PlusIcon size={26} /></button>
        </nav>
      )}
    </>
  );
}
