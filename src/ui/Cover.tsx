import { useEffect, useState } from 'preact/hooks';
import type { Format } from '../data/model';

interface Props {
  url: string | null;
  title: string;
  author?: string;
  format: Format | null;
  /** Width in px. Height follows the format: square for audiobooks, tall for books. */
  width: number | string;
  class?: string;
  decorative?: boolean;
}

/** The smaller Apple address, for when the enlarged one fails. */
export function coverFallback(url: string): string | null {
  if (/mzstatic\.com/.test(url) && !/\/100x100bb\.jpg$/.test(url)) return url.replace(/\/\d+x\d+[a-z]*\.(jpg|jpeg|png|webp)$/i, '/100x100bb.jpg');
  if (/covers\.openlibrary\.org.*-L\.jpg/.test(url)) return url.replace('-L.jpg', '-M.jpg');
  return null;
}

export function Cover({ url, title, author, format, width, class: cls = '', decorative }: Props) {
  const [src, setSrc] = useState(url);
  const [failed, setFailed] = useState(false);
  useEffect(() => { setSrc(url); setFailed(false); }, [url]);

  const shape = format === 'listen' ? 'square' : 'tall';
  const style = { width: typeof width === 'number' ? `${width}px` : width };
  const label = decorative ? undefined : `Cover of ${title}`;

  if (!src || failed) {
    // No artwork: a calm neutral card with the title. Never a made-up picture.
    return (
      <div class={`cover cover-${shape} cover-blank ${cls}`} style={style} role={decorative ? undefined : 'img'} aria-label={label} aria-hidden={decorative ? 'true' : undefined}>
        <span class="cover-blank-inner">
          <span class="cover-blank-title">{title}</span>
          {author && <span class="cover-blank-author">{author}</span>}
        </span>
      </div>
    );
  }
  return (
    <img
      class={`cover cover-${shape} ${cls}`}
      style={style}
      src={src}
      alt={decorative ? '' : label}
      decoding="async"
      onError={() => {
        const fb = coverFallback(src);
        if (fb && fb !== src) setSrc(fb);
        else setFailed(true);
      }}
    />
  );
}
