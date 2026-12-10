const crime = 'https://www.planetebook.com/free-ebooks/crime-and-punishment.pdf';
const meditations = 'https://en.wikisource.org/wiki/Page:Meditations_of_the_Emperor_Marcus_Antoninus_-_Volume_1_-_Farquharson_1944.pdf/';
const confessions = 'https://www.ccel.org/ccel/a/augustine/confessions/cache/confessions.pdf';

export const books = [
  {
    title: 'East of Eden', author: 'John Steinbeck', cover: '/east-of-eden.jpg',
    edition: 'Penguin Books, 1992',
    source: 'https://books.google.com/books/about/East_of_Eden.html?id=E7sfPAAACAAJ',
    quotes: [
      {
        text: 'And now that you don’t have to be perfect, you can be good.',
        location: 'p. 585 · Ch. 53, § 3',
        url: 'https://www.magicalquote.com/bookquotes/and-now-that-you-dont-have-to/',
      },
      {
        text: 'There’s more beauty in truth, even if it is dreadful beauty.',
        location: 'p. 360 · Ch. 28, § 2',
        url: 'https://www.magicalquote.com/bookquotes/theres-more-beauty-in-truth/',
      },
      {
        text: 'All great and precious things are lonely.',
        location: 'p. 523 · Ch. 47, § 2',
        url: 'https://www.magicalquote.com/bookquotes/all-great-and-precious/',
      },
    ],
  },
  {
    title: 'Crime and Punishment', author: 'Fyodor Dostoevsky', cover: '/crime-and-punishment.jpg',
    edition: 'Planet eBook', source: crime,
    // Count visible paragraphs from the top of the linked page, including continuations.
    quotes: [
      {
        text: 'To go wrong in one’s own way is better than to go right in someone else’s.',
        location: 'p. 288 · ¶ 1 · Part III, Ch. 1',
        url: crime + '#page=288',
      },
      {
        text: 'Pain and suffering are always inevitable for a large intelligence and a deep heart.',
        location: 'p. 375 · ¶ 9 · Part III, Ch. 5',
        url: crime + '#page=375',
      },
      {
        text: 'Taking a new step, uttering a new word is what they fear most…',
        location: 'p. 8 · ¶ 3 · Part I, Ch. 1',
        url: crime + '#page=8',
      },
    ],
  },
  {
    title: 'Meditations', author: 'Marcus Aurelius', cover: '/meditations.jpg',
    edition: 'A. S. L. Farquharson, 1944',
    source: 'https://en.wikisource.org/wiki/Index:Meditations_of_the_Emperor_Marcus_Antoninus_-_Volume_1_-_Farquharson_1944.pdf',
    quotes: [
      {
        text: 'Don’t any more discuss at large what the good man is like, but be good.',
        location: 'p. 203 · Book X, § 16',
        url: meditations + '295',
      },
      {
        text: 'The noblest kind of retribution is not to become like your enemy.',
        location: 'p. 99 · Book VI, § 6',
        url: meditations + '191',
      },
      {
        text: 'As are your repeated imaginations so will your mind be, for the soul is dyed by its imaginations.',
        location: 'p. 87 · Book V, § 16',
        url: meditations + '179',
      },
    ],
  },
  {
    title: 'Confessions', author: 'Saint Augustine', cover: '/confessions.jpg',
    edition: 'Albert C. Outler, CCEL', source: confessions,
    quotes: [
      {
        text: 'The mind commands the body, and the body obeys. The mind commands itself and is resisted.',
        location: 'p. 125 · Book VIII, Ch. 9, ¶ 21',
        url: confessions + '#page=129',
      },
      {
        text: '…for thou hast made us for thyself and restless is our heart until it comes to rest in thee.',
        location: 'p. 13 · Book I, Ch. 1, ¶ 1',
        url: confessions + '#page=17',
      },
      {
        text: 'Belatedly I loved thee, O Beauty so ancient and so new, belatedly I loved thee.',
        location: 'p. 168 · Book X, Ch. 27, ¶ 38',
        url: confessions + '#page=172',
      },
    ],
  },
];
