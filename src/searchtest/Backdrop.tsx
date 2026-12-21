import { useEffect, useRef, useState } from 'preact/hooks';

export interface BackdropBook {
  title: string;
  author: string;
  src: string;
}

/**
 * The book page background from PLAN.md: the cover enlarged to fill the screen,
 * blurred by about 50 px, under a dark layer of about 50 percent. Text is white.
 */
export function Backdrop({ book, onClose }: { book: BackdropBook; onClose: () => void }) {
  const [boost, setBoost] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => { document.body.style.overflow = prev; };
  }, []);

  return (
    <div class="backdrop" role="dialog" aria-modal="true" aria-label={`Book page background for ${book.title}`}>
      <div class="backdrop-art" aria-hidden="true">
        <img src={book.src} alt="" class={boost ? 'boosted' : ''} />
        <div class="backdrop-dim" />
      </div>
      <div class="backdrop-content">
        <div class="backdrop-top">
          <button ref={closeRef} class="glass-round" aria-label="Close" onClick={onClose}>
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
        </div>
        <div class="backdrop-cover">
          <img src={book.src} alt={`Cover of ${book.title}`} />
        </div>
        <h1 class="backdrop-title">{book.title}</h1>
        <p class="backdrop-author">{book.author}</p>
        <div class="backdrop-bottom">
          <p class="backdrop-label" id="boost-label">Colour boost, for judging</p>
          <div class="glass-segmented" role="radiogroup" aria-labelledby="boost-label">
            <button role="radio" aria-checked={!boost} class={!boost ? 'on' : ''} onClick={() => setBoost(false)}>As planned</button>
            <button role="radio" aria-checked={boost} class={boost ? 'on' : ''} onClick={() => setBoost(true)}>Boosted</button>
          </div>
        </div>
      </div>
    </div>
  );
}
