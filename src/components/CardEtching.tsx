import { useId, type RefObject } from 'react';
import { Pine } from './Pine';

const round = (n: number) => Number(n.toFixed(2));

// Etched salmon filaments — fixed in the polycarbonate, catching light as the card tilts.
const fishFilaments = Array.from({ length: 31 }, (_, i) => {
  const y = (i - 15) / 15;
  return `M5 56 Q56 ${round(56 + 75 * y)} 122 ${round(56 + 5 * y)} Q143 ${round(56 - 5 * y)} ${round(152 + 23 * y * y)} ${round(56 - 41 * y)}`;
}).join(' ');

// Banknote / passport spirograph rosette behind the fish emblem.
const rosettePath = (() => {
  const cx = 108;
  const cy = 152;
  const parts: string[] = [];
  for (let ring = 0; ring < 3; ring++) {
    const R = 48 + ring * 13;
    const amp = 4.2 + ring * 1.1;
    const petals = 18 + ring * 6;
    const steps = 220;
    let d = '';
    for (let s = 0; s <= steps; s++) {
      const a = (s / steps) * Math.PI * 2;
      const r = R + amp * Math.sin(petals * a + ring * 0.9);
      const x = round(cx + Math.cos(a) * r);
      const y = round(cy + Math.sin(a) * r);
      d += s === 0 ? `M${x} ${y}` : ` L${x} ${y}`;
    }
    parts.push(d + 'Z');
  }
  return parts.join(' ');
})();

// Top-left crisp parallel woven periwinkle chevron bands (strictly parallel, zero crossing).
const topLeftChevron = Array.from({ length: 19 }, (_, i) => {
  const o = i * 4.5;
  return `M-12 ${round(-4 + o)} L${round(76)} ${round(42 + o)} L${round(196)} ${round(-18 + o)}`;
}).join(' ');

// Bottom-right isometric nested chevron bands framing the embossed monogram.
const bottomRightChevron = Array.from({ length: 22 }, (_, i) => {
  const o = i * 4.6;
  return `M522 ${round(104 + o)} L${round(332 + o * 0.72)} ${round(202 + o * 0.42)} L${round(516 + o * 0.35)} ${round(298 + o * 0.48)}`;
}).join(' ');

// Diagonal rose-pink & cyan geometric security ribbons behind the card fields.
const roseRibbon = Array.from({ length: 9 }, (_, i) => {
  const o = i * 3.8;
  return `M${round(218 + o * 0.7)} -8 L${round(184 + o * 1.1)} ${round(56 + o * 0.55)} L${round(396 + o * 0.6)} ${round(182 + o * 0.75)} L${round(256 + o * 0.85)} 312`;
}).join(' ');

const cyanRibbon = Array.from({ length: 8 }, (_, i) => {
  const o = i * 4.2;
  return `M${round(258 + o * 0.95)} -8 L${round(224 + o * 1.05)} ${round(54 + o * 0.65)} L${round(434 + o * 0.65)} ${round(178 + o * 0.72)} L${round(304 + o * 0.85)} 312`;
}).join(' ');

// Stacked isometric emerald/turquoise contour ridges along top-right and bottom edges.
function makeIsoStack(x0: number, y0: number, w: number, h: number, layers: number, stepY = 3.2) {
  const lines: string[] = [];
  for (let i = 0; i < layers; i++) {
    const y = round(y0 + i * stepY);
    const xL = round(x0 - w);
    const xR = round(x0 + w);
    const yMid = round(y + h);
    const yBot = round(y + h * 2);
    lines.push(`M${xL} ${yMid} L${x0} ${y} L${xR} ${yMid} L${x0} ${yBot} Z`);
  }
  return lines.join(' ');
}

const emeraldRidges = [
  makeIsoStack(308, -10, 32, 16, 13, 3.1),
  makeIsoStack(356, 8, 28, 14, 11, 3.1),
  makeIsoStack(418, 26, 30, 15, 14, 3.2),
  makeIsoStack(468, 52, 26, 13, 12, 3.2),
  makeIsoStack(46, 232, 34, 17, 13, 3.1),
  makeIsoStack(98, 252, 30, 15, 11, 3.1),
  makeIsoStack(224, 264, 32, 16, 10, 3.1),
  makeIsoStack(274, 246, 26, 13, 12, 3.1),
  makeIsoStack(404, 256, 28, 14, 11, 3.1),
].join(' ');

