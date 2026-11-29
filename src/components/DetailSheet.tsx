import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import {
  PORTFOLIO_PIECES,
  PortfolioPieceData,
  PROFILE,
} from '../data/portfolio';
import {
  CELL_H,
  CELL_W,
  COLS,
  PIECE_GEOM_BY_COORD,
  ROWS,
} from '../puzzle/geometry';
import { closeTopLayerDialog, supportsTopLayerExit } from '../utils/topLayer';

interface DetailSheetProps {
  piece: PortfolioPieceData | null;
  onClose: () => void;
  onNavigate: (piece: PortfolioPieceData) => void;
}

const CATEGORY_LABELS: Record<PortfolioPieceData['category'], string> = {
  EXPERIENCE: 'Experience',
  PROJECT: 'Project',
  ABOUT: 'About',
  EDUCATION: 'Education',
  SKILLS: 'Skills',
  RESUME: 'Resume',
  CONTACT: 'Contact',
};

const PieceStamp: React.FC<{ row: number; col: number }> = React.memo(({ row, col }) => {
  const geom = PIECE_GEOM_BY_COORD.get(`${row}-${col}`);

  if (!geom) return null;

  const pad = 42;
  const vb = `${geom.x - pad} ${geom.y - pad} ${CELL_W + pad * 2} ${CELL_H + pad * 2}`;

  return (
    <svg
      className="piece-stamp"
      viewBox={vb}
      width="54"
      height="42"
      aria-hidden="true"
    >
      <path
        d={geom.path}
        fill="#f0f1ee"
        stroke="#161718"
        strokeWidth="5.5"
        strokeLinejoin="round"
      />
    </svg>
  );
});

PieceStamp.displayName = 'PieceStamp';

