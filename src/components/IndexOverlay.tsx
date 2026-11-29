import React, { useEffect, useId, useLayoutEffect, useRef } from 'react';
import { PORTFOLIO_PIECES, PortfolioPieceData } from '../data/portfolio';
import { CELL_H, CELL_W, PIECE_GEOM_BY_COORD } from '../puzzle/geometry';
import { closeTopLayerDialog, supportsTopLayerExit } from '../utils/topLayer';

interface IndexOverlayProps {
  isOpen: boolean;
  selectedId: string | null;
  onClose: () => void;
  onSelect: (piece: PortfolioPieceData) => void;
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

export const IndexOverlay: React.FC<IndexOverlayProps> = React.memo(
  ({ isOpen, selectedId, onClose, onSelect }) => {
    const dialogRef = useRef<HTMLDialogElement | null>(null);
    const titleId = useId();

    useLayoutEffect(() => {
      const dialog = dialogRef.current;
      if (!dialog) return;

      if (isOpen) {
        dialog.removeAttribute('data-closing');
        if (!dialog.open) {
          dialog.showModal();
          dialog.focus({ preventScroll: true });
        }
      } else if (dialog.open) {
        void closeTopLayerDialog(dialog);
      }
    }, [isOpen]);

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

    const handleRequestClose = () => {
      const dialog = dialogRef.current;
      if (dialog && dialog.open) {
        void closeTopLayerDialog(dialog);
      } else {
        onClose();
      }
    };

    return (
      <dialog
        ref={dialogRef}
        tabIndex={-1}
        className="index-panel"
        aria-labelledby={titleId}
        {...({ closedby: 'any' } as React.DialogHTMLAttributes<HTMLDialogElement>)}
        onClose={onClose}
      >
        <div className="index-header">
          <h1 id={titleId} className="index-title">
            Index
          </h1>
          <button
            type="button"
            className="sheet-icon-btn"
            onClick={handleRequestClose}
            aria-label="Close index"
          >
            ×
          </button>
        </div>

        <ul className="index-list" role="list">
          {PORTFOLIO_PIECES.map((piece, idx) => {
            const active = selectedId === piece.id;
            const geom = PIECE_GEOM_BY_COORD.get(`${piece.row}-${piece.col}`);
            const pad = 42;
            const vb = geom
              ? `${geom.x - pad} ${geom.y - pad} ${CELL_W + pad * 2} ${CELL_H + pad * 2}`
              : undefined;

            return (
              <li
                key={piece.id}
                className="index-item"
                style={{ '--row-delay': `${idx * 18}ms` } as React.CSSProperties}
              >
                <button
                  type="button"
                  className={`index-row ${active ? 'is-active' : ''}`}
                  onClick={() => {
                    onClose();
                    onSelect(piece);
                  }}
                >
                  {geom && vb && (
                    <svg
                      className="index-piece-icon"
                      viewBox={vb}
                      width="28"
                      height="22"
                      aria-hidden="true"
                    >
                      <path
                        d={geom.path}
                        fill="#ecece8"
                        stroke="#161718"
                        strokeWidth="9"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                  <span className="index-main">
                    <strong>{piece.title}</strong>
                  </span>
                  <span className="index-cat">{CATEGORY_LABELS[piece.category]}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </dialog>
    );
  }
);

IndexOverlay.displayName = 'IndexOverlay';

export default IndexOverlay;
