export const COLS = 5;
export const ROWS = 7;
export const CELL_W = 220;
export const CELL_H = 136;
export const BOARD_WIDTH = COLS * CELL_W; // 1100
export const BOARD_HEIGHT = ROWS * CELL_H; // 952
export const BOARD_PAD = 36;

interface CubicSeg {
  cp1: [number, number];
  cp2: [number, number];
  end: [number, number];
}

export interface PuzzlePieceGeometry {
  row: number;
  col: number;
  key: string;
  path: string;
  centerX: number;
  centerY: number;
  x: number;
  y: number;
}

/**
 * Deterministic PRNG so the die-cut irregularity looks hand-cut
 * yet stays 100% stable across renders and builds.
 */
function seeded(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Carefully tuned tab polarity map inspired directly by the 5x7 poster layout:
 * - H_TABS[r][c] for horizontal seam between row (r-1) and row r (r = 1..6, c = 0..4):
 *   +1 = tab protrudes DOWN into row r, -1 = tab protrudes UP into row r-1
 * - V_TABS[r][c] for vertical seam between col (c-1) and col c (r = 0..6, c = 1..4):
 *   +1 = tab protrudes RIGHT into col c, -1 = tab protrudes LEFT into col c-1
 */
const H_TABS: Record<number, number[]> = {
  1: [1, -1, -1, -1, 1],   // [0,3] has tab poking UP between AT / IBM
  2: [-1, 1, 1, 1, -1],    // [2,3] warm feature piece gets top socket (+1)
  3: [1, -1, -1, -1, 1],   // [2,0] Planview clean bottom; [3,1] & [3,2] top outward
  4: [-1, 1, 1, -1, -1],   // [3,1] & [3,2] bottom outward; [4,3] top outward
  5: [1, -1, 1, 1, 1],     // [5,0] clean socket; [4,3] bottom outward
  6: [1, -1, -1, 1, -1],   // [6,1] Contact top outward
};

const V_TABS: number[][] = [
  [1, -1, -1, 1],   // row 0: [0,3] has left & right tabs outward
  [-1, -1, 1, -1],  // row 1: [1,2] ? (ABOUT) has left & right tabs outward
  [1, 1, -1, 1],    // row 2: [2,0] outward right; [2,3] warm piece outward left & right
  [-1, -1, 1, -1],  // row 3: [3,2] KV STORE outward left & right
  [-1, 1, -1, 1],   // row 4: [4,3] // (SKILLS) outward left & right
  [1, -1, 1, -1],   // row 5: [5,0] RESUME outward right
  [-1, 1, -1, 1],   // row 6: [6,1] CONTACT outward left & right
];

/**
 * Generates an organic jigsaw edge from (x0,y0) to (x1,y1) using uniform
 * physical tab proportions (in SVG units) so tabs on wider horizontal edges
 * and shorter vertical edges look identically round, crisp, and authentic.
 */
function buildJigsawEdge(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  sign: number,
  seed: number
): { start: [number, number]; segments: CubicSeg[] } {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  const isHorizontal = Math.abs(dy) < 0.001;
  const nx = isHorizontal ? 0 : 1;
  const ny = isHorizontal ? 1 : 0;

  const r1 = seeded(seed + 1);
  const r2 = seeded(seed + 2);
  const r3 = seeded(seed + 3);
  const r4 = seeded(seed + 4);

  // Uniform physical knob dimensions in SVG units (~30px deep, ~40px bulb width)
  const midPx = L * (0.5 + (r1 - 0.5) * 0.055);
  const depthPx = (29 + r2 * 3.4) * sign;
  const neckHalfPx = 9.5 + r3 * 1.4;
  const headHalfPx = 19.5 + r4 * 2.1;
  const shoulderDipPx = -3.4 * sign;
  const skewPx = (r3 - 0.5) * 2.2;

  const toWorld = (alongPx: number, normalPx: number): [number, number] => [
    Number((x0 + ux * alongPx + nx * normalPx).toFixed(2)),
    Number((y0 + uy * alongPx + ny * normalPx).toFixed(2)),
  ];

  const s1End = midPx - neckHalfPx;
  const s4Start = midPx + neckHalfPx;

  const segments: CubicSeg[] = [
    // 1. Left shoulder into narrow neck
    {
      cp1: toWorld(L * 0.18, shoulderDipPx * 0.35),
      cp2: toWorld(s1End - 9, shoulderDipPx * 1.15),
      end: toWorld(s1End, depthPx * 0.18),
    },
    // 2. Left neck flaring out to crown of bulb
    {
      cp1: toWorld(s1End - 6.5, depthPx * 0.58),
      cp2: toWorld(midPx - headHalfPx, depthPx * 1.03),
      end: toWorld(midPx + skewPx, depthPx),
    },
    // 3. Crown of bulb sweeping back into right neck
    {
      cp1: toWorld(midPx + headHalfPx, depthPx * 1.03),
      cp2: toWorld(s4Start + 6.5, depthPx * 0.58),
      end: toWorld(s4Start, depthPx * 0.18),
    },
    // 4. Right neck easing smoothly back onto baseline
    {
      cp1: toWorld(s4Start + 9, shoulderDipPx * 1.15),
      cp2: toWorld(L * 0.82, shoulderDipPx * 0.35),
      end: toWorld(L, 0),
    },
  ];

  return {
    start: [x0, y0],
    segments,
  };
}

function reverseEdge(edge: {
  start: [number, number];
  segments: CubicSeg[];
}): CubicSeg[] {
  const pts: [number, number][] = [edge.start, ...edge.segments.map((s) => s.end)];
  const reversed: CubicSeg[] = [];
  for (let i = edge.segments.length - 1; i >= 0; i--) {
    const seg = edge.segments[i];
    reversed.push({
      cp1: seg.cp2,
      cp2: seg.cp1,
      end: pts[i],
    });
  }
  return reversed;
}

function segmentsToPath(segments: CubicSeg[]): string {
  return segments
    .map(
      (s) =>
        `C ${s.cp1[0]} ${s.cp1[1]}, ${s.cp2[0]} ${s.cp2[1]}, ${s.end[0]} ${s.end[1]}`
    )
    .join(' ');
}

export function generatePuzzleGeometry(): {
  pieces: PuzzlePieceGeometry[];
  seamPath: string;
} {
  const hEdges: Record<string, { start: [number, number]; segments: CubicSeg[] }> = {};
  for (let r = 1; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const sign = H_TABS[r][c];
      hEdges[`${r}-${c}`] = buildJigsawEdge(
        c * CELL_W,
        r * CELL_H,
        (c + 1) * CELL_W,
        r * CELL_H,
        sign,
        r * 31 + c * 17
      );
    }
  }

  const vEdges: Record<string, { start: [number, number]; segments: CubicSeg[] }> = {};
  for (let r = 0; r < ROWS; r++) {
    for (let c = 1; c < COLS; c++) {
      const sign = V_TABS[r][c - 1];
      vEdges[`${r}-${c}`] = buildJigsawEdge(
        c * CELL_W,
        r * CELL_H,
        c * CELL_W,
        (r + 1) * CELL_H,
        sign,
        r * 53 + c * 29 + 100
      );
    }
  }

  const seamParts: string[] = [];
  Object.values(hEdges).forEach((edge) => {
    seamParts.push(`M ${edge.start[0]} ${edge.start[1]} ${segmentsToPath(edge.segments)}`);
  });
  Object.values(vEdges).forEach((edge) => {
    seamParts.push(`M ${edge.start[0]} ${edge.start[1]} ${segmentsToPath(edge.segments)}`);
  });

  const pieces: PuzzlePieceGeometry[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const x = c * CELL_W;
      const y = r * CELL_H;
      const parts: string[] = [`M ${x} ${y}`];

      // Top edge
      if (r === 0) {
        parts.push(`L ${x + CELL_W} ${y}`);
      } else {
        parts.push(segmentsToPath(hEdges[`${r}-${c}`].segments));
      }

      // Right edge
      if (c === COLS - 1) {
        parts.push(`L ${x + CELL_W} ${y + CELL_H}`);
      } else {
        parts.push(segmentsToPath(vEdges[`${r}-${c + 1}`].segments));
      }

      // Bottom edge (right to left)
      if (r === ROWS - 1) {
        parts.push(`L ${x} ${y + CELL_H}`);
      } else {
        parts.push(segmentsToPath(reverseEdge(hEdges[`${r + 1}-${c}`])));
      }

      // Left edge (bottom to top)
      if (c === 0) {
        parts.push(`L ${x} ${y}`);
      } else {
        parts.push(segmentsToPath(reverseEdge(vEdges[`${r}-${c}`])));
      }

      parts.push('Z');

      pieces.push({
        row: r,
        col: c,
        key: `${r}-${c}`,
        path: parts.join(' '),
        centerX: x + CELL_W / 2,
        centerY: y + CELL_H / 2,
        x,
        y,
      });
    }
  }

  return {
    pieces,
    seamPath: seamParts.join(' '),
  };
}

export const PUZZLE_GEOMETRY = generatePuzzleGeometry();

export const PIECE_GEOM_BY_COORD = new Map<string, PuzzlePieceGeometry>(
  PUZZLE_GEOMETRY.pieces.map((p) => [p.key, p])
);
