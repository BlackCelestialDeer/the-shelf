import { useState } from 'preact/hooks';
import { startOver, useLibrary } from '../data/store';
import { CloseIcon } from '../ui/icons';
import { Confirm, Sheet } from '../ui/Sheet';

export function Settings({ onClose }: { onClose: () => void }) {
  const { books, saveError } = useLibrary();
  const [confirm, setConfirm] = useState(false);
  return (
    <Sheet label="Settings" onClose={onClose}>
      <div class="sheet-header">
        <h2>Settings</h2>
        <button class="round-button" aria-label="Close" onClick={onClose}><CloseIcon size={20} /></button>
      </div>
      <section class="settings-group">
        <h3>Saving</h3>
        <p>{saveError
          ? `This browser refused to save (${saveError}). Changes last only until the page closes.`
          : `${books.length} ${books.length === 1 ? 'book is' : 'books are'} saved on this device only. Saving to GitHub comes in a later version.`}</p>
      </section>
      <section class="settings-group">
        <h3>Appearance</h3>
        <p>Light or dark follows the setting of your iPhone.</p>
      </section>
      <section class="settings-group">
        <h3>Start over</h3>
        <p>Replaces everything on this device with the six starting books.</p>
        <button class="button destructive-text" onClick={() => setConfirm(true)}>Start over</button>
      </section>
      {confirm && (
        <Confirm
          title="Start over?"
          message="Every book on this device is replaced by the six starting books. This can't be undone."
          action="Start over"
          destructive
          onCancel={() => setConfirm(false)}
          onConfirm={() => { startOver(); setConfirm(false); onClose(); }}
        />
      )}
    </Sheet>
  );
}
