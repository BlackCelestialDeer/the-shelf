import { useState } from 'preact/hooks';
import { nextVolume, ratingLabel, withStatus } from '../data/logic';
import type { Book, Tag } from '../data/model';
import { getBook, save, useLibrary } from '../data/store';
import { Artwork } from '../ui/Artwork';
import { Cover } from '../ui/Cover';
import { FormatIcon, PlusIcon } from '../ui/icons';
import { goBack, navigate } from '../ui/router';
import { RatingInput } from '../ui/Stars';
import { setLanding } from '../ui/shelfState';

const tagLabels: Record<Tag, string> = { world: 'World', characters: 'Characters', story: 'Story', narrator: 'Narrator' };

export function Finish({ id }: { id: string }) {
  const { books, ready } = useLibrary();
  const book = getBook(id);
  const [rating, setRating] = useState<number | null>(book?.rating ?? null);
  const [tags, setTags] = useState<Tag[]>(book?.tags ?? []);

  if (!book) {
    return <main class="screen">{ready && <p class="empty-line">This book is no longer in your library.</p>}</main>;
  }

  const wasFinished = book.status === 'finished';
  const tagOptions: Tag[] = book.format === 'listen' ? ['world', 'characters', 'story', 'narrator'] : ['world', 'characters', 'story'];
  const next = nextVolume(books, book);
  const nextNumber = book.series?.number != null ? book.series.number + 1 : null;
  const seriesDone = book.series?.total != null && nextNumber != null && nextNumber > book.series.total;

  const shelve = (withRating: boolean): Book => {
    const current = getBook(book.id) ?? book;
    const finished = withStatus(current, 'finished');
    const saved = { ...finished, rating: withRating ? rating : current.rating, tags: withRating ? tags : current.tags };
    save(saved);
    setLanding(saved.id);
    return saved;
  };

  const putOnShelf = () => { shelve(true); navigate('#/', { replace: true }); };
  const later = () => {
    if (wasFinished) goBack();
    else { shelve(false); navigate('#/', { replace: true }); }
  };
  const startNext = () => {
    shelve(true);
    if (next) save(withStatus(next, 'active', book.format));
    navigate('#/', { replace: true });
  };
  const addNext = () => {
    shelve(true);
    navigate(`#/add?q=${encodeURIComponent(book.series!.name)}`, { replace: true });
  };

  return (
    <main class="finish-page">
      <Artwork url={book.cover.url} />
      <div class="finish-content">
        <div class="finish-cover">
          <Cover url={book.cover.url} title={book.title} author={book.author} format={book.format} width={book.format === 'listen' ? 200 : 152} class="big-cover" />
        </div>
        <h1 class="finish-title">You finished<br />{book.title}</h1>

        <RatingInput value={rating} onChange={setRating} />
        <p class="rating-words" aria-hidden="true">{rating == null ? 'Tap a star' : ratingLabel(rating)}</p>

        <p class="finish-question" id="stood-out">What stood out?</p>
        <div class="chips" role="group" aria-labelledby="stood-out">
          {tagOptions.map((t) => {
            const on = tags.includes(t);
            return (
              <button key={t} class={`chip ${on ? 'on' : ''}`} aria-pressed={on}
                onClick={() => setTags(on ? tags.filter((x) => x !== t) : [...tags, t])}>
                {tagLabels[t]}
              </button>
            );
          })}
        </div>

        <div class="finish-bottom">
          {!wasFinished && book.series && !seriesDone && (next ? (
            <button class="glass-card next-card" onClick={startNext}>
              <Cover url={next.cover.url} title={next.title} format={book.format} width={40} decorative />
              <span class="next-text">
                <span class="next-label">Next in {book.series.name}</span>
                <span class="next-title">{next.title}</span>
              </span>
              <span class="next-action"><FormatIcon of={book.format} size={18} />{book.format === 'listen' ? 'Start listening' : 'Start reading'}</span>
            </button>
          ) : (
            <button class="glass-card next-card" onClick={addNext}>
              <span class="next-text">
                <span class="next-label">Next in {book.series.name}</span>
                <span class="next-title">{nextNumber ? `Book ${nextNumber} isn't in your library` : 'Find the next book'}</span>
              </span>
              <span class="next-action"><PlusIcon size={18} />Add it</span>
            </button>
          ))}
          <button class="big-button" onClick={putOnShelf}>{wasFinished ? 'Save' : 'Put it on the shelf'}</button>
          <button class="quiet-button" onClick={later}>{wasFinished ? 'Not now' : 'Rate it later'}</button>
        </div>
      </div>
    </main>
  );
}
