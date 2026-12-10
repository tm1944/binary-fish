import { useRef, useState } from 'react';
import { books } from '../data/books';

export function Bookshelf() {
  const [selected, select] = useState(0);
  const [reading, openBook] = useState(books[0]);
  const panel = useRef<HTMLDialogElement>(null);
  return (
    <>
      <details>
        <summary>Currently reading</summary>
        <div className="shelf">
          {books.map((book, index) => (
            <button key={book.title} type="button" className="book"
              aria-label={`${book.title} by ${book.author}, favorite quotes`}
              aria-haspopup="dialog" data-selected={selected === index}
              style={{ left: index * 50 }} data-after={index > selected}
              onFocus={() => select(index)}
              onPointerEnter={e => { if (e.pointerType === 'mouse') select(index); }}
              onClick={() => {
                openBook(book);
                select(index);
                panel.current?.showModal();
              }}>
              <span className="spine" aria-hidden="true">{book.title}</span>
              <img className="cover" src={book.cover} alt="" />
            </button>
          ))}
        </div>
      </details>
      <dialog ref={panel} aria-labelledby="book-title" onClick={e => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}>
        <article className="reading">
          <button className="dismiss" type="button" aria-label="Close book" onClick={() => panel.current?.close()}>×</button>
          <img src={reading.cover} alt={`Cover of ${reading.title}`} />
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