// Left-edge vertical security micro-thread stripe.
const leftSecurityThread = Array.from({ length: 5 }, (_, i) =>
  `M${round(22 + i * 2.1)} 28 V272`
).join(' ');

// Subtle polycarbonate surface micro-scratches that catch specular light.
const surfaceScratches = [
  'M42 22 L118 48', 'M148 16 L194 34', 'M286 12 L344 42', 'M412 18 L478 52',
  'M18 112 L72 134', 'M186 88 L264 118', 'M338 96 L422 128', 'M82 214 L152 246',
  'M238 198 L314 232', 'M366 218 L448 256', 'M126 146 L168 132', 'M298 158 L352 142',
  'M432 152 L488 138', 'M54 268 L112 252', 'M210 278 L272 260',
].join(' ');

// Hidden optical-variable (OVD) embroidered guilloché wave tapestry —
// invisible at rest and illuminated in rainbow/UV hues only when light sweeps over it.
const hiddenGuillocheWaves = (() => {
  const paths: string[] = [];
  const rows = 22;
  for (let r = 0; r < rows; r++) {
    const baseY = 14 + (r / (rows - 1)) * 272;
    const phase = r * 0.42;
    const amp = 11 + 5 * Math.sin(r * 0.55);
    let d = '';
    for (let x = -12; x <= 522; x += 12) {
      const t = x / 510;
      const y = round(
        baseY
        + Math.sin(t * Math.PI * 5 + phase) * amp
        + Math.cos(t * Math.PI * 9 - phase * 0.7) * 3.4
      );
      d += x === -12 ? `M${x} ${y}` : ` L${x} ${y}`;
    }
    paths.push(d);
  }
  return paths.join(' ');
})();

// Hidden embroidered diamond cross-hatch filigree & elliptical security rings.
const hiddenEmbroideryGrid = (() => {
  const lines: string[] = [];
  for (let i = -14; i <= 26; i++) {
    const x = i * 24;
    lines.push(`M${x} -10 L${x + 210} 310`);
    lines.push(`M${x + 210} -10 L${x} 310`);
  }
  return lines.join(' ');
})();

const hiddenRings = Array.from({ length: 14 }, (_, i) => {
  const rx = 28 + i * 11.5;
  const ry = 22 + i * 9.2;
  return `M${round(108 - rx)} 152 a${round(rx)} ${round(ry)} 0 1 0 ${round(rx * 2)} 0 a${round(rx)} ${round(ry)} 0 1 0 ${round(-rx * 2)} 0`;
}).join(' ');

interface CardEtchingProps {
  back?: boolean;
  fishFoilRef?: RefObject<SVGGElement | null>;
  fishGlintRef?: RefObject<SVGRectElement | null>;
}

