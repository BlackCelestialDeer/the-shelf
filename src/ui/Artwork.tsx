import { useEffect, useState } from 'preact/hooks';
import { coverFallback } from './Cover';

/** The mood behind a book: the cover itself, enlarged, blurred and darkened. */
export function Artwork({ url }: { url: string | null }) {
  const [src, setSrc] = useState(url);
  useEffect(() => setSrc(url), [url]);
  return (
    <div class="artwork" aria-hidden="true">
      {src && <img src={src} alt="" onError={() => setSrc(coverFallback(src))} />}
      <div class="artwork-dim" />
    </div>
  );
}
