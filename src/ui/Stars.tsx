import { ratingFromPosition, ratingLabel } from '../data/logic';

function Star({ fill, size }: { fill: 0 | 0.5 | 1; size: number }) {
  const id = `half-${size}`;
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none', display: 'block' }}>
      <defs>
        <clipPath id={id}><rect x="0" y="0" width="12" height="24" /></clipPath>
      </defs>
      <path class="star-outline" d="M12 2.8l2.75 5.9 6.45.75-4.78 4.4 1.27 6.38L12 17.05l-5.69 3.18 1.27-6.38-4.78-4.4 6.45-.75z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
      {fill > 0 && (
        <path d="M12 2.8l2.75 5.9 6.45.75-4.78 4.4 1.27 6.38L12 17.05l-5.69 3.18 1.27-6.38-4.78-4.4 6.45-.75z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" clip-path={fill === 0.5 ? `url(#${id})` : undefined} />
      )}
    </svg>
  );
}

function fills(rating: number | null): (0 | 0.5 | 1)[] {
  return [1, 2, 3, 4, 5].map((n) => {
    const r = rating ?? 0;
    return r >= n ? 1 : r >= n - 0.5 ? 0.5 : 0;
  });
}

/** Stars for display only. */
export function StarRow({ rating, size = 15, gap = 3 }: { rating: number | null; size?: number; gap?: number }) {
  return (
    <span class="stars" role="img" aria-label={ratingLabel(rating)} style={{ gap: `${gap}px` }}>
      {fills(rating).map((f, i) => <Star key={i} fill={f} size={size} />)}
    </span>
  );
}

/**
 * The rating control. Where you tap is the score: the left half of a star gives a half.
 * A hidden slider in steps of 0.5 makes it work with VoiceOver.
 */
export function RatingInput({ value, onChange, size = 40, gap = 18 }: { value: number | null; onChange: (v: number) => void; size?: number; gap?: number }) {
  // Every star sits centred in an equal slot, so the left half of a slot is the left half of its star.
  const slot = size + gap;
  const onPointer = (e: PointerEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    onChange(ratingFromPosition(e.clientX - rect.left, rect.width));
  };
  return (
    <div class="rating-input">
      <div class="rating-stars" onPointerDown={onPointer} aria-hidden="true">
        {fills(value).map((f, i) => (
          <span key={i} class="rating-slot" style={{ width: `${slot}px` }}><Star fill={f} size={size} /></span>
        ))}
      </div>
      <input
        class="visually-hidden"
        type="range"
        min="0.5"
        max="5"
        step="0.5"
        value={value ?? 0.5}
        aria-label="Rating"
        aria-valuetext={ratingLabel(value)}
        onInput={(e) => onChange(Number((e.currentTarget as HTMLInputElement).value))}
      />
    </div>
  );
}