export function CardEtching({ back = false, fishFoilRef, fishGlintRef }: CardEtchingProps) {
  const uid = useId();
  const fishMaskId = `${uid}-fish-mask`;
  const foilGradId = `${uid}-fish-foil`;
  const glintGradId = `${uid}-fish-glint`;
  const roseGradId = `${uid}-rose-grad`;
  const chevronGradId = `${uid}-chev-grad`;
  const threadGradId = `${uid}-thread-grad`;

  return (
    <svg className="etching" viewBox="0 0 510 300" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={chevronGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#5c76ea" />
          <stop offset="52%" stopColor="#4c9be8" />
          <stop offset="100%" stopColor="#26c4b8" />
        </linearGradient>
        <linearGradient id={roseGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f08ba3" />
          <stop offset="55%" stopColor="#c990e6" />
          <stop offset="100%" stopColor="#5ea7ee" />
        </linearGradient>
        <linearGradient id={threadGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ee847a" />
          <stop offset="50%" stopColor="#e691b8" />
          <stop offset="100%" stopColor="#35c7c4" />
        </linearGradient>
        <linearGradient id={foilGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0a6fa8" />
          <stop offset="14%" stopColor="#3fb6ff" />
          <stop offset="28%" stopColor="#9ceaff" />
          <stop offset="42%" stopColor="#1ec8b5" />
          <stop offset="56%" stopColor="#7ff2d6" />
          <stop offset="70%" stopColor="#7f8cff" />
          <stop offset="84%" stopColor="#ec74b4" />
          <stop offset="100%" stopColor="#3ad5e8" />
        </linearGradient>
        <linearGradient id={glintGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="34%" stopColor="rgba(255,255,255,0)" />
          <stop offset="46%" stopColor="rgba(90,190,255,0.75)" />
          <stop offset="50%" stopColor="rgba(255,255,255,0.95)" />
          <stop offset="54%" stopColor="rgba(75,165,255,0.75)" />
          <stop offset="66%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
        {!back && (
          <mask id={fishMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width="510" height="300">
            <g transform="translate(18 92) scale(1.06) rotate(-14 90 56)" stroke="#fff" strokeLinecap="round" fill="none">
              <path d={fishFilaments} strokeWidth="1.25" />
              <path d="M48 26 Q70 55 48 86" strokeWidth="2.1" />
            </g>
          </mask>
        )}
      </defs>

      {/* Base multi-color security & embroidered guilloché artwork (mirrored on back) */}
      <g transform={back ? 'translate(510 0) scale(-1 1)' : undefined} opacity={back ? 0.62 : 1}>
        {/* Corner & edge isometric emerald ridges */}
        <path d={emeraldRidges} stroke="#11bf98" strokeWidth="0.95" opacity="0.46" strokeLinejoin="round" />

        {/* Sweeping rose-coral & sky-cyan security ribbons */}
        <path d={roseRibbon} stroke={`url(#${roseGradId})`} strokeWidth="1.15" opacity="0.42" />
        <path d={cyanRibbon} stroke="#3db8e8" strokeWidth="1.05" opacity="0.34" />

        {/* Woven periwinkle-indigo chevron bands (top-left & bottom-right) */}
        <path d={topLeftChevron} stroke={`url(#${chevronGradId})`} strokeWidth="1.15" opacity="0.56" />
        <path d={bottomRightChevron} stroke={`url(#${chevronGradId})`} strokeWidth="1.2" opacity="0.6" />

        {/* Left vertical security thread */}
        <path d={leftSecurityThread} stroke={`url(#${threadGradId})`} strokeWidth="1.05" opacity="0.52" />

        {/* Faint Pacific Northwest pine behind the fields */}
        {!back && (
          <g className="watermark" transform="translate(168 6) scale(1.8 1.68)">
            <Pine />
          </g>
        )}

        {/* Fine spirograph security medallion behind the fish */}
        {!back && (
          <g opacity="0.36">
            <path d={rosettePath} stroke="#1996b5" strokeWidth="0.65" />
            {Array.from({ length: 14 }, (_, i) => (
              <circle key={i} cx="108" cy="152" r={16 + i * 4.5} stroke="#2388a8" strokeWidth="0.5" opacity="0.42" />
            ))}
          </g>
        )}
      </g>

      {/* Subtle micro-scratches visible at rest */}
      <path className="etch-scratches" d={surfaceScratches} stroke="#0a3948" strokeWidth="0.55" strokeLinecap="round" opacity="0.1" />

      {/* Front embossed hero salmon with metallic moving foil */}
      {!back && (
        <>
          <g className="emboss-fish" transform="translate(18 92) scale(1.06) rotate(-14 90 56)" fill="none" strokeLinecap="round">
            <path d={fishFilaments} stroke="#0c4252" strokeWidth="1.05" />
            <path d="M48 26 Q70 55 48 86" stroke="#0b3a48" strokeWidth="1.85" />
            <circle cx="32" cy="48" r="6.2" fill="#e5f8fc" stroke="#0c4252" strokeWidth="0.9" />
            <circle cx="32" cy="48" r="3.4" fill="#ee5a32" stroke="none" />
          </g>
          {/* Metallic foil layer masked strictly to the fish's etched lines */}
          <g className="fish-foil-overlay" mask={`url(#${fishMaskId})`}>
            <g ref={fishFoilRef} className="fish-foil-shift">
              <rect x="-220" y="-140" width="950" height="580" fill={`url(#${foilGradId})`} />
            </g>
            <rect ref={fishGlintRef} className="fish-foil-glint" x="-260" y="-120" width="520" height="540" fill={`url(#${glintGradId})`} />
          </g>
        </>
      )}

      {/* Etched fish mark on back left */}
      {back && (
        <g className="emboss-fish" transform="translate(22 98) scale(.88) rotate(-14 90 56)" fill="none" strokeLinecap="round" opacity="0.72">
          <path d={fishFilaments} stroke="#0c4252" strokeWidth="1.05" />
          <path d="M48 26 Q70 55 48 86" stroke="#0b3a48" strokeWidth="1.7" />
          <circle cx="32" cy="48" r="5.6" fill="#e5f8fc" stroke="#0c4252" strokeWidth="0.85" />
          <circle cx="32" cy="48" r="3" fill="#ee5a32" stroke="none" />
        </g>
      )}
    </svg>
  );
}

// Hidden light-catching embroidered / holographic security pattern.
// Revealed strictly inside the sweeping diagonal light band (light mode)
// or cursor-following UV torch (dark mode).
export function HiddenSecurityLines({ back = false }: { back?: boolean }) {
  const uid = useId();
  const spectrumId = `${uid}-spectrum`;
  const spectrumAltId = `${uid}-spectrum-alt`;

  return (
    <svg className="ovd-svg" viewBox="0 0 510 300" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={spectrumId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00a8e8" />
          <stop offset="18%" stopColor="#00c49a" />
          <stop offset="36%" stopColor="#e89e1c" />
          <stop offset="54%" stopColor="#e63e8c" />
          <stop offset="72%" stopColor="#7b5cf5" />
          <stop offset="88%" stopColor="#1b82f0" />
          <stop offset="100%" stopColor="#00bfa6" />
        </linearGradient>
        <linearGradient id={spectrumAltId} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f04e98" />
          <stop offset="26%" stopColor="#f0a824" />
          <stop offset="52%" stopColor="#0ec998" />
          <stop offset="76%" stopColor="#268cf5" />
          <stop offset="100%" stopColor="#895df5" />
        </linearGradient>
      </defs>

      <g transform={back ? 'translate(510 0) scale(-1 1)' : undefined}>
        {/* Fine embroidered crosshatch background filigree */}
        <path d={hiddenEmbroideryGrid} stroke={`url(#${spectrumAltId})`} strokeWidth="0.55" opacity="0.48" />

        {/* Full-bleed interwoven guilloché security waves */}
        <path d={hiddenGuillocheWaves} stroke={`url(#${spectrumId})`} strokeWidth="1.05" opacity="0.96" />

        {/* Concentric embroidered security rings around emblem */}
        <path d={hiddenRings} stroke={`url(#${spectrumAltId})`} strokeWidth="0.85" opacity="0.82" />

        {/* Highlighted security chevrons & ridges catching prismatic light */}
        <path d={topLeftChevron} stroke={`url(#${spectrumId})`} strokeWidth="1.15" opacity="0.82" />
        <path d={bottomRightChevron} stroke={`url(#${spectrumAltId})`} strokeWidth="1.15" opacity="0.86" />
        <path d={emeraldRidges} stroke={`url(#${spectrumId})`} strokeWidth="1" opacity="0.78" />

        {/* Glowing hidden pine needles */}
        <g transform="translate(168 6) scale(1.8 1.68)" style={{ color: '#0ec4a2' }} opacity="0.45">
          <Pine />
        </g>

        {/* Light-catching micro-scratches */}
        <path d={surfaceScratches} stroke="#ffffff" strokeWidth="1.05" strokeLinecap="round" opacity="0.8" />

        {/* Security micro-text border lines */}
        <text x="26" y="20" fill={`url(#${spectrumId})`} fontSize="4.8" fontFamily="'SFMono-Regular', Menlo, monospace" letterSpacing="1.8" opacity="0.85">
          VERIFIED · LEVEL I · 683152 · YVR · SJC · AUS · TALLAL MOHAR · SECURITY FOIL
        </text>
        <text x="26" y="290" fill={`url(#${spectrumAltId})`} fontSize="4.8" fontFamily="'SFMono-Regular', Menlo, monospace" letterSpacing="1.8" opacity="0.85">
          OPTICAL VARIABLE EMBROIDERY · POLYCARBONATE ID · 683152 · PACIFIC NORTHWEST
        </text>
      </g>
    </svg>
  );
}
