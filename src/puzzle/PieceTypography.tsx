import React from 'react';

const INK = '#161718';
const INK_MUTED = '#484b4d';

const SANS = "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif";
const SERIF = "'Instrument Serif', Georgia, serif";
const TABULAR_SANS = "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif";

/**
 * Renders the bespoke editorial typography printed onto each puzzle piece
 * across the wide 1100x952 (CELL_W=220, CELL_H=136) 5x7 board.
 */
export const PieceTypography: React.FC<{ row: number; col: number }> = ({
  row,
  col,
}) => {
  const key = `${row}-${col}`;

  switch (key) {
    /* [0,3] IBM — split around upward bottom tab (x: 660..880, y: 0..136) */
    case '0-3':
      return (
        <g pointerEvents="none">
          <text
            x="770"
            y="40"
            textAnchor="middle"
            fill={INK}
            fontFamily={SANS}
            fontSize="18"
            fontWeight="700"
            letterSpacing="1.1"
          >
            INCOMING
          </text>
          <text
            x="770"
            y="66"
            textAnchor="middle"
            fill={INK}
            fontFamily={SANS}
            fontSize="16.5"
            fontWeight="700"
            letterSpacing="1.1"
          >
            SWE INTERN
          </text>
          <text
            x="704"
            y="98"
            textAnchor="middle"
            fill={INK}
            fontFamily={SANS}
            fontSize="19"
            fontWeight="700"
            letterSpacing="1"
          >
            AT
          </text>
          <text
            x="836"
            y="98"
            textAnchor="middle"
            fill={INK}
            fontFamily={SANS}
            fontSize="20"
            fontWeight="800"
            letterSpacing="1.3"
          >
            IBM
          </text>
        </g>
      );

    /* [1,2] ? (ABOUT) — (x: 440..660, y: 136..272) */
    case '1-2':
      return (
        <g pointerEvents="none">
          <text
            x="550"
            y="211"
            textAnchor="middle"
            fill={INK}
            fontFamily={SANS}
            fontSize="20.5"
            fontWeight="700"
            letterSpacing="0.8"
          >
            ? (ABOUT)
          </text>
        </g>
      );

    /* [2,0] PLANVIEW — (x: 0..220, y: 272..408) */
    case '2-0':
      return (
        <g pointerEvents="none">
          <text
            x="20"
            y="294"
            fill={INK_MUTED}
            fontFamily={SANS}
            fontSize="8"
            fontWeight="600"
            letterSpacing="1"
          >
            CURRENT ROLE
          </text>
          {/* Delicate hanging talisman doodle inline so it lifts cleanly with the piece */}
          <g transform="translate(110, 334) scale(0.84)">
            <path
              d="M -2 -26 C -5 -16, -7 -2, -5 10 C -4 17, 1 20, 4 15 C 8 9, 6 -8, 4 -20 C 3 -25, 0 -28, -2 -26 Z"
              fill="none"
              stroke={INK}
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M -1 -14 C -2 -4, 0 6, 1 12"
              stroke={INK}
              strokeWidth="1.4"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="1" cy="-21" r="2.2" fill="none" stroke={INK} strokeWidth="1.5" />
          </g>
          <text
            x="110"
            y="386"
            textAnchor="middle"
            fill={INK}
            fontFamily={SANS}
            fontSize="21.5"
            fontWeight="800"
            letterSpacing="1"
          >
            PLANVIEW
          </text>
        </g>
      );

    /* [2,4] EDUCATION — (x: 880..1100, y: 272..408) */
    case '2-4':
      return (
        <g pointerEvents="none">
          <text
            x="1004"
            y="302"
            textAnchor="middle"
            fill={INK_MUTED}
            fontFamily={TABULAR_SANS}
            fontSize="7.8"
            fontWeight="600"
            letterSpacing="0.8"
          >
            DEC 2027 · B.SC.
          </text>
          <text
            x="1004"
            y="328"
            textAnchor="middle"
            fill={INK}
            fontFamily={SANS}
            fontSize="19"
            fontWeight="800"
            letterSpacing="1"
          >
            SFU CS
          </text>
          <text
            x="1004"
            y="356"
            textAnchor="middle"
            fill={INK}
            fontFamily={SERIF}
            fontStyle="italic"
            fontSize="28"
            fontWeight="400"
            letterSpacing="0.4"
          >
            Education
          </text>
          <text
            x="1004"
            y="381"
            textAnchor="middle"
            fill={INK}
            fontFamily={SANS}
            fontSize="17"
            fontWeight="700"
            letterSpacing="1.1"
          >
            AI TRACK
          </text>
        </g>
      );

    /* [3,1] APOLLO — (x: 220..440, y: 408..544) */
    case '3-1':
      return (
        <g pointerEvents="none">
          <text
            x="322"
            y="452"
            textAnchor="middle"
            fill={INK}
            fontFamily={SANS}
            fontSize="20.5"
            fontWeight="800"
            letterSpacing="1"
          >
            APOLLO
          </text>
          <text
            x="322"
            y="482"
            textAnchor="middle"
            fill={INK}
            fontFamily={SANS}
            fontSize="19"
            fontWeight="700"
            letterSpacing="1.3"
          >
            DIST.
          </text>
          <text
            x="322"
            y="512"
            textAnchor="middle"
            fill={INK}
            fontFamily={SANS}
            fontSize="19.5"
            fontWeight="700"
            letterSpacing="1.5"
          >
            JOBS
          </text>
          <line
            x1="308"
            y1="516"
            x2="321"
            y2="495"
            stroke={INK}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      );

    /* [3,2] KV STORE — (x: 440..660, y: 408..544) */
    case '3-2':
      return (
        <g pointerEvents="none">
          <text
            x="612"
            y="462"
            textAnchor="end"
            fill={INK_MUTED}
            fontFamily={TABULAR_SANS}
            fontSize="8.5"
            fontWeight="600"
            letterSpacing="0.3"
          >
            (C++17 · WAL)
          </text>
          <text
            x="550"
            y="486"
            textAnchor="middle"
            fill={INK}
            fontFamily={SANS}
            fontSize="22"
            fontWeight="800"
            letterSpacing="0.9"
          >
            KV STORE
          </text>
        </g>
      );

    /* [4,0] NOVA NORTHSHORE — (x: 0..220, y: 544..680) */
    case '4-0':
      return (
        <g pointerEvents="none">
          <text x="20" y="574" fill={INK} fontFamily={SANS} fontSize="17" fontWeight="800" letterSpacing="0.8">
            NOVA
          </text>
          <text x="20" y="594" fill={INK} fontFamily={SANS} fontSize="17" fontWeight="800" letterSpacing="0.8">
            NORTH
          </text>
          <text x="20" y="614" fill={INK} fontFamily={SANS} fontSize="17" fontWeight="800" letterSpacing="0.8">
            SHORE
          </text>
          <text x="20" y="634" fill={INK} fontFamily={SANS} fontSize="17" fontWeight="700" letterSpacing="0.8">
            EVENT
          </text>
          <text x="20" y="654" fill={INK} fontFamily={SANS} fontSize="16" fontWeight="700" letterSpacing="0.7">
            PLATFORM
          </text>
          <text x="122" y="654" fill={INK_MUTED} fontFamily={TABULAR_SANS} fontSize="7.8" fontWeight="600">
            (React · Stripe)
          </text>
        </g>
      );

    /* [4,3] // (SKILLS) — (x: 660..880, y: 544..680) */
    case '4-3':
      return (
        <g pointerEvents="none">
          <text
            x="770"
            y="619"
            textAnchor="middle"
            fill={INK}
            fontFamily={SANS}
            fontSize="19"
            fontWeight="700"
            letterSpacing="1"
          >
            // (SKILLS)
          </text>
        </g>
      );

    /* [5,0] RESUME — (x: 0..220, y: 680..816) */
    case '5-0':
      return (
        <g pointerEvents="none">
          <text
            x="106"
            y="762"
            textAnchor="middle"
            fill={INK}
            fontFamily={SANS}
            fontSize="20.5"
            fontWeight="700"
            letterSpacing="1.2"
          >
            RESUME
          </text>
        </g>
      );

    /* [6,1] CONTACT — (x: 220..440, y: 816..952) */
    case '6-1':
      return (
        <g pointerEvents="none">
          <text
            x="330"
            y="892"
            textAnchor="middle"
            fill={INK}
            fontFamily={SANS}
            fontSize="20.5"
            fontWeight="800"
            letterSpacing="1.2"
          >
            CONTACT
          </text>
        </g>
      );

    default:
      return null;
  }
};
