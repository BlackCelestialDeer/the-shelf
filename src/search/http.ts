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
export async function getJson<T>(url: string, opts: { jsonpParam?: string; signal?: AbortSignal } = {}): Promise<JsonResponse<T>> {
  try {
    const signals = [AbortSignal.timeout(TIMEOUT_MS), ...(opts.signal ? [opts.signal] : [])];
    const res = await fetch(url, { signal: AbortSignal.any(signals) });
    if (!res.ok) throw new HttpError(res.status);
    return { data: (await res.json()) as T, method: 'fetch', fetchRefused: false };
  } catch (err) {
    // An HTTP status means the request itself was allowed: don't retry another way.
    if (err instanceof HttpError || !opts.jsonpParam || opts.signal?.aborted) throw err;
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

