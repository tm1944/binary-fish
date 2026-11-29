import React from 'react';

const INK = '#161718';
const INK_SOFT = '#232527';

/**
 * Deterministic radial starburst / spiky ink urchin (top-right [0,4] and mini seam urchin [5,0]/[5,1]).
 */
function InkUrchin({
  cx,
  cy,
  radius,
  rays,
  seedOffset = 0,
  eyes = true,
}: {
  cx: number;
  cy: number;
  radius: number;
  rays: number;
  seedOffset?: number;
  eyes?: boolean;
}) {
  const lines = [];
  for (let i = 0; i < rays; i++) {
    const baseAngle = (i / rays) * Math.PI * 2;
    const jitter = Math.sin(i * 19.3 + seedOffset) * 0.045;
    const angle = baseAngle + jitter;
    const innerR = radius * (0.18 + Math.abs(Math.sin(i * 7.1 + seedOffset)) * 0.14);
    const outerR = radius * (0.76 + Math.abs(Math.cos(i * 11.7 + seedOffset)) * 0.34);
    const midAngle = angle + Math.sin(i * 5.3 + seedOffset) * 0.09;
    const midR = (innerR + outerR) * 0.56;

    const x1 = cx + Math.cos(angle) * innerR;
    const y1 = cy + Math.sin(angle) * innerR;
    const xm = cx + Math.cos(midAngle) * midR;
    const ym = cy + Math.sin(midAngle) * midR;
    const x2 = cx + Math.cos(angle) * outerR;
    const y2 = cy + Math.sin(angle) * outerR;

    const sw = (0.72 + Math.abs(Math.sin(i * 13.7 + seedOffset)) * 1.15) * (radius / 42);
    lines.push(
      <path
        key={i}
        d={`M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${xm.toFixed(1)} ${ym.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`}
        stroke={INK}
        strokeWidth={sw.toFixed(2)}
        strokeLinecap="round"
        fill="none"
      />
    );
  }

  return (
    <g>
      {lines}
      {eyes && (
        <g>
          <ellipse cx={cx - radius * 0.14} cy={cy - radius * 0.02} rx={radius * 0.13} ry={radius * 0.17} fill="#f4f4f1" />
          <ellipse cx={cx + radius * 0.13} cy={cy - radius * 0.01} rx={radius * 0.12} ry={radius * 0.16} fill="#f4f4f1" />
          <circle cx={cx - radius * 0.13} cy={cy - radius * 0.01} r={radius * 0.065} fill={INK} />
          <circle cx={cx + radius * 0.12} cy={cy} r={radius * 0.06} fill={INK} />
        </g>
      )}
    </g>
  );
}

/**
 * Full-board continuous editorial ink artwork & warm film-tone focal piece
 * composed natively for the wide 1100x952 (5x7) puzzle canvas — crisp vector
 * proportions with zero stretching.
 */
