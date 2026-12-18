import type { RequestMethod } from './types';

export interface JsonResponse<T> {
  data: T;
  method: RequestMethod;
  fetchRefused: boolean;
}

export class HttpError extends Error {
  constructor(public status: number) {
    super(`The server answered ${status}`);
  }
}

const TIMEOUT_MS = 12000;
let jsonpCounter = 0;

/**
 * Loads JSON with a normal browser request. When the browser refuses it
 * (network or cross-origin error), optionally retries with a script callback.
 */
export async function getJson<T>(url: string, opts: { jsonpParam?: string; preferJsonp?: boolean } = {}): Promise<JsonResponse<T>> {
  if (opts.preferJsonp && opts.jsonpParam) {
    return { data: await jsonp<T>(url, opts.jsonpParam), method: 'jsonp', fetchRefused: true };
  }
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) throw new HttpError(res.status);
    return { data: (await res.json()) as T, method: 'fetch', fetchRefused: false };
  } catch (err) {
    // An HTTP status means the request itself was allowed: don't retry another way.
    if (err instanceof HttpError || !opts.jsonpParam) throw err;
    return { data: await jsonp<T>(url, opts.jsonpParam), method: 'jsonp', fetchRefused: true };
  }
}

function jsonp<T>(url: string, param: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const name = `theShelfJsonp${Date.now()}_${jsonpCounter++}`;
    const script = document.createElement('script');
    const w = window as unknown as Record<string, unknown>;
    const cleanup = () => {
      clearTimeout(timer);
      delete w[name];
      script.remove();
    };
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error('The script callback timed out'));
    }, TIMEOUT_MS);
    w[name] = (data: T) => {
      cleanup();
      resolve(data);
    };
    script.onerror = () => {
      cleanup();
      reject(new Error('The script callback was refused'));
    };
    script.src = `${url}${url.includes('?') ? '&' : '?'}${param}=${name}`;
    document.head.appendChild(script);
  });
}

/** Runs tasks one at a time with a minimum gap, to stay inside rate limits. */
export function createQueue(minGapMs: number) {
  let last = 0;
  let chain: Promise<unknown> = Promise.resolve();
  return function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = chain.then(async () => {
      const wait = last + minGapMs - Date.now();
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      last = Date.now();
      return task();
    });
    chain = run.catch(() => undefined);
    return run;
  };
}
