import { Pine } from './Pine';

// Keep the fine lines fixed in the metal. Only the reflection moves.
const filaments = Array.from({ length: 31 }, (_, i) => {
  const y = (i - 15) / 15;
  return `M5 56 Q56 ${56 + 75*y} 122 ${56 + 5*y} Q143 ${56 - 5*y} ${152 + 23*y*y} ${56 - 41*y}`;
}).join(' ');

const fish = (
  <g fill="none" stroke="currentColor" strokeLinecap="round">
    <path d={filaments} strokeWidth=".92" />
    <path d="M48 26 Q70 55 48 86" strokeWidth="1.6" />
    <circle cx="32" cy="48" r="6" fill="#dcebf2" stroke="none" />
    <circle cx="32" cy="48" r="3.5" fill="#ee592e" stroke="none" />
  </g>
);

const border = Array.from({ length: 13 }, (_, i) =>
  `M-10 ${96 - i * 4} Q${79 - i * 3} 15 ${163 - i * 5} -10
   M-10 ${231 + i * 3} Q83 ${299 + i * 2} 180 ${270 + i * 3} T370 ${312 + i * 2}
   M${375 + i * 6} -10 Q442 ${83 - i * 3} 522 ${99 - i * 4}`
).join(' ');

export function CardEtching({ back = false }: { back?: boolean }) {
  return (
    <svg className="etching" viewBox="0 0 510 300" fill="none" aria-hidden="true">
      <path d={border} stroke="#245882" strokeWidth=".8" opacity=".23" />
      {!back && (
        <g className="watermark" transform="translate(155 4) scale(1.86 1.73)">
          <Pine />
        </g>
      )}
      <g transform={back ? 'translate(27 102) scale(.9)' : 'translate(21 93) scale(1.03)'}>
        {!back && (
          <g stroke="#22577b" strokeWidth=".65" opacity=".22">
            {Array.from({ length: 22 }, (_, i) =>
              <circle key={i} cx="90" cy="56" r={15 + i * 3.45} />
            )}
          </g>
        )}
        <g transform="rotate(-14 90 56)" opacity={back ? .64 : 1}>{fish}</g>
      </g>
    </svg>
  );
}
