import { useId, type RefObject } from 'react';

// Original North Shore silhouette. The two close summits echo the view across Vancouver.
const ridge = 'M-16 63 6 73 19 65 27 67 36 75 47 78 55 82 63 78 71 80 84 70 88 71 99 61 106 60 113 52 118 50 123 40 128 39 132 47 137 51 142 47 147 37 151 38 155 47 161 50 169 60 178 61 187 69 199 63 207 67 217 61 225 62 235 54 241 56 249 49 260 63 267 63 291 80 312 82V113H-16Z';
const snow = 'M92 68 99 61 106 60 113 52 118 50 123 40 128 39 132 47 137 51 142 47 147 37 151 38 155 47 161 50 169 60 178 61 187 69 169 64 163 61 159 62 157 56 152 52 154 59 148 53 143 56 135 66 138 55 131 58 124 48 119 61 117 56 108 68 111 60 104 64 102 63Z';
const facets = 'M77 79 108 60 99 72 86 81ZM105 80 124 48 120 66 112 69ZM118 75 127 51 135 60 132 68 138 63 146 52 142 68 156 60 153 73ZM150 42 157 50 164 61 159 60ZM162 56 184 68 192 72 176 68ZM181 83 199 63 196 73 211 68 201 82Z';

// Each stand is one path so even the distant trees stay crisp on a small card.
function headland(start: number, end: number, height: number) {
  const trees: string[] = [];
  for (let x = start; x < end; x += 3) {
    const t = (x - start) / (end - start);
    const slope = height > 0 ? 1 - t : t;
    const h = Math.round(slope * (Math.abs(height) + Math.sin(x * 3.57) * 6 + Math.cos(x * .23) * 3));
    trees.push(`L${x} ${107 - h}l1 4`);
  }
  return `M${start} 110${trees.join('')}L${end} 110Z`;
}
const shoreline = headland(-10, 73, 23) + headland(107, 265, -32);

const ripples = Array.from({ length: 27 }, (_, i) => {
  const x = 56 + Math.round(6 * Math.sin(i * 5.1));
  const width = Math.round(7 + (i + 6) * (.5 + .4 * Math.cos(i * 2.15)));
  return `M${x - width} ${113 + i * 2}h${width * 2}`;
}).join('');

// The bottom of the engraving continues past the fish and curls up the far edge.
const currents = Array.from({ length: 21 }, (_, i) =>
  `M-8 ${204 + i * 5}C91 ${308 - i} 126 ${168 + i * 5} 240 ${250 + 3 * i}S424 ${236 + 6 * i} 520 ${177 + 4 * i}`
).join('');

export function Coast({ sceneRef }: { sceneRef?: RefObject<SVGGElement | null> }) {
  const id = useId();
  return (
    <g ref={sceneRef} className="coast">
      <defs>
        <linearGradient id={`${id}-fade`}>
          <stop offset=".46" stopColor="white" />
          <stop offset=".60" stopColor="white" stopOpacity=".78" />
          <stop offset=".75" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <mask id={`${id}-shore`} maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="300">
          <rect width="300" height="300" fill={`url(#${id}-fade)`} />
        </mask>
        <radialGradient id={`${id}-sunlight`}>
          <stop stopColor="#ffe2a0" stopOpacity=".8" />
          <stop offset=".45" stopColor="#ffce8a" stopOpacity=".38" />
          <stop offset="1" stopColor="#ffe8b9" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-sea`} x2="0" y2="1">
          <stop stopColor="#28bfae" stopOpacity=".56" />
          <stop offset=".25" stopColor="#4fbdbe" stopOpacity=".42" />
          <stop offset="1" stopColor="#a5f1d7" stopOpacity=".18" />
        </linearGradient>
        <linearGradient id={`${id}-tide`}>
          <stop stopColor="#067870" />
          <stop offset=".33" stopColor="#1a9a96" />
          <stop offset=".54" stopColor="#299a99" stopOpacity=".38" />
          <stop offset="1" stopColor="#118786" />
        </linearGradient>
        <pattern id={`${id}-engraving`} width="3.2" height="3.2" patternUnits="userSpaceOnUse">
          <path d="M0 3.2 3.2 0" stroke="#073959" strokeWidth=".65" />
        </pattern>
        <pattern id={`${id}-water`} width="54" height="10" patternUnits="userSpaceOnUse">
          <path d="M1 1h18m2 0h4m13 0h12M10 4h3m9 0h19M2 7h7m5 0h17m11 0h9" stroke="#e3fff9" strokeWidth=".75" />
        </pattern>
      </defs>

      <g mask={`url(#${id}-shore)`}>
        <g className="coast-sky">
          <g className="coast-day">
            <ellipse cx="56" cy="58" rx="145" ry="85" fill={`url(#${id}-sunlight)`} />
            <circle cx="56" cy="51" r="21" fill="#ff9c65" />
            <path d="M-10 66H86M25 59H96M44 63H80M64 55H92M19 51H44M1 45H29" stroke="#fff3d2" strokeWidth="1.5" />
            <path d="M85 33q4 -1 7 2 1 -4 7 -5M102 23q3 0 5 2 2 -3 6 -3" stroke="#256365" strokeLinecap="round" strokeWidth="1.3" />
          </g>
          <g className="coast-night" opacity="0">
            <path d="M63 29a21 21 0 1 0 14 28A20 20 0 0 1 63 29Z" fill="#fff5cf" />
            <path d="M74 29l1.6 6 5.4 1.5-5.4 1.5-1.6 6-1.5-6-5.5-1.5 5.5-1.5Z" fill="#fff5cf" />
            <path d="M23 35h.2M43 18h.4M97 46h.2M88 20h.5M163 20h.5M185 39h.2M122 29h.3M9 59h.2M204 19h.3" stroke="#cafbff" strokeWidth="2.3" strokeLinecap="round" />
          </g>
        </g>
        <g className="coast-peaks">
          <path d={ridge} fill="#75babe" />
          <path d={ridge} fill={`url(#${id}-engraving)`} opacity=".58" />
          <path d={snow} fill="#f3ffff" />
          <path d={facets} fill="#30848b" opacity=".75" />
          <path d="M-12 74 40 92 64 92 112 75 126 73 154 68 180 74 208 69 241 84 270 91V112H-12Z" fill="#418e92" />
          <path d="M-12 84 52 101 87 96 130 90 164 82 196 84 213 77 255 91V112H-12Z" fill="#246a75" />
        </g>
        <path d={shoreline} fill="#104953" />
        <path d="M0 110H310V300H0Z" fill={`url(#${id}-sea)`} />
        <path d="M0 110H275V255H0Z" fill={`url(#${id}-water)`} opacity=".29" />
        <path className="coast-reflection" d={ripples} stroke="#fff0b8" strokeWidth="1.4" strokeLinecap="round" />
      </g>
      <path className="coast-currents" d={currents} stroke={`url(#${id}-tide)`} strokeWidth="1.12" opacity=".46" />
    </g>
  );
}
