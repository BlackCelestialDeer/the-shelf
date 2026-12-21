import { useEffect, useState } from 'preact/hooks';

export type Route =
  | { name: 'library' }
  | { name: 'wishlist' }
  | { name: 'book'; id: string }
  | { name: 'finish'; id: string }
  | { name: 'add'; query: string };

export function parseRoute(hash: string): Route {
  const [path, qs] = hash.replace(/^#/, '').split('?');
  const parts = path.split('/').filter(Boolean);
  if (parts[0] === 'wishlist') return { name: 'wishlist' };
  if (parts[0] === 'book' && parts[1]) return { name: 'book', id: parts[1] };
  if (parts[0] === 'finish' && parts[1]) return { name: 'finish', id: parts[1] };
  if (parts[0] === 'add') return { name: 'add', query: new URLSearchParams(qs ?? '').get('q') ?? '' };
  return { name: 'library' };
}

const ROUTE_EVENT = 'the-shelf:route';

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(location.hash));
  useEffect(() => {
    const update = () => setRoute(parseRoute(location.hash));
    const events = ['hashchange', 'popstate', ROUTE_EVENT];
    for (const e of events) addEventListener(e, update);
    return () => { for (const e of events) removeEventListener(e, update); };
  }, []);
  return route;
}

let depth = Number(sessionStorage.getItem('the-shelf:depth') ?? 0);
function setDepth(n: number) {
  depth = Math.max(0, n);
  sessionStorage.setItem('the-shelf:depth', String(depth));
}
addEventListener('popstate', () => setDepth(depth - 1));

/** Goes to a screen. With replace, the current screen is not kept in the history. */
export function navigate(hash: string, opts: { replace?: boolean } = {}) {
  if (opts.replace) history.replaceState(null, '', hash);
  else {
    history.pushState(null, '', hash);
    setDepth(depth + 1);
  }
  dispatchEvent(new Event(ROUTE_EVENT));
  window.scrollTo(0, 0);
}

/** Back within the app, or to the library when the page was opened directly. */
export function goBack(fallback = '#/') {
  if (depth > 0) history.back();
  else navigate(fallback, { replace: true });
}
