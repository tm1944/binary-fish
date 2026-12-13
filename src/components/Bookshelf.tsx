import { useRef, useState } from 'react';
import { books } from '../data/books';

// Non-uniform opening delays (shrinking gaps: 65ms, 50ms, 40ms) so the shelf arrives as one wave
const bookDelays = ['55ms', '120ms', '170ms', '210ms'];

export function Bookshelf() {
  const [open, setOpen] = useState(false);
  const [selected, select] = useState(0);
  const [reading, openBook] = useState(books[0]);
  const panel = useRef<HTMLDialogElement>(null);

  return (
    <>
      <section className="reading-disclosure" aria-label="Read books 2026">
        <button
          type="button"
          className="shelf-toggle"
          aria-expanded={open}
          aria-controls="reading-shelf"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="shelf-toggle-label">Read books 2026</span>
          <span className="shelf-toggle-mark" aria-hidden="true" />
        </button>

        <div id="reading-shelf" className="shelf-collapse" data-open={open} aria-hidden={!open}>
          <div className="shelf-collapse-inner">
            <div className="shelf">
              {books.map((book, index) => (
                <button
                  key={book.title}
                  type="button"
                  className="book"
                  tabIndex={open ? 0 : -1}
                  aria-label={`${book.title} by ${book.author}, favorite quotes`}
                  aria-haspopup="dialog"
                  data-selected={selected === index}
                  style={{ left: index * 50, ['--book-delay' as string]: bookDelays[index] ?? '210ms' }}
                  data-after={index > selected}
                  onFocus={() => select(index)}
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse') select(index);
                  }}
                  onClick={() => {
                    openBook(book);
                    select(index);
                    panel.current?.showModal();
                  }}
                >
                  <span className="book-stage">
                    <span className="spine" aria-hidden="true">{book.title}</span>
                    <img className="cover" src={book.cover} alt="" loading="lazy" decoding="async" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <dialog
        ref={panel}
        aria-labelledby="book-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <article className="reading">
          <button
            className="dismiss"
            type="button"
            aria-label="Close book"
            onClick={() => panel.current?.close()}
          >
            ×
          </button>
          <img src={reading.cover} alt={`Cover of ${reading.title}`} loading="lazy" />
          <div>
            <h2 id="book-title">{reading.title}</h2>
            <p>{reading.author}</p>
            <h3>Favorite quotes</h3>
            {reading.quotes.map(({ text, location, url }) => (
              <figure key={location}>
                <blockquote cite={url}>“{text}”</blockquote>
                <figcaption>
                  <a href={url} target="_blank" rel="noreferrer">{location} ↗</a>
                </figcaption>
              </figure>
            ))}
            <a className="edition" href={reading.source} target="_blank" rel="noreferrer">
              Quote edition · {reading.edition} ↗
            </a>
          </div>
        </article>
      </dialog>
    </>
  );
}
