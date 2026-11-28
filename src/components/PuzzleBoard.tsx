import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BOARD_HEIGHT,
  BOARD_PAD,
  BOARD_WIDTH,
  CELL_H,
  CELL_W,
  generatePuzzleGeometry,
  PuzzlePieceGeometry,
} from '../puzzle/geometry';
import { BoardArtwork } from '../puzzle/sketches';
import { PieceTypography } from '../puzzle/PieceTypography';
import { PIECE_BY_COORD, PortfolioPieceData } from '../data/portfolio';

interface PuzzleBoardProps {
  selectedId: string | null;
  hoveredId: string | null;
  onSelect: (piece: PortfolioPieceData) => void;
  onHover: (piece: PortfolioPieceData | null) => void;
}

const TOTAL_W = BOARD_WIDTH + BOARD_PAD * 2;
const TOTAL_H = BOARD_HEIGHT + BOARD_PAD * 2;
const VIEWBOX = `${-BOARD_PAD} ${-BOARD_PAD} ${TOTAL_W} ${TOTAL_H}`;

export const PuzzleBoard: React.FC<PuzzleBoardProps> = ({
  selectedId,
  hoveredId,
  onSelect,
  onHover,
}) => {
  const { pieces } = useMemo(() => generatePuzzleGeometry(), []);
  // Keeps the most recently hovered/clicked piece above neighbors while it smoothly settles back down
  const [lastActiveId, setLastActiveId] = useState<string | null>(null);
  const [pressedId, setPressedId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const keyboardModeRef = useRef(false);

  // Track pointer vs keyboard input so native dialog focus-return after a mouse click never leaves a stuck outline
  useEffect(() => {
    const onPointerDown = () => {
      keyboardModeRef.current = false;
      setFocusedId(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab' || e.key.startsWith('Arrow')) {
        keyboardModeRef.current = true;
      }
    };
    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, []);

  const staticPieces = useMemo(
    () => pieces.filter((p) => !PIECE_BY_COORD.has(p.key)),
    [pieces]
  );

  const interactivePieces = useMemo(
    () =>
      pieces
        .map((geom) => ({
          geom,
          data: PIECE_BY_COORD.get(geom.key),
        }))
        .filter(
          (item): item is { geom: PuzzlePieceGeometry; data: PortfolioPieceData } =>
            Boolean(item.data)
        ),
    [pieces]
  );

  return (
    <div
      className={`puzzle-stage ${selectedId ? 'has-selection' : ''} ${
        hoveredId || focusedId ? 'has-hover' : ''
      }`}
      role="region"
      aria-label="Interactive portfolio jigsaw puzzle"
    >
      {/* ================================================================
          1. BASE SVG LAYER:
             Board ambient shadow, recessed cutout beds, and 25 static pieces
         ================================================================ */}
      <svg
        className="puzzle-svg puzzle-svg-base"
        viewBox={VIEWBOX}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="cardboard-base" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f6f7f5" />
            <stop offset="52%" stopColor="#f1f2ef" />
            <stop offset="100%" stopColor="#eaebe8" />
          </linearGradient>

          <filter id="paper-tooth-board" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.82"
              numOctaves="3"
              stitchTiles="stitch"
              result="noise"
            />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.12
                      0 0 0 0 0.12
                      0 0 0 0 0.11
                      0 0 0 0.035 0"
              in="noise"
              result="softNoise"
            />
            <feComposite in="softNoise" in2="SourceGraphic" operator="in" />
          </filter>

          <filter id="board-shadow" x="-22%" y="-14%" width="144%" height="136%">
            <feDropShadow dx="3" dy="26" stdDeviation="26" floodColor="#101214" floodOpacity="0.17" />
            <feDropShadow dx="0" dy="9" stdDeviation="11" floodColor="#101214" floodOpacity="0.13" />
          </filter>

          {pieces.map((p) => (
            <clipPath key={p.key} id={`piece-clip-${p.key}`}>
              <path d={p.path} />
            </clipPath>
          ))}

          <BoardArtwork />
        </defs>

        {/* Grounded physical puzzle slab silhouette casting soft ambient shadow */}
        <rect
          x="0"
          y="0"
          width={BOARD_WIDTH}
          height={BOARD_HEIGHT}
          rx="2"
          fill="#e2e3df"
          filter="url(#board-shadow)"
        />

        {/* Recessed cutout beds underneath clickable pieces (deepen softly as piece lifts) */}
        <g aria-hidden="true">
          {interactivePieces.map(({ geom, data }) => {
            const isBedActive =
              hoveredId === data.id ||
              selectedId === data.id ||
              focusedId === data.id;
            return (
              <g
                key={`bed-${geom.key}`}
                className={`piece-bed ${isBedActive ? 'is-active' : ''}`}
              >
                <path d={geom.path} className="piece-bed-fill" />
                <g clipPath={`url(#piece-clip-${geom.key})`}>
                  <path
                    d={geom.path}
                    fill="none"
                    className="piece-bed-shadow"
                    transform="translate(3, 5)"
                  />
                  <path
                    d={geom.path}
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.42)"
                    strokeWidth="2.5"
                    transform="translate(-1.5, -2)"
                  />
                </g>
              </g>
            );
          })}
        </g>

        {/* Static (non-clickable) puzzle pieces */}
        <g aria-hidden="true">
          {staticPieces.map((p) => {
            const isWarmFocal = p.key === '2-3';
            return (
              <g key={p.key}>
                <g clipPath={`url(#piece-clip-${p.key})`}>
                  <rect
                    x={p.x - 45}
                    y={p.y - 45}
                    width={CELL_W + 90}
                    height={CELL_H + 90}
                    fill="url(#cardboard-base)"
                  />

                  <use href="#tallal-board-artwork" />
                  <PieceTypography row={p.row} col={p.col} />

                  <path
                    d={p.path}
                    fill="none"
                    stroke={
                      isWarmFocal
                        ? 'rgba(255, 248, 240, 0.44)'
                        : 'rgba(255, 255, 255, 0.9)'
                    }
                    strokeWidth="2.4"
                    transform="translate(1.25, 1.25)"
                  />

                  <path
                    d={p.path}
                    fill="none"
                    stroke={
                      isWarmFocal
                        ? 'rgba(18, 12, 10, 0.36)'
                        : 'rgba(20, 22, 24, 0.16)'
                    }
                    strokeWidth="2.6"
                    transform="translate(-1.25, -1.25)"
                  />
                </g>

                <path
                  d={p.path}
                  fill="none"
                  stroke="rgba(22, 24, 26, 0.34)"
                  strokeWidth="1.05"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
        </g>

        {/* Unified single-pass archival paper grain across the whole base board */}
        <rect
          x="0"
          y="0"
          width={BOARD_WIDTH}
          height={BOARD_HEIGHT}
          fill="#1a1a1a"
          filter="url(#paper-tooth-board)"
          pointerEvents="none"
        />
      </svg>

      {/* ================================================================
          2. VISUAL ANIMATED PIECE LAYERS (pointer-events: none):
             Decoupled completely from pointer hit-testing so rising/tilting
             can NEVER pull the hit target out from under the cursor.
         ================================================================ */}
      {interactivePieces.map(({ geom, data }, idx) => {
        const isSelected = selectedId === data.id;
        const isHovered = hoveredId === data.id;
        const isFocused = focusedId === data.id;
        const isPressed = pressedId === data.id;
        const isLastActive = lastActiveId === data.id;

        const originXPct = (((geom.centerX + BOARD_PAD) / TOTAL_W) * 100).toFixed(3);
        const originYPct = (((geom.centerY + BOARD_PAD) / TOTAL_H) * 100).toFixed(3);
        const localClipId = `interactive-clip-${data.id}`;
        const localGradId = `interactive-grad-${data.id}`;
        const localRaisedGradId = `interactive-raised-grad-${data.id}`;
        const localGrainId = `interactive-grain-${data.id}`;
        const localDeepShadowId = `shadow-deep-${data.id}`;
        const localCloseShadowId = `shadow-close-${data.id}`;

        const zIndex = isSelected
          ? 36
          : isHovered || isFocused
          ? 32
          : isLastActive
          ? 24
          : 10 + idx;

        const hoverAngle = `${(data.hoverTilt * 2.9).toFixed(2)}deg`;

        return (
          <div
            key={data.id}
            aria-hidden="true"
            className={`puzzle-piece-lift-wrap ${isHovered ? 'is-hovered' : ''} ${
              isFocused ? 'is-focused' : ''
            } ${isPressed ? 'is-pressed' : ''} ${isSelected ? 'is-selected' : ''}`}
            style={
              {
                zIndex,
                transformOrigin: `${originXPct}% ${originYPct}%`,
                '--hover-angle': hoverAngle,
              } as React.CSSProperties
            }
          >
            <svg
              className="puzzle-svg puzzle-svg-piece"
              viewBox={VIEWBOX}
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <clipPath id={localClipId}>
                  <path d={geom.path} />
                </clipPath>
                <filter
                  id={localDeepShadowId}
                  x="-55%"
                  y="-55%"
                  width="210%"
                  height="240%"
                >
                  <feGaussianBlur stdDeviation="11" />
                </filter>
                <filter
                  id={localCloseShadowId}
                  x="-35%"
                  y="-35%"
                  width="170%"
                  height="200%"
                >
                  <feGaussianBlur stdDeviation="4.5" />
                </filter>
                <linearGradient id={localGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f6f7f5" />
                  <stop offset="55%" stopColor="#f1f2ef" />
                  <stop offset="100%" stopColor="#eaebe8" />
                </linearGradient>
                {/* Sculpted directional gallery shading revealed as the piece rises and twists */}
                <linearGradient id={localRaisedGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="46%" stopColor="#faf9f5" />
                  <stop offset="82%" stopColor="#ecece6" />
                  <stop offset="100%" stopColor="#dfe0da" />
                </linearGradient>
                <pattern
                  id={localGrainId}
                  width="14"
                  height="14"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="2" cy="3" r="0.45" fill="#18191a" opacity="0.03" />
                  <circle cx="9" cy="6" r="0.5" fill="#18191a" opacity="0.025" />
                  <circle cx="5" cy="11" r="0.4" fill="#18191a" opacity="0.03" />
                  <circle cx="12" cy="12" r="0.45" fill="#18191a" opacity="0.02" />
                </pattern>
              </defs>

              <g>
                {/* Pre-baked GPU-opacity floating 3D shadows (no per-frame CSS filter animation) */}
                <path
                  d={geom.path}
                  className="piece-float-shadow-deep"
                  filter={`url(#${localDeepShadowId})`}
                />
                <path
                  d={geom.path}
                  className="piece-float-shadow-close"
                  filter={`url(#${localCloseShadowId})`}
                />

                {/* 3D cardboard underside thickness edge revealed as the piece lifts */}
                <path d={geom.path} className="piece-extrusion" />

                <g clipPath={`url(#${localClipId})`}>
                  <rect
                    x={geom.x - 45}
                    y={geom.y - 45}
                    width={CELL_W + 90}
                    height={CELL_H + 90}
                    fill={`url(#${localGradId})`}
                  />

                  <rect
                    x={geom.x - 45}
                    y={geom.y - 45}
                    width={CELL_W + 90}
                    height={CELL_H + 90}
                    fill={`url(#${localRaisedGradId})`}
                    className="piece-sheen"
                  />

                  <rect
                    x={geom.x - 45}
                    y={geom.y - 45}
                    width={CELL_W + 90}
                    height={CELL_H + 90}
                    fill={`url(#${localGrainId})`}
                  />

                  <PieceTypography row={geom.row} col={geom.col} />

                  <path
                    d={geom.path}
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.92)"
                    strokeWidth="2.5"
                    transform="translate(1.25, 1.25)"
                  />

                  <path
                    d={geom.path}
                    fill="none"
                    stroke="rgba(20, 22, 24, 0.18)"
                    strokeWidth="2.6"
                    transform="translate(-1.25, -1.25)"
                  />
                </g>

                <path
                  d={geom.path}
                  fill="none"
                  stroke="rgba(22, 24, 26, 0.34)"
                  strokeWidth="1.05"
                  strokeLinejoin="round"
                  className="piece-outline"
                />
              </g>
            </svg>
          </div>
        );
      })}

      {/* ================================================================
          3. STATIONARY HIT-TEST LAYER (zIndex: 40):
             Exact resting piece footprints that NEVER move or rotate.
             Eliminates edge hover oscillation/flickering completely.
         ================================================================ */}
      <svg
        className="puzzle-svg puzzle-svg-hitlayer"
        viewBox={VIEWBOX}
        xmlns="http://www.w3.org/2000/svg"
      >
        {interactivePieces.map(({ geom, data }) => {
          const isSelected = selectedId === data.id;
          return (
            <path
              key={`hit-${data.id}`}
              d={geom.path}
              fill="transparent"
              className="piece-hit-target"
              role="button"
              tabIndex={0}
              aria-label={`${data.shortTitle} — ${data.category.toLowerCase()}. Press Enter to inspect.`}
              aria-pressed={isSelected}
              onPointerEnter={() => {
                setLastActiveId(data.id);
                onHover(data);
              }}
              onPointerLeave={() => {
                setPressedId((prev) => (prev === data.id ? null : prev));
                onHover(null);
              }}
              onPointerDown={() => setPressedId(data.id)}
              onPointerUp={() => setPressedId(null)}
              onPointerCancel={() => setPressedId(null)}
              onClick={() => {
                setLastActiveId(data.id);
                setPressedId(null);
                setFocusedId(null);
                onSelect(data);
              }}
              onFocus={() => {
                if (!keyboardModeRef.current) return;
                setLastActiveId(data.id);
                setFocusedId(data.id);
                onHover(data);
              }}
              onBlur={() => {
                setFocusedId((prev) => (prev === data.id ? null : prev));
                onHover(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setLastActiveId(data.id);
                  onSelect(data);
                }
              }}
            />
          );
        })}
      </svg>
    </div>
  );
};
