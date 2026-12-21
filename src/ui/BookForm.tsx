import { useState } from 'preact/hooks';
import type { Format } from '../data/model';
import { Cover } from './Cover';
import { scaleImage } from './image';

export interface BookFormValue {
  title: string;
  author: string;
  format: Format | null;
  seriesName: string;
  seriesNumber: string;
  seriesTotal: string;
  coverUrl: string | null;
}

/** Title, author, format, series and cover. Shared by "Add it yourself" and Edit. */
export function BookForm({ value, onChange, allowEither, showTotal = true }: {
  value: BookFormValue; onChange: (v: BookFormValue) => void; allowEither: boolean; showTotal?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<BookFormValue>) => onChange({ ...value, ...patch });
  const formats: { v: Format | null; label: string }[] = [
    { v: 'read', label: 'Book' },
    { v: 'listen', label: 'Audiobook' },
    ...(allowEither ? [{ v: null, label: 'Either' }] : []),
  ];
  return (
    <div class="form">
      <div class="form-group">
        <label class="form-row">
          <span>Title</span>
          <input value={value.title} onInput={(e) => set({ title: (e.currentTarget as HTMLInputElement).value })} autocomplete="off" />
        </label>
        <label class="form-row">
          <span>Author</span>
          <input value={value.author} onInput={(e) => set({ author: (e.currentTarget as HTMLInputElement).value })} autocomplete="off" />
        </label>
      </div>

      <div class="segmented full" role="radiogroup" aria-label="Format">
        {formats.map((f) => (
          <button type="button" key={String(f.v)} role="radio" aria-checked={value.format === f.v} class={value.format === f.v ? 'on' : ''} onClick={() => set({ format: f.v })}>{f.label}</button>
        ))}
      </div>

      <div class="form-group">
        <label class="form-row">
          <span>Series</span>
          <input value={value.seriesName} placeholder="Optional" onInput={(e) => set({ seriesName: (e.currentTarget as HTMLInputElement).value })} autocomplete="off" />
        </label>
        <label class="form-row">
          <span>Number</span>
          <input value={value.seriesNumber} inputMode="numeric" placeholder="Optional" onInput={(e) => set({ seriesNumber: (e.currentTarget as HTMLInputElement).value })} />
        </label>
        {showTotal && (
          <label class="form-row">
            <span>Books in series</span>
            <input value={value.seriesTotal} inputMode="numeric" placeholder="Optional" onInput={(e) => set({ seriesTotal: (e.currentTarget as HTMLInputElement).value })} />
          </label>
        )}
      </div>

      <div class="form-cover">
        <Cover url={value.coverUrl} title={value.title || 'No title'} format={value.format} width={value.format === 'listen' ? 72 : 60} />
        <div class="form-cover-buttons">
          <label class="button small">
            {busy ? 'Loading' : value.coverUrl ? 'Choose another image' : 'Choose a cover image'}
            <input type="file" accept="image/*" class="visually-hidden" onChange={async (e) => {
              const file = (e.currentTarget as HTMLInputElement).files?.[0];
              if (!file) return;
              setBusy(true);
              try { set({ coverUrl: await scaleImage(file) }); } finally { setBusy(false); }
            }} />
          </label>
          {value.coverUrl && <button type="button" class="text-button destructive-text" onClick={() => set({ coverUrl: null })}>Remove cover</button>}
        </div>
      </div>
    </div>
  );
}

function num(s: string): number | null {
  const n = Number(s.trim());
  return s.trim() && Number.isFinite(n) && n > 0 ? n : null;
}

export function seriesFromForm(v: BookFormValue) {
  const name = v.seriesName.trim();
  return name ? { name, number: num(v.seriesNumber), total: num(v.seriesTotal) } : null;
}
