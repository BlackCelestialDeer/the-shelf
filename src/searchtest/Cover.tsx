import { useState } from 'preact/hooks';
import type { CoverInfo } from './jobs';

interface Props {
  url: string;
  fallbackUrl: string | null;
  alt: string;
  class?: string;
  onInfo?: (info: CoverInfo) => void;
  onLoadedSrc?: (src: string) => void;
}

/** A real cover image. Falls back to the original address when the enlarged one fails. */
export function Cover({ url, fallbackUrl, alt, class: cls, onInfo, onLoadedSrc }: Props) {
  const [src, setSrc] = useState(url);
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <div class={`cover cover-missing ${cls ?? ''}`} role="img" aria-label={`${alt}: cover failed to load`}>No cover</div>;
  }
  return (
    <img
      class={`cover ${cls ?? ''}`}
      src={src}
      alt={alt}
      decoding="async"
      onLoad={(e) => {
        const img = e.currentTarget as HTMLImageElement;
        onInfo?.({ width: img.naturalWidth, height: img.naturalHeight, usedFallback: src !== url, failed: false });
        onLoadedSrc?.(src);
      }}
      onError={() => {
        if (fallbackUrl && src !== fallbackUrl) {
          setSrc(fallbackUrl);
        } else {
          setFailed(true);
          onInfo?.({ width: 0, height: 0, usedFallback: src !== url, failed: true });
        }
      }}
    />
  );
}
