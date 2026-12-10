import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { CardEtching } from './CardEtching';
import { PROFILE } from '../data/portfolio';
import { clickSound } from '../utils/clickSound';
import '../styles/card.css';

const serial = '683152';
const fields = [
  ['Name', PROFILE.name], ['Age', '23'],
  ['Affiliation', PROFILE.role], ['Clearance', 'Level I'],
];

const stamps = (
  <svg className="stamps" viewBox="0 0 280 165" fill="none" stroke="currentColor" strokeWidth="2.2">
    <g transform="translate(46 45) rotate(-10)" stroke="#125783">
      <rect x="-41" y="-32" width="82" height="64" rx="12"/>
      <g transform="translate(0 -9) scale(.78)">
        <path d="M-26 13 -8 -15 2 1 11 -10 26 13Z M-15 -4 -8 -1 -4 -8 M-14 20H14"/>
        <circle cx="12" cy="-19" r="4"/>
      </g>
      <text y="23" stroke="none" fill="#125783" fontSize="8.4" textLength="69" lengthAdjust="spacingAndGlyphs">Silicon Valley</text>
    </g>
    <g transform="translate(139 44) rotate(7)" stroke="#8b395a">
      <rect x="-44" y="-32" width="88" height="64" rx="8"/>
      <path d="M-37 1H37 M0 -26 4 -17 14 -17 6 -11 9 -3 0 -8 -9 -3 -6 -11 -14 -17 -4 -17Z"/>
      <text y="21" fill="#8b395a" stroke="none" fontSize="20">AUS</text>
    </g>
    <g transform="translate(235 47) rotate(-10)" stroke="#06604f">
      <circle r="39"/><circle r="34" strokeDasharray="3 2"/>
      <mask id="crescent" maskUnits="userSpaceOnUse" x="-23" y="-29" width="46" height="42" stroke="none">
        <circle cx="-2" cy="-8" r="17.5" fill="white"/>
        <circle cx="4" cy="-12" r="16.5" fill="black"/>
      </mask>
      <circle cx="-2" cy="-8" r="17.5" mask="url(#crescent)" fill="#06604f" stroke="none"/>
      <path fill="#06604f" stroke="none" d="M10 -22 12 -17 18 -17 13 -14 15 -9 10 -12 5 -9 7 -14 2 -17 8 -17Z"/>
      <text y="21" fill="#06604f" stroke="none" fontSize="9.5">Pakistan</text>
    </g>
    <g transform="translate(63 122) rotate(-7)" stroke="#694185">
      <path d="M-48 -23H48V23H-48Z M-42 -17H42V17H-42Z"/>
      <text y="7" stroke="none" fill="#694185" fontSize="21">YVR</text>
    </g>
    <g transform="translate(193 123) rotate(4)" stroke="#214582">
      <rect x="-69" y="-31" width="138" height="62" rx="3"/>
      <path d="M-61 3H61 M-33 -24V6 M-27 -24V6 M27 -24V6 M33 -24V6 M-60 2Q-43 -5 -30 -22Q0 16 30 -22Q43 -5 60 2"/>
      <text y="23" stroke="none" fill="#214582" fontSize="14" textLength="112" lengthAdjust="spacingAndGlyphs">San Francisco</text>
    </g>
  </svg>
);

export function IdentityCard() {
  const [back, setBack] = useState(false);
  const [showFlip, setShowFlip] = useState(false);
  useEffect(() => {
    let timer: number;
    const reveal = () => { timer = window.setTimeout(() => setShowFlip(true), 2000); };
    if (document.readyState === 'complete') reveal();
    else window.addEventListener('load', reveal, { once: true });
    return () => {
      window.removeEventListener('load', reveal);
      window.clearTimeout(timer);
    };
  }, []);

  const start = useRef<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);

  function track(e: PointerEvent<HTMLButtonElement>) {
    if (start.current !== null && Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 8) dragged.current = true;
    const rect = e.currentTarget.getBoundingClientRect();
    const unit = (v: number) => Math.max(-1, Math.min(1, v * 2 - 1));
    const style = e.currentTarget.style;
    const x = unit((e.clientX - rect.left) / rect.width);
    const y = unit((e.clientY - rect.top) / rect.height);
    style.setProperty('--x', String(x));
    style.setProperty('--y', String(y));
  }

  function reset(e: PointerEvent<HTMLButtonElement>) {
    e.currentTarget.style.removeProperty('--x');
    e.currentTarget.style.removeProperty('--y');
    start.current = null;
  }

  function flip() {
    setBack(value => !value);
    void clickSound().catch(() => {});
  }

  return (
    <div className="identity">
      <button type="button" className="pass" aria-pressed={back}
        aria-label={back ? `Pass ${serial}. Silicon Valley, Vancouver, Austin, San Francisco and Pakistan. Flip to front` : `Identity card ${serial}. Tallal Mohar, age 23, software engineer, clearance Level I. Flip to back`}
        onPointerDown={e => {
          start.current = { x: e.clientX, y: e.clientY };
          dragged.current = false;
          e.currentTarget.setPointerCapture(e.pointerId);
          track(e);
        }}
        onPointerEnter={track} onPointerMove={track} onPointerLeave={reset} onPointerCancel={reset}
        onPointerUp={e => { start.current = null; if (e.pointerType !== 'mouse' || dragged.current) reset(e); }}
        onClick={e => {
          if (e.detail && dragged.current) return;
          flip();
        }}>
        <span className="pass-tilt" aria-hidden="true">
          <span className="pass-turn">
            <span className="pass-face">
              <CardEtching />
              <span className="pass-row"><b>Identity card</b><span>{serial}</span></span>
              <span className="fields">
                {fields.map(([label, value]) => (
                  <span key={label}><small>{label}</small>{value}</span>
                ))}
              </span>
            </span>
            <span className="pass-face pass-back">
              <CardEtching back />
              <b>Pass</b>
              {stamps}
              <span className="pass-row"><span>Level I</span><span>{serial}</span></span>
            </span>
          </span>
        </span>
      </button>
      <div className="flip-zone">
        <button type="button" className="flip" hidden={!showFlip} onClick={flip} aria-label={back ? 'Flip ID to front' : 'Flip ID to back'}>
          <span className="keycap">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 10a9 9 0 0 1 15-4l2 2m0-5v5h-5M21 14a9 9 0 0 1-15 4l-2-2m0 5v-5h5"/>
            </svg>
            Flip ID
          </span>
        </button>
      </div>
    </div>
  );
}