export const BoardArtwork: React.FC = React.memo(() => {
  return (
    <g id="tallal-board-artwork">
      {/* ================================================================
          1. TOP-LEFT INK BIRD ON CROOKED BRANCH (spans [0,0], [0,1], [1,0])
          ================================================================ */}
      <g transform="translate(34, -4) scale(0.87)">
        {/* Perched crow/raven body — expressive brush-ink silhouette */}
        <path
          d="M 118 42
             C 134 40, 148 56, 152 78
             C 156 104, 147 136, 134 166
             C 124 190, 114 216, 108 242
             C 104 256, 98 258, 94 248
             C 92 232, 95 206, 98 184
             C 92 174, 88 152, 90 128
             C 92 104, 96 86, 100 68
             C 103 53, 108 43, 118 42 Z"
          fill={INK}
        />
        <path
          d="M 103 58 C 92 61, 86 67, 89 72 C 95 72, 102 68, 108 66 Z"
          fill={INK}
        />
        <path
          d="M 119 52 C 127 56, 131 68, 129 82 C 126 70, 122 61, 116 58 Z"
          fill="#f2f3f0"
          opacity="0.92"
        />
        <path
          d="M 112 96 C 120 112, 119 138, 112 162 C 110 140, 110 116, 108 100 Z"
          fill="#f2f3f0"
          opacity="0.88"
        />
        <circle cx="109" cy="60" r="2.6" fill="#f2f3f0" />

        {/* Expressive dry-brush branches extending left & across seam into [0,1] */}
        <path
          d="M 10 170 C 56 162, 96 174, 136 170 C 186 166, 242 146, 294 140"
          stroke={INK}
          strokeWidth="4.3"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 148 118 C 182 136, 224 146, 274 158"
          stroke={INK}
          strokeWidth="3.1"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 38 158 C 58 164, 78 176, 94 196"
          stroke={INK}
          strokeWidth="2.6"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M 68 86 Q 76 84 82 88" stroke={INK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
        <path d="M 184 92 Q 196 96 208 90" stroke={INK} strokeWidth="2.3" strokeLinecap="round" fill="none" />

        {/* Lower undergrowth / loose sumi ink reeds in [1,0] */}
        <path
          d="M 24 270
             C 34 248, 46 240, 54 250
             C 59 258, 52 272, 48 282
             C 62 268, 74 256, 82 266
             C 86 273, 78 288, 72 296"
          stroke={INK}
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M 114 294
             C 122 270, 134 244, 146 234
             C 142 258, 138 278, 148 294
             C 156 282, 168 274, 178 282"
          stroke={INK}
          strokeWidth="4.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M 46 292 Q 68 280 88 294 M 118 284 Q 134 272 154 290"
          stroke={INK}
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="34" cy="238" r="2.6" fill={INK} />
        <circle cx="88" cy="234" r="2" fill={INK} />
        <circle cx="164" cy="244" r="2.3" fill={INK} />
      </g>

      {/* ================================================================
          2. TOP-RIGHT SPIKY INK URCHIN ([0,4])
          ================================================================ */}
      <InkUrchin cx={1008} cy={68} radius={42} rays={56} seedOffset={3} eyes />

      {/* ================================================================
          3. UPPER-RIGHT PLAYFUL INK MASCOT SILHOUETTE ([1,4])
          ================================================================ */}
      <g transform="translate(1012, 204) scale(0.95)">
        <path
          d="M -6 -22
             C -16 -38, -26 -38, -22 -18
             C -20 -8, -16 -4, -18 2
             C -28 2, -36 10, -28 16
             C -22 20, -14 14, -10 16
             C -14 28, -22 38, -10 42
             C -2 44, 0 34, 4 30
             C 8 36, 12 44, 22 40
             C 30 36, 20 22, 14 16
             C 22 14, 34 14, 32 4
             C 30 -4, 18 -2, 12 -4
             C 18 -14, 24 -34, 12 -36
             C 4 -38, 0 -24, -6 -22 Z"
          fill={INK}
        />
        <circle cx="-4" cy="-6" r="2.1" fill="#f2f3f0" />
        <circle cx="5" cy="-7" r="1.9" fill="#f2f3f0" />
        <circle cx="-28" cy="-8" r="2.4" fill={INK} />
      </g>

      {/* ================================================================
          4. SINGLE WARM ANALOG FILM-TONE FOCAL PIECE ([2,3])
             Piece [2,3] spans x: 660..880, y: 272..408 (plus outward left/right tabs)
          ================================================================ */}
      <g>
        <defs>
          <linearGradient id="warm-dusk-sky" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#d9c6b2" />
            <stop offset="42%" stopColor="#c99b7c" />
            <stop offset="76%" stopColor="#7a5449" />
            <stop offset="100%" stopColor="#2e2a30" />
          </linearGradient>
          <radialGradient id="warm-sun-glow" cx="62%" cy="38%" r="48%">
            <stop offset="0%" stopColor="#f5dfc3" stopOpacity="0.95" />
            <stop offset="48%" stopColor="#d99a73" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#6c4944" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="warm-ridge-1" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#4f4852" />
            <stop offset="100%" stopColor="#27242a" />
          </linearGradient>
          <linearGradient id="warm-ridge-2" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2d262b" />
            <stop offset="100%" stopColor="#19171b" />
          </linearGradient>
          <pattern id="analog-halftone" width="5" height="5" patternUnits="userSpaceOnUse">
            <circle cx="2.5" cy="2.5" r="0.7" fill="#1a1412" opacity="0.16" />
          </pattern>
        </defs>

        <g clipPath="url(#piece-clip-2-3)">
          <rect x="615" y="232" width="310" height="218" fill="url(#warm-dusk-sky)" />
          <rect x="615" y="232" width="310" height="218" fill="url(#warm-sun-glow)" />

          {/* Soft diffused sun disc */}
          <circle cx="806" cy="316" r="32" fill="#f7e7cf" opacity="0.78" />
          <circle cx="806" cy="316" r="54" fill="#f0c89c" opacity="0.22" />

          {/* Subtle analog cloud bands */}
          <path
            d="M 620 294 Q 705 284, 780 296 T 920 290 L 920 310 Q 825 304, 735 310 T 620 306 Z"
            fill="#f2d8bd"
            opacity="0.22"
          />

          {/* Distant North Shore mountain silhouette */}
          <path
            d="M 620 364
               L 668 338
               L 708 350
               L 760 318
               L 804 336
               L 854 316
               L 920 348
               L 920 445
               L 620 445 Z"
            fill="url(#warm-ridge-1)"
            opacity="0.88"
          />

          {/* Foreground dark pine/ridge silhouette */}
          <path
            d="M 620 382
               Q 674 362, 728 374
               Q 782 386, 838 360
               Q 882 342, 922 364
               L 922 448
               L 620 448 Z"
            fill="url(#warm-ridge-2)"
          />

          {/* Quiet amber water shimmer line */}
          <path
            d="M 692 396 L 856 396"
            stroke="#e8ba90"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.42"
          />
          <path
            d="M 732 403 L 824 403"
            stroke="#e8ba90"
            strokeWidth="1"
            strokeLinecap="round"
            opacity="0.28"
          />

          <rect x="615" y="232" width="310" height="218" fill="url(#analog-halftone)" />
          <rect
            x="615"
            y="232"
            width="310"
            height="218"
            fill="none"
            stroke="#241a18"
            strokeWidth="18"
            opacity="0.16"
          />
        </g>
      </g>

      {/* ================================================================
          5. MID-RIGHT SWEEPING CALLIGRAPHIC INK FRONDS (spans [3,4], [4,4])
          ================================================================ */}
      <g stroke={INK} strokeLinecap="round" fill="none">
        {[
          { y0: 446, cx: 1054, cy: 472, x1: 1106, y1: 458, w: 3.6 },
          { y0: 462, cx: 1038, cy: 492, x1: 1106, y1: 482, w: 4.1 },
          { y0: 478, cx: 1020, cy: 512, x1: 1106, y1: 506, w: 4.5 },
          { y0: 496, cx: 1004, cy: 532, x1: 1106, y1: 530, w: 4.8 },
          { y0: 516, cx: 994, cy: 552, x1: 1106, y1: 554, w: 5.0 },
          { y0: 536, cx: 990, cy: 572, x1: 1106, y1: 578, w: 4.9 },
          { y0: 558, cx: 994, cy: 594, x1: 1106, y1: 602, w: 4.6 },
          { y0: 580, cx: 998, cy: 614, x1: 1106, y1: 624, w: 4.4 },
          { y0: 602, cx: 1006, cy: 634, x1: 1106, y1: 644, w: 4.1 },
          { y0: 624, cx: 1016, cy: 654, x1: 1106, y1: 662, w: 3.7 },
          { y0: 646, cx: 1028, cy: 672, x1: 1106, y1: 680, w: 3.2 },
          { y0: 668, cx: 1044, cy: 688, x1: 1106, y1: 694, w: 2.6 },
        ].map((f, idx) => (
          <path
            key={idx}
            d={`M ${948 + idx * 4.4} ${f.y0} Q ${f.cx} ${f.cy}, ${f.x1} ${f.y1}`}
            strokeWidth={f.w}
          />
        ))}
        <path d="M 944 624 Q 1018 650, 1094 670" strokeWidth="4.2" />
      </g>

      {/* ================================================================
          6. TINY SEAM URCHIN ([5,0]/[5,1]) & INK BLOB SPIRIT ([6,0])
          ================================================================ */}
      <InkUrchin cx={222} cy={788} radius={20} rays={36} seedOffset={17} eyes={false} />

      {/* Charming solid-ink blob spirit in bottom-left [6,0] */}
      <g transform="translate(96, 872) scale(0.9)">
        <path
          d="M -32 10
             C -34 -18, -22 -40, 2 -40
             C 24 -40, 34 -20, 34 8
             C 34 28, 22 36, 0 36
             C -20 36, -31 28, -32 10 Z"
          fill={INK}
        />
        <circle cx="-9" cy="-4" r="2.6" fill="#f2f3f0" />
        <circle cx="9" cy="-5" r="2.5" fill="#f2f3f0" />
        <path
          d="M -7 12 Q 0 8, 8 12"
          stroke="#f2f3f0"
          strokeWidth="2.1"
          strokeLinecap="round"
          fill="none"
        />
      </g>

      {/* ================================================================
          7. BOTTOM-RIGHT MULTI-PIECE HERO ILLUSTRATION
             Spans [5,2], [5,3], [5,4], [6,2], [6,3], [6,4]
             Positioned generously across x: 485..1030, y: 706..920
          ================================================================ */}
      <g transform="translate(185, -72) scale(0.95)">
        {/* --- Overturned Vintage Tin Can --- */}
        <g transform="translate(460, 916) rotate(22)">
          <path
            d="M -62 -44
               L 48 -44
               C 64 -44, 68 44, 48 44
               L -62 44
               C -80 44, -80 -44, -62 -44 Z"
            fill="#f2f3f0"
            stroke={INK}
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          <ellipse cx="-62" cy="0" rx="14" ry="44" fill="#f2f3f0" stroke={INK} strokeWidth="3.6" />
          <ellipse cx="-58" cy="0" rx="9" ry="35" fill="none" stroke={INK} strokeWidth="1.8" />
          <path d="M -36 -43 C -26 -20, -26 20, -36 43" stroke={INK} strokeWidth="2.2" fill="none" />
          <path d="M -26 -43 C -16 -20, -16 20, -26 43" stroke={INK} strokeWidth="1.5" fill="none" />
          <ellipse cx="48" cy="0" rx="16" ry="42" fill={INK} stroke={INK} strokeWidth="3.6" />
          <path
            d="M 42 -32 C 52 -14, 52 16, 40 33"
            stroke="#f2f3f0"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
            opacity="0.7"
          />
          <path d="M -14 -36 L 26 -36 M -14 36 L 26 36" stroke={INK} strokeWidth="2.2" />
          <text
            x="4"
            y="-4"
            textAnchor="middle"
            fill={INK}
            fontSize="11"
            fontWeight="800"
            letterSpacing="1.6"
            fontFamily="'Plus Jakarta Sans', sans-serif"
            transform="rotate(90, 4, 0)"
          >
            SYSTEMS
          </text>
          <text
            x="19"
            y="-4"
            textAnchor="middle"
            fill={INK}
            fontSize="8.5"
            fontWeight="700"
            letterSpacing="1.4"
            fontFamily="'Plus Jakarta Sans', sans-serif"
            transform="rotate(90, 19, 0)"
          >
            NO. 26
          </text>
        </g>

        {/* --- Spilled Ink Puddle --- */}
        <path
          d="M 490 972
             C 526 964, 560 976, 592 988
             C 626 1002, 668 992, 690 1008
             C 708 1022, 660 1034, 622 1026
             C 582 1018, 542 1028, 502 1018
             C 470 1008, 468 978, 490 972 Z"
          fill={INK}
        />
        <path d="M 518 986 Q 542 982, 560 990" stroke="#f2f3f0" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <path d="M 608 1008 Q 628 1006, 644 1012" stroke="#f2f3f0" strokeWidth="2" strokeLinecap="round" fill="none" />

        {/* --- Scruffy Spiky-Haired Daydreaming Character --- */}
        <g transform="translate(646, 932)">
          <path
            d="M -52 16
               L -64 -2
               L -48 -14
               L -58 -36
               L -34 -34
               L -32 -58
               L -10 -44
               L 4 -64
               L 18 -46
               L 42 -58
               L 38 -32
               L 60 -34
               L 48 -10
               L 64 6
               L 46 22
               C 38 44, -36 46, -52 16 Z"
            fill="#f2f3f0"
            stroke={INK}
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          <path d="M -32 -28 L -22 -14 M -6 -38 L -2 -20 M 22 -34 L 16 -18" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="-12" cy="4" r="3.1" fill={INK} />
          <circle cx="14" cy="3" r="3.1" fill={INK} />
          <path d="M -4 17 Q 2 14, 9 18" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M -26 12 L -20 15 M 24 11 L 30 14" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
        </g>

        {/* --- Floating Sketchy Scraps & Ink Marks --- */}
        <g transform="translate(588, 840) rotate(-10)">
          <path
            d="M -24 -6 Q 0 -14, 26 -6 Q 28 8, 20 10 Q -2 6, -24 10 Z"
            fill="#f2f3f0"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M -14 0 L 14 -1" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
        </g>

        <g transform="translate(778, 904) rotate(22)">
          <path
            d="M -22 -12 C -4 -18, 16 -12, 24 4 C 12 16, -12 16, -24 4 Z"
            fill="#f2f3f0"
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M -12 -2 L 10 2 M -8 6 L 8 8" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        </g>

        <g transform="translate(776, 992) rotate(-18)">
          <path
            d="M -24 -10 C -6 -20, 16 -14, 26 2 C 16 14, -8 18, -22 8 Z"
            fill="#f2f3f0"
            stroke={INK}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path d="M -12 0 L 12 -4 M -6 8 L 10 4" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        </g>

        <g transform="translate(492, 1040) rotate(-22)">
          <path
            d="M -28 -8 C -10 -18, 14 -14, 28 0 C 16 14, -10 18, -26 6 Z"
            fill="#f2f3f0"
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M -16 -1 L 12 -3 M -10 6 L 10 4" stroke={INK} strokeWidth="1.7" strokeLinecap="round" />
        </g>

        <path
          d="M 358 994 Q 380 986, 404 994 M 368 1012 Q 396 1008, 422 1020 M 392 1034 Q 416 1032, 434 1044"
          stroke={INK}
          strokeWidth="3.4"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 690 1028 Q 708 1020, 724 1032 M 672 1044 Q 698 1038, 718 1050"
          stroke={INK}
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />

        <g transform="translate(668, 1016)">
          <ellipse cx="0" cy="0" rx="11" ry="8" fill="#f2f3f0" stroke={INK} strokeWidth="2.4" />
          <circle cx="-3.5" cy="-1" r="1.8" fill={INK} />
          <circle cx="3.5" cy="-1" r="1.8" fill={INK} />
          <path d="M -11 2 L -16 6 M 11 2 L 16 6 M -6 8 L -9 13 M 6 8 L 9 13" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        </g>

        <circle cx="384" cy="958" r="3" fill={INK_SOFT} />
        <circle cx="404" cy="970" r="2.2" fill={INK_SOFT} />
        <circle cx="536" cy="864" r="2.4" fill={INK_SOFT} />
        <circle cx="734" cy="866" r="2.8" fill={INK_SOFT} />
        <circle cx="812" cy="952" r="2.4" fill={INK_SOFT} />
        <circle cx="586" cy="1044" r="2.8" fill={INK_SOFT} />
      </g>
    </g>
  );
});

BoardArtwork.displayName = 'BoardArtwork';