function renderHighlightedText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <mark key={idx} className="bullet-highlight">
          {part.slice(2, -2)}
        </mark>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const DetailSheet: React.FC<DetailSheetProps> = React.memo(
  ({ piece, onClose, onNavigate }) => {
    const dialogRef = useRef<HTMLDialogElement | null>(null);
    const titleId = useId();
    const [copiedField, setCopiedField] = useState<string | null>(null);
    const [displayedPiece, setDisplayedPiece] = useState<PortfolioPieceData | null>(piece);
    const [slideDir, setSlideDir] = useState<'none' | 'next' | 'prev'>('none');

    useEffect(() => {
      if (piece) {
        setDisplayedPiece(piece);
      }
    }, [piece]);

    useLayoutEffect(() => {
      const dialog = dialogRef.current;
      if (!dialog) return;

      if (piece) {
        dialog.removeAttribute('data-closing');
        if (!dialog.open) {
          setSlideDir('none');
          dialog.showModal();
          dialog.focus({ preventScroll: true });
        }
      } else if (dialog.open) {
        void closeTopLayerDialog(dialog);
      }
    }, [piece]);

    useEffect(() => {
      const dialog = dialogRef.current;
      if (!dialog) return;

      const handleCancel = (e: Event) => {
        if (!supportsTopLayerExit()) {
          e.preventDefault();
          void closeTopLayerDialog(dialog);
        }
      };

      dialog.addEventListener('cancel', handleCancel);
      return () => dialog.removeEventListener('cancel', handleCancel);
    }, []);

    useEffect(() => {
      const dialog = dialogRef.current;
      if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };

      let pressedOutside = false;
      const handlePointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const handlePointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          void closeTopLayerDialog(dialog);
        }
        pressedOutside = false;
      };

      dialog.addEventListener('pointerdown', handlePointerDown);
      dialog.addEventListener('pointerup', handlePointerUp);
      return () => {
        dialog.removeEventListener('pointerdown', handlePointerDown);
        dialog.removeEventListener('pointerup', handlePointerUp);
      };
    }, []);

    const active = piece ?? displayedPiece;
    const currentIdx = active
      ? PORTFOLIO_PIECES.findIndex((p) => p.id === active.id)
      : 0;
    const prevPiece =
      PORTFOLIO_PIECES[
        (currentIdx - 1 + PORTFOLIO_PIECES.length) % PORTFOLIO_PIECES.length
      ];
    const nextPiece =
      PORTFOLIO_PIECES[(currentIdx + 1) % PORTFOLIO_PIECES.length];

    const stepTo = (target: PortfolioPieceData, dir: 'next' | 'prev') => {
      setSlideDir(dir);
      onNavigate(target);
    };

    const handleCopy = async (label: string, value: string) => {
      try {
        await navigator.clipboard.writeText(value);
        setCopiedField(label);
        window.setTimeout(() => setCopiedField(null), 1800);
      } catch {
        // Clipboard access unavailable
      }
    };

    const handleRequestClose = () => {
      const dialog = dialogRef.current;
      if (dialog && dialog.open) {
        void closeTopLayerDialog(dialog);
      } else {
        onClose();
      }
    };

    // Subtly bias desktop transform-origin toward the clicked region of the board
    const rawOriginX = active ? Math.round(((active.col + 0.5) / COLS) * 100) : 50;
    const rawOriginY = active ? Math.round(((active.row + 0.5) / ROWS) * 100) : 50;
    const originX = `${Math.min(72, Math.max(28, rawOriginX))}%`;
    const originY = `${Math.min(72, Math.max(28, rawOriginY))}%`;

    return (
      <dialog
        ref={dialogRef}
        tabIndex={-1}
        className="detail-sheet"
        aria-labelledby={titleId}
        style={{ transformOrigin: `${originX} ${originY}` }}
        {...({ closedby: 'any' } as React.DialogHTMLAttributes<HTMLDialogElement>)}
        onClose={onClose}
        onKeyDown={(e) => {
          if (!active) return;
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            stepTo(nextPiece, 'next');
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            stepTo(prevPiece, 'prev');
          }
        }}
      >
        {active && (
          <>
            <div className="sheet-topbar">
              <span className="sheet-category">{CATEGORY_LABELS[active.category]}</span>

              <div className="sheet-controls">
                <button
                  type="button"
                  className="sheet-icon-btn"
                  onClick={() => stepTo(prevPiece, 'prev')}
                  aria-label={`Previous piece: ${prevPiece.title}`}
                >
                  ←
                </button>
                <button
                  type="button"
                  className="sheet-icon-btn"
                  onClick={() => stepTo(nextPiece, 'next')}
                  aria-label={`Next piece: ${nextPiece.title}`}
                >
                  →
                </button>
                <button
                  type="button"
                  className="sheet-icon-btn sheet-close-btn"
                  onClick={handleRequestClose}
                  aria-label="Close dialog"
                >
                  ×
                </button>
              </div>
            </div>

            <div
              className={`sheet-body ${
                slideDir === 'next'
                  ? 'slide-next'
                  : slideDir === 'prev'
                  ? 'slide-prev'
                  : ''
              }`}
              key={active.id}
            >
              <header className="sheet-header">
                <div className="sheet-title-wrap">
                  <div className="sheet-title-line">
                    <h1 id={titleId} className="sheet-title">
                      {active.title}
                    </h1>
                    {active.category === 'EXPERIENCE' && active.subtitle && (
                      <span className="sheet-inline-role">{active.subtitle}</span>
                    )}
                  </div>
                </div>
                <PieceStamp row={active.row} col={active.col} />
              </header>

              {active.bullets && active.bullets.length > 0 && (
                <section className="sheet-section">
                  <ul className="sheet-bullets">
                    {active.bullets.map((bullet, i) => (
                      <li key={i}>{renderHighlightedText(bullet)}</li>
                    ))}
                  </ul>
                </section>
              )}

              {(active.category === 'EXPERIENCE' || active.category === 'PROJECT') && (
                <div className="sheet-resume-note">
                  <span>Full details in the</span>
                  <a
                    href={PROFILE.links.resumePdf}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-link-btn"
                  >
                    View Resume PDF ↗
                  </a>
                </div>
              )}

              {active.id === 'skills' && (
                <section className="sheet-section skills-matrix">
                  {PROFILE.skills.map((group) => (
                    <div key={group.group} className="skill-group">
                      <h2 className="sheet-section-label">{group.group}</h2>
                      <p className="skill-inline-list">{group.items.join(' · ')}</p>
                    </div>
                  ))}
                </section>
              )}

              {active.id === 'resume' && (
                <section className="sheet-section resume-overview">
                  <div className="resume-actions">
                    <a
                      className="btn-primary"
                      href={PROFILE.links.resumePdf}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View Resume PDF ↗
                    </a>
                    <a
                      className="inline-link-btn resume-download-link"
                      href={PROFILE.links.resumePdf}
                      download="Tallal_Mohar_Resume.pdf"
                    >
                      Download copy
                    </a>
                  </div>
                </section>
              )}

              {active.id === 'contact' && (
                <section className="sheet-section contact-panel">
                  <div className="contact-row">
                    <div className="contact-info">
                      <div className="contact-label">Email</div>
                      <a className="contact-value" href={`mailto:${PROFILE.email}`}>
                        {PROFILE.email}
                      </a>
                    </div>
                    <button
                      type="button"
                      className="btn-copy"
                      aria-label="Copy email address"
                      onClick={() => handleCopy('email', PROFILE.email)}
                    >
                      {copiedField === 'email' ? 'Copied' : 'Copy'}
                    </button>
                  </div>

                  <div className="contact-row">
                    <div className="contact-info">
                      <div className="contact-label">Phone</div>
                      <a className="contact-value" href={`tel:${PROFILE.phone}`}>
                        {PROFILE.phone}
                      </a>
                    </div>
                    <button
                      type="button"
                      className="btn-copy"
                      aria-label="Copy phone number"
                      onClick={() => handleCopy('phone', PROFILE.phone)}
                    >
                      {copiedField === 'phone' ? 'Copied' : 'Copy'}
                    </button>
                  </div>

                  <div className="contact-row">
                    <div className="contact-info">
                      <div className="contact-label">Work authorization</div>
                      <div className="contact-value">{PROFILE.citizenship}</div>
                    </div>
                    <span className="contact-meta">US / CA</span>
                  </div>

                  <div className="contact-links">
                    <a
                      className="btn-primary"
                      href={`mailto:${PROFILE.email}?subject=Hello%20Tallal`}
                    >
                      Send email ↗
                    </a>
                    <a
                      className="inline-link-btn contact-text-link"
                      href={PROFILE.links.github}
                      target="_blank"
                      rel="noreferrer"
                    >
                      GitHub ↗
                    </a>
                    <a
                      className="inline-link-btn contact-text-link"
                      href={PROFILE.links.linkedin}
                      target="_blank"
                      rel="noreferrer"
                    >
                      LinkedIn ↗
                    </a>
                  </div>

                  <div className="visually-hidden" role="status" aria-live="polite">
                    {copiedField ? `Copied ${copiedField} to clipboard.` : ''}
                  </div>
                </section>
              )}

              {active.links && active.links.length > 0 && active.id !== 'contact' && (
                <div className="sheet-links">
                  {active.links.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target={link.external ? '_blank' : undefined}
                      rel={link.external ? 'noreferrer' : undefined}
                      className="btn-secondary"
                    >
                      {link.label} ↗
                    </a>
                  ))}
                </div>
              )}
            </div>

            <footer className="sheet-footer">
              <button
                type="button"
                className="sheet-nav-link"
                onClick={() => stepTo(prevPiece, 'prev')}
              >
                <span className="sheet-nav-arrow" aria-hidden="true">←</span>
                <span className="sheet-nav-label">{prevPiece.title}</span>
              </button>
              <button
                type="button"
                className="sheet-nav-link sheet-nav-next"
                onClick={() => stepTo(nextPiece, 'next')}
              >
                <span className="sheet-nav-label">{nextPiece.title}</span>
                <span className="sheet-nav-arrow" aria-hidden="true">→</span>
              </button>
            </footer>
          </>
        )}
      </dialog>
    );
  }
);

DetailSheet.displayName = 'DetailSheet';

export default DetailSheet;
