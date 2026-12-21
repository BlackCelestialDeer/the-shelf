import { useState } from 'preact/hooks';
import type { Book } from '../data/model';
import { save } from '../data/store';
import { BookForm, seriesFromForm, type BookFormValue } from '../ui/BookForm';
import { Sheet } from '../ui/Sheet';

export function EditSheet({ book, onClose }: { book: Book; onClose: () => void }) {
  const [value, setValue] = useState<BookFormValue>({
    title: book.title,
    author: book.author,
    format: book.format,
    seriesName: book.series?.name ?? '',
    seriesNumber: book.series?.number?.toString() ?? '',
    seriesTotal: book.series?.total?.toString() ?? '',
    coverUrl: book.cover.url,
  });
  const valid = value.title.trim() && (value.format || book.status === 'wishlist');
  const submit = () => {
    if (!valid) return;
    const coverChanged = value.coverUrl !== book.cover.url;
    save({
      ...book,
      title: value.title.trim(),
      author: value.author.trim(),
      format: value.format,
      series: seriesFromForm(value),
      cover: coverChanged ? { url: value.coverUrl, source: value.coverUrl ? 'own' : null } : book.cover,
      updatedAt: new Date().toISOString(),
    });
    onClose();
  };
  return (
    <Sheet label="Edit book" onClose={onClose}>
      <div class="sheet-bar">
        <button class="text-button" onClick={onClose}>Cancel</button>
        <h2>Edit</h2>
        <button class="text-button strong" disabled={!valid} onClick={submit}>Save</button>
      </div>
      <BookForm value={value} onChange={setValue} allowEither={book.status === 'wishlist'} />
    </Sheet>
  );
}
