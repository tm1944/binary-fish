import React, { useCallback, useState } from 'react';
import { PuzzleBoard } from './components/PuzzleBoard';
import { DetailSheet } from './components/DetailSheet';
import { IndexOverlay } from './components/IndexOverlay';
import {
  PIECE_BY_ID,
  PortfolioPieceData,
  PROFILE,
} from './data/portfolio';

export const App: React.FC = () => {
  const [selectedPiece, setSelectedPiece] = useState<PortfolioPieceData | null>(null);
  const [hoveredPiece, setHoveredPiece] = useState<PortfolioPieceData | null>(null);
  const [indexOpen, setIndexOpen] = useState(false);

  const handleSelect = useCallback((piece: PortfolioPieceData) => {
    setSelectedPiece((prev) => (prev?.id === piece.id ? null : piece));
  }, []);

  const handleNavigate = useCallback((piece: PortfolioPieceData) => {
    setSelectedPiece(piece);
  }, []);

  const activeCaptionPiece = hoveredPiece ?? selectedPiece;

  const openById = (id: string) => {
    const target = PIECE_BY_ID.get(id);
    if (target) setSelectedPiece(target);
  };

  return (
    <div className={`page-shell ${selectedPiece || indexOpen ? 'has-overlay' : ''}`}>
      <header className="topbar">
        <h1 className="brand-heading">
          <button
            type="button"
            className="brand-link"
            onClick={() => setSelectedPiece(null)}
            aria-label="Tallal Mohar, reset puzzle view"
          >
            <span className="brand-name">{PROFILE.name}</span>
          </button>
        </h1>

        <nav className="topbar-nav" aria-label="Quick">
          <button
            type="button"
            className="nav-ghost"
            onClick={() => setIndexOpen(true)}
          >
            Index
          </button>
          <a
            className="nav-ghost"
            href={PROFILE.links.resumePdf}
            target="_blank"
            rel="noreferrer"
          >
            Resume ↗
          </a>
          <button
            type="button"
            className={`nav-ghost ${selectedPiece?.id === 'contact' ? 'is-active' : ''}`}
            onClick={() => openById('contact')}
          >
            Contact
          </button>
        </nav>
      </header>

      <main className="gallery-main">
        <div className="puzzle-frame-wrap">
          <PuzzleBoard
            selectedId={selectedPiece?.id ?? null}
            hoveredId={hoveredPiece?.id ?? null}
            onSelect={handleSelect}
            onHover={setHoveredPiece}
          />

          {/* Quiet live title only when hovering or inspecting a piece (no idle filler cue) */}
          <div className={`puzzle-caption ${activeCaptionPiece ? 'is-visible' : ''}`}>
            {activeCaptionPiece && (
              <span className="caption-title">{activeCaptionPiece.shortTitle}</span>
            )}
          </div>
        </div>

        <DetailSheet
          piece={selectedPiece}
          onClose={() => setSelectedPiece(null)}
          onNavigate={handleNavigate}
        />
        <IndexOverlay
          isOpen={indexOpen}
          selectedId={selectedPiece?.id ?? null}
          onClose={() => setIndexOpen(false)}
          onSelect={handleNavigate}
        />
      </main>
    </div>
  );
};

export default App;
