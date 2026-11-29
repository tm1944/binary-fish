import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BOARD_HEIGHT,
  BOARD_PAD,
  BOARD_WIDTH,
  CELL_H,
  CELL_W,
  PIECE_GEOM_BY_COORD,
  PUZZLE_GEOMETRY,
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

interface InteractivePieceEntry {
  geom: PuzzlePieceGeometry;
  data: PortfolioPieceData;
  bx: number;
  by: number;
  boxStyle: React.CSSProperties;
  localViewBox: string;
  hoverAngle: string;
}

const TOTAL_W = BOARD_WIDTH + BOARD_PAD * 2;
const TOTAL_H = BOARD_HEIGHT + BOARD_PAD * 2;
const VIEWBOX = `${-BOARD_PAD} ${-BOARD_PAD} ${TOTAL_W} ${TOTAL_H}`;
const PIECE_PAD = 84;
const LOCAL_W = CELL_W + PIECE_PAD * 2;
const LOCAL_H = CELL_H + PIECE_PAD * 2;
const SHADOW_SCALE = 0.5;
const SHADOW_CANVAS_W = Math.round(LOCAL_W * SHADOW_SCALE);
const SHADOW_CANVAS_H = Math.round(LOCAL_H * SHADOW_SCALE);

interface PieceShadowCanvasProps {
  path: string;
  bx: number;
  by: number;
}

/**
 * Pre-bakes a true Gaussian drop shadow once onto a tiny half-resolution canvas
 * (~194x152px). Zero SVG <filter> elements, zero banding, and 100% static GPU
 * texture compositing during hover/lift animations.
 */
const PieceShadowCanvas: React.FC<PieceShadowCanvasProps> = React.memo(
  ({ path, bx, by }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, SHADOW_CANVAS_W, SHADOW_CANVAS_H);
      const shape = new Path2D(path);
      const offscreenX = 1200;

      ctx.save();
      ctx.setTransform(
        SHADOW_SCALE,
        0,
        0,
        SHADOW_SCALE,
        -bx * SHADOW_SCALE - offscreenX,
        -by * SHADOW_SCALE
      );
      ctx.fillStyle = '#0a0c0e';

      // Soft wide gallery ambient shadow
      ctx.shadowColor = 'rgba(10, 12, 14, 0.34)';
      ctx.shadowBlur = 11;
      ctx.shadowOffsetX = offscreenX;
      ctx.shadowOffsetY = 2;
      ctx.fill(shape);

      // Closer grounded shadow for physical depth
      ctx.shadowColor = 'rgba(10, 12, 14, 0.22)';
      ctx.shadowBlur = 4.5;
      ctx.shadowOffsetX = offscreenX;
      ctx.shadowOffsetY = -4;
      ctx.fill(shape);

      ctx.restore();
    }, [path, bx, by]);

    return (
      <canvas
        ref={canvasRef}
        className="piece-layer piece-shadow-layer"
        width={SHADOW_CANVAS_W}
        height={SHADOW_CANVAS_H}
        aria-hidden="true"
      />
    );
  }
);

PieceShadowCanvas.displayName = 'PieceShadowCanvas';

const INTERACTIVE_ENTRIES: InteractivePieceEntry[] = PUZZLE_GEOMETRY.pieces
  .map((geom): InteractivePieceEntry | null => {
    const data = PIECE_BY_COORD.get(geom.key);
    if (!data) return null;

    const bx = geom.x - PIECE_PAD;
    const by = geom.y - PIECE_PAD;

    return {
      geom,
      data,
      bx,
      by,
      boxStyle: {
        left: `${(((bx + BOARD_PAD) / TOTAL_W) * 100).toFixed(4)}%`,
        top: `${(((by + BOARD_PAD) / TOTAL_H) * 100).toFixed(4)}%`,
        width: `${((LOCAL_W / TOTAL_W) * 100).toFixed(4)}%`,
        height: `${((LOCAL_H / TOTAL_H) * 100).toFixed(4)}%`,
      },
      localViewBox: `${bx} ${by} ${LOCAL_W} ${LOCAL_H}`,
      hoverAngle: `${(data.hoverTilt * 2.9).toFixed(2)}deg`,
    };
  })
  .filter((item): item is InteractivePieceEntry => item !== null);

