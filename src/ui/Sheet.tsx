import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';

/** A modal panel that slides up from the bottom. */
export function Sheet({ label, onClose, children }: { label: string; onClose: () => void; children: ComponentChildren }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    return () => { document.body.style.overflow = prev; };
  }, []);
  return (
    <div class="sheet-layer">
      <div class="sheet-scrim" onClick={onClose} />
      <div class="sheet" role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} ref={ref}>
        {children}
      </div>
    </div>
  );
}

/** A confirmation in the middle of the screen. */
export function Confirm({ title, message, action, destructive, onConfirm, onCancel }: {
  title: string; message: string; action: string; destructive?: boolean; onConfirm: () => void; onCancel: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  return (
    <div class="sheet-layer center">
      <div class="sheet-scrim" onClick={onCancel} />
      <div class="alert" role="alertdialog" aria-modal="true" aria-labelledby="alert-title" aria-describedby="alert-message">
        <h2 id="alert-title">{title}</h2>
        <p id="alert-message">{message}</p>
        <div class="alert-buttons">
          <button ref={ref} class="alert-button" onClick={onCancel}>Cancel</button>
          <button class={`alert-button strong ${destructive ? 'destructive' : ''}`} onClick={onConfirm}>{action}</button>
        </div>
      </div>
    </div>
  );
}

/** A small menu that opens under its button. */
export function Menu<T extends string>({ options, value, onPick, onClose, align = 'left', dark }: {
  options: { value: T; label: string; disabled?: boolean }[];
  value?: T;
  onPick: (v: T) => void;
  onClose: () => void;
  align?: 'left' | 'right';
  dark?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) onClose(); };
    setTimeout(() => addEventListener('pointerdown', close), 0);
    (ref.current?.querySelector('button') as HTMLButtonElement | null)?.focus();
    return () => removeEventListener('pointerdown', close);
  }, []);
  return (
    <div ref={ref} class={`menu menu-${align} ${dark ? 'menu-on-art' : ''}`} role="menu">
      {options.map((o) => (
        <button key={o.value} role="menuitemradio" aria-checked={o.value === value} class={o.value === value ? 'on' : ''} disabled={o.disabled} onClick={() => onPick(o.value)}>
          <span>{o.label}</span>
          {o.value === value && <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>}
        </button>
      ))}
    </div>
  );
}