const WARM_PIECE_GEOM = PIECE_GEOM_BY_COORD.get('2-3');

/**
 * 100% static base board rendered once and cached by the GPU compositor.
 * - Single-pass <BoardArtwork /> (eliminates 25x duplicated <use> clones)
 * - Zero SVG <feTurbulence> or <feDropShadow> filters
 * - Zero per-frame repaints during hover or modal transitions
 */
const StaticBoardBase: React.FC = React.memo(() => {
  return (
    <>
      {/* Hardware-accelerated ambient board shadow matching exact board slab bounds */}
      <div className="puzzle-board-slab" aria-hidden="true" />

      <svg
        className="puzzle-svg puzzle-svg-base"
        viewBox={VIEWBOX}
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="cardboard-base" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f6f7f5" />
            <stop offset="52%" stopColor="#f1f2ef" />
            <stop offset="100%" stopColor="#eaebe8" />
          </linearGradient>

          {/* Ultra-light seamless archival rag-board grain (replaces CPU-heavy feTurbulence) */}
          <pattern
            id="board-paper-grain"
            width="48"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="5" cy="7" r="0.55" fill="#1a1917" opacity="0.028" />
            <circle cx="19" cy="4" r="0.45" fill="#1a1917" opacity="0.022" />
            <circle cx="34" cy="11" r="0.6" fill="#1a1917" opacity="0.026" />
            <circle cx="11" cy="21" r="0.5" fill="#1a1917" opacity="0.024" />
            <circle cx="27" cy="18" r="0.4" fill="#ffffff" opacity="0.035" />
            <circle cx="42" cy="24" r="0.55" fill="#1a1917" opacity="0.028" />
            <circle cx="7" cy="35" r="0.45" fill="#1a1917" opacity="0.022" />
            <circle cx="22" cy="31" r="0.6" fill="#1a1917" opacity="0.026" />
            <circle cx="38" cy="38" r="0.5" fill="#1a1917" opacity="0.024" />
            <circle cx="15" cy="44" r="0.45" fill="#1a1917" opacity="0.025" />
            <circle cx="31" cy="45" r="0.4" fill="#ffffff" opacity="0.03" />
            <circle cx="45" cy="9" r="0.45" fill="#1a1917" opacity="0.02" />
          </pattern>

          <clipPath id="board-bounds">
            <rect x="0" y="0" width={BOARD_WIDTH} height={BOARD_HEIGHT} rx="2" />
          </clipPath>

          {WARM_PIECE_GEOM && (
            <clipPath id="piece-clip-2-3">
              <path d={WARM_PIECE_GEOM.path} />
            </clipPath>
          )}

          {INTERACTIVE_ENTRIES.map(({ geom }) => (
            <clipPath key={`bed-clip-${geom.key}`} id={`bed-clip-${geom.key}`}>
              <path d={geom.path} />
            </clipPath>
          ))}
        </defs>

        {/* Single-pass static cardboard face, artwork, die-cut bevels, and paper grain */}
        <g clipPath="url(#board-bounds)">
          <rect
            x="0"
            y="0"
            width={BOARD_WIDTH}
            height={BOARD_HEIGHT}
            fill="url(#cardboard-base)"
          />

          <BoardArtwork />

          {/* Sunlit top-left & shadow bottom-right die-cut bevels along all seams */}
          <path
            d={PUZZLE_GEOMETRY.seamPath}
            fill="none"
            stroke="rgba(255, 255, 255, 0.88)"
            strokeWidth="2.2"
            strokeLinejoin="round"
            transform="translate(1.2, 1.2)"
          />
          <path
            d={PUZZLE_GEOMETRY.seamPath}
            fill="none"
            stroke="rgba(20, 22, 24, 0.15)"
            strokeWidth="2.3"
            strokeLinejoin="round"
            transform="translate(-1.2, -1.2)"
          />

          {/* Outer board edge bevels */}
          <path
            d={`M 1 ${BOARD_HEIGHT - 1} L 1 1 L ${BOARD_WIDTH - 1} 1`}
            fill="none"
            stroke="rgba(255, 255, 255, 0.85)"
            strokeWidth="2.2"
          />
          <path
            d={`M ${BOARD_WIDTH - 1} 1 L ${BOARD_WIDTH - 1} ${BOARD_HEIGHT - 1} L 1 ${BOARD_HEIGHT - 1}`}
            fill="none"
            stroke="rgba(20, 22, 24, 0.16)"
            strokeWidth="2.4"
          />

          {/* Tailored warm inner bevel on the Pacific Dusk focal piece [2,3] */}
          {WARM_PIECE_GEOM && (
            <g clipPath="url(#piece-clip-2-3)">
              <path
                d={WARM_PIECE_GEOM.path}
                fill="none"
                stroke="rgba(255, 248, 240, 0.44)"
                strokeWidth="2.4"
                transform="translate(1.25, 1.25)"
              />
              <path
                d={WARM_PIECE_GEOM.path}
                fill="none"
                stroke="rgba(18, 12, 10, 0.36)"
                strokeWidth="2.6"
                transform="translate(-1.25, -1.25)"
              />
            </g>
          )}

          {/* Crisp die-cut seam lines */}
          <path
            d={PUZZLE_GEOMETRY.seamPath}
            fill="none"
            stroke="rgba(22, 24, 26, 0.34)"
            strokeWidth="1.05"
            strokeLinejoin="round"
          />

          {/* Unified matte paper grain */}
          <rect
            x="0"
            y="0"
            width={BOARD_WIDTH}
            height={BOARD_HEIGHT}
            fill="url(#board-paper-grain)"
          />
        </g>

        {/* Crisp board perimeter hairline */}
        <rect
          x="0.5"
          y="0.5"
          width={BOARD_WIDTH - 1}
          height={BOARD_HEIGHT - 1}
          rx="2"
          fill="none"
          stroke="rgba(22, 24, 26, 0.34)"
          strokeWidth="1.05"
        />

        {/* Static recessed die-cut sockets revealed physically whenever an interactive piece lifts */}
        <g>
          {INTERACTIVE_ENTRIES.map(({ geom }) => (
            <g key={`bed-${geom.key}`}>
              <path d={geom.path} fill="#c6c8c2" />
              <g clipPath={`url(#bed-clip-${geom.key})`}>
                <path
                  d={geom.path}
                  fill="none"
                  stroke="rgba(12, 14, 16, 0.38)"
                  strokeWidth="10"
                  strokeLinejoin="round"
                  transform="translate(3, 5)"
                />
                <path
                  d={geom.path}
                  fill="none"
                  stroke="rgba(12, 14, 16, 0.22)"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                  transform="translate(1.2, 2)"
                />
                <path
                  d={geom.path}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.48)"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                  transform="translate(-1.5, -2)"
                />
              </g>
              <path
                d={geom.path}
                fill="none"
                stroke="rgba(22, 24, 26, 0.26)"
                strokeWidth="1"
                strokeLinejoin="round"
              />
            </g>
          ))}
        </g>
      </svg>
    </>
  );
});

StaticBoardBase.displayName = 'StaticBoardBase';

interface InteractivePieceLayerProps {
  entry: InteractivePieceEntry;
  idx: number;
  isHovered: boolean;
  isFocused: boolean;
  isPressed: boolean;
  isSelected: boolean;
  isLastActive: boolean;
}

/**
 * Tightly cropped (~10x smaller texture area) GPU-composited piece layer.
 * Every animated property is strictly transform or opacity on root <svg>/<div> elements
 * with zero SVG filters and zero per-frame SVG repaints.
 */
const InteractivePieceLayer: React.FC<InteractivePieceLayerProps> = React.memo(
  ({ entry, idx, isHovered, isFocused, isPressed, isSelected, isLastActive }) => {
    const { geom, data, bx, by, boxStyle, localViewBox, hoverAngle } = entry;
    const localClipId = `interactive-clip-${data.id}`;
    const localGradId = `interactive-grad-${data.id}`;
    const localSheenId = `interactive-sheen-${data.id}`;
    const localGrainId = `interactive-grain-${data.id}`;

    const zIndex = isSelected
      ? 36
      : isHovered || isFocused
      ? 32
      : isLastActive
      ? 24
      : 10 + idx;

    const style = useMemo(
      () =>
        ({
          ...boxStyle,
          zIndex,
          '--hover-angle': hoverAngle,
        }) as React.CSSProperties,
      [boxStyle, zIndex, hoverAngle]
    );

    return (
      <div
        aria-hidden="true"
        className={`puzzle-piece-lift-wrap ${isHovered ? 'is-hovered' : ''} ${
          isFocused ? 'is-focused' : ''
        } ${isPressed ? 'is-pressed' : ''} ${isSelected ? 'is-selected' : ''}`}
        style={style}
      >
        {/* 1. Pre-baked Gaussian canvas shadow (0 SVG filters, pure GPU opacity + transform) */}
        <PieceShadowCanvas path={geom.path} bx={bx} by={by} />

        {/* 2. 3D cardboard underside thickness edge (pure GPU opacity + transform) */}
        <svg
          className="piece-layer piece-extrusion-layer"
          viewBox={localViewBox}
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d={geom.path}
            fill="#b8bab4"
            stroke="rgba(20, 22, 24, 0.36)"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
        </svg>

        {/* 3. Static crisp cardboard piece face (painted once, never repaints on hover) */}
        <svg
          className="piece-layer piece-face-layer"
          viewBox={localViewBox}
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <clipPath id={localClipId}>
              <path d={geom.path} />
            </clipPath>
            <linearGradient id={localGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f6f7f5" />
              <stop offset="55%" stopColor="#f1f2ef" />
              <stop offset="100%" stopColor="#eaebe8" />
            </linearGradient>
            <pattern
              id={localGrainId}
              width="16"
              height="16"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="3" cy="4" r="0.45" fill="#18191a" opacity="0.028" />
              <circle cx="11" cy="7" r="0.5" fill="#18191a" opacity="0.024" />
              <circle cx="6" cy="13" r="0.4" fill="#18191a" opacity="0.026" />
              <circle cx="14" cy="13" r="0.45" fill="#18191a" opacity="0.02" />
            </pattern>
          </defs>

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
          />
        </svg>

        {/* 4. Overhead gallery sheen & crisp lifted rim (pure GPU opacity) */}
        <svg
          className="piece-layer piece-highlight-layer"
          viewBox={localViewBox}
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id={localSheenId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.48" />
              <stop offset="46%" stopColor="#faf9f5" stopOpacity="0.2" />
              <stop offset="82%" stopColor="#ecece6" stopOpacity="0" />
              <stop offset="100%" stopColor="#1a1c1e" stopOpacity="0.045" />
            </linearGradient>
          </defs>
          <path
            d={geom.path}
            fill={`url(#${localSheenId})`}
            stroke="rgba(20, 22, 24, 0.44)"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
        </svg>

        {/* 5. High-contrast keyboard focus rim (only mounted while keyboard-focused) */}
        {isFocused && (
          <svg
            className="piece-layer piece-focus-layer"
            viewBox={localViewBox}
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d={geom.path}
              fill="none"
              stroke="#161718"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
    );
  }
);

InteractivePieceLayer.displayName = 'InteractivePieceLayer';

interface HitTestLayerProps {
  selectedId: string | null;
  onEnterPiece: (piece: PortfolioPieceData, pointerType: string) => void;
  onLeavePiece: (pieceId: string, pointerType: string) => void;
  onDownPiece: (pieceId: string) => void;
  onUpPiece: () => void;
  onClickPiece: (piece: PortfolioPieceData) => void;
  onFocusPiece: (piece: PortfolioPieceData) => void;
  onBlurPiece: (pieceId: string) => void;
}

const HitTestLayer: React.FC<HitTestLayerProps> = React.memo(
  ({
    selectedId,
    onEnterPiece,
    onLeavePiece,
    onDownPiece,
    onUpPiece,
    onClickPiece,
    onFocusPiece,
    onBlurPiece,
  }) => {
    return (
      <svg
        className="puzzle-svg puzzle-svg-hitlayer"
        viewBox={VIEWBOX}
        xmlns="http://www.w3.org/2000/svg"
      >
        {INTERACTIVE_ENTRIES.map(({ geom, data }) => {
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
              onPointerEnter={(e) => onEnterPiece(data, e.pointerType)}
              onPointerLeave={(e) => onLeavePiece(data.id, e.pointerType)}
              onPointerDown={() => onDownPiece(data.id)}
              onPointerUp={onUpPiece}
              onPointerCancel={onUpPiece}
              onClick={() => onClickPiece(data)}
              onFocus={() => onFocusPiece(data)}
              onBlur={() => onBlurPiece(data.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onClickPiece(data);
                }
              }}
            />
          );
        })}
      </svg>
    );
  }
);

HitTestLayer.displayName = 'HitTestLayer';

export const PuzzleBoard: React.FC<PuzzleBoardProps> = React.memo(
  ({ selectedId, hoveredId, onSelect, onHover }) => {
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

    const handleEnterPiece = useCallback(
      (data: PortfolioPieceData, pointerType: string) => {
        // Ignore synthetic touch hover so pieces never stay stuck lifted after tapping on mobile
        if (pointerType === 'touch') return;
        setLastActiveId(data.id);
        onHover(data);
      },
      [onHover]
    );

    const handleLeavePiece = useCallback(
      (pieceId: string, pointerType: string) => {
        if (pointerType === 'touch') return;
        setPressedId((prev) => (prev === pieceId ? null : prev));
        onHover(null);
      },
      [onHover]
    );

    const handleDownPiece = useCallback((pieceId: string) => {
      setPressedId(pieceId);
    }, []);

    const handleUpPiece = useCallback(() => {
      setPressedId(null);
    }, []);

    const handleClickPiece = useCallback(
      (data: PortfolioPieceData) => {
        setLastActiveId(data.id);
        setPressedId(null);
        setFocusedId(null);
        onSelect(data);
      },
      [onSelect]
    );

    const handleFocusPiece = useCallback(
      (data: PortfolioPieceData) => {
        if (!keyboardModeRef.current) return;
        setLastActiveId(data.id);
        setFocusedId(data.id);
        onHover(data);
      },
      [onHover]
    );

    const handleBlurPiece = useCallback(
      (pieceId: string) => {
        setFocusedId((prev) => (prev === pieceId ? null : prev));
        onHover(null);
      },
      [onHover]
    );

    return (
      <div
        className={`puzzle-stage ${selectedId ? 'has-selection' : ''} ${
          hoveredId || focusedId ? 'has-hover' : ''
        }`}
        role="region"
        aria-label="Interactive portfolio jigsaw puzzle"
      >
        <StaticBoardBase />

        {INTERACTIVE_ENTRIES.map((entry, idx) => {
          const id = entry.data.id;
          return (
            <InteractivePieceLayer
              key={id}
              entry={entry}
              idx={idx}
              isHovered={hoveredId === id}
              isFocused={focusedId === id}
              isPressed={pressedId === id}
              isSelected={selectedId === id}
              isLastActive={lastActiveId === id}
            />
          );
        })}

        <HitTestLayer
          selectedId={selectedId}
          onEnterPiece={handleEnterPiece}
          onLeavePiece={handleLeavePiece}
          onDownPiece={handleDownPiece}
          onUpPiece={handleUpPiece}
          onClickPiece={handleClickPiece}
          onFocusPiece={handleFocusPiece}
          onBlurPiece={handleBlurPiece}
        />
      </div>
    );
  }
);

PuzzleBoard.displayName = 'PuzzleBoard';
