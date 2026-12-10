import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { CardEtching, HiddenSecurityLines } from './CardEtching';
import { PROFILE } from '../data/portfolio';
import { clickSound } from '../utils/clickSound';
import '../styles/card.css';

const serial = '683152';
const fields = [
  ['Name', PROFILE.name],
  ['Age', '23'],
  ['Affiliation', PROFILE.role],
  ['Clearance', 'Level I'],
];

interface Spring {
  val: number;
  vel: number;
}

function stepSpring(s: Spring, target: number, stiffness: number, damping: number, dt: number): boolean {
  const force = (target - s.val) * stiffness;
  const accel = force - s.vel * damping;
  s.vel += accel * dt;
  s.val += s.vel * dt;
  if (Math.abs(target - s.val) < 0.0006 && Math.abs(s.vel) < 0.0006) {
    s.val = target;
    s.vel = 0;
    return false;
  }
  return true;
}

function Stamps({ active }: { active: boolean }) {
  return (
    <svg
      className="stamps"
      data-active={active}
      viewBox="0 0 288 184"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
    >
      {/* Delicate 3x2 passport stamp grid */}
      <g className="stamp-grid" stroke="#1ca9c4" strokeWidth="1" opacity="0.38">
        <rect x="2" y="2" width="284" height="180" rx="2" />
        <line x1="97" y1="2" x2="97" y2="182" />
        <line x1="192" y1="2" x2="192" y2="182" />
        <line x1="2" y1="92" x2="286" y2="92" />
      </g>

      <g className="stamp-item" style={{ ['--stamp-delay' as string]: '250ms' }}>
        <g transform="translate(50 47) rotate(-8)" stroke="#0f6496">
          <rect x="-40" y="-31" width="80" height="62" rx="11" />
          <g transform="translate(0 -9) scale(.76)">
            <path d="M-26 13 -8 -15 2 1 11 -10 26 13Z M-15 -4 -8 -1 -4 -8 M-14 20H14" />
            <circle cx="12" cy="-19" r="4" />
          </g>
          <text y="22" stroke="none" fill="#0f6496" fontSize="8.2" textLength="66" lengthAdjust="spacingAndGlyphs">
            Silicon Valley
          </text>
        </g>
      </g>

      <g className="stamp-item" style={{ ['--stamp-delay' as string]: '320ms' }}>
        <g transform="translate(145 46) rotate(6)" stroke="#a3335e">
          <rect x="-41" y="-30" width="82" height="60" rx="8" />
          <path d="M-34 1H34 M0 -24 4 -16 13 -16 6 -10 9 -2 0 -7 -9 -2 -6 -10 -13 -16 -4 -16Z" />
          <text y="20" fill="#a3335e" stroke="none" fontSize="19">AUS</text>
        </g>
      </g>

      <g className="stamp-item" style={{ ['--stamp-delay' as string]: '380ms' }}>
        <g transform="translate(239 47) rotate(-9)" stroke="#06735d">
          <circle r="37" />
          <circle r="32" strokeDasharray="3 2" />
          <mask id="crescent" maskUnits="userSpaceOnUse" x="-23" y="-29" width="46" height="42" stroke="none">
            <circle cx="-2" cy="-8" r="16.5" fill="white" />
            <circle cx="4" cy="-12" r="15.5" fill="black" />
          </mask>
          <circle cx="-2" cy="-8" r="16.5" mask="url(#crescent)" fill="#06735d" stroke="none" />
          <path fill="#06735d" stroke="none" d="M10 -21 12 -16 17 -16 13 -13 15 -8 10 -11 5 -8 7 -13 3 -16 8 -16Z" />
          <text y="20" fill="#06735d" stroke="none" fontSize="9.2">Pakistan</text>
        </g>
      </g>

      <g className="stamp-item" style={{ ['--stamp-delay' as string]: '430ms' }}>
        <g transform="translate(52 138) rotate(-6)" stroke="#6d3d96">
          <path d="M-42 -22H42V22H-42Z M-36 -16H36V16H-36Z" />
          <text y="7" stroke="none" fill="#6d3d96" fontSize="20">YVR</text>
        </g>
      </g>

      <g className="stamp-item" style={{ ['--stamp-delay' as string]: '470ms' }}>
        <g transform="translate(194 138) rotate(3)" stroke="#1b4f9c">
          <rect x="-68" y="-30" width="136" height="60" rx="4" />
          <path d="M-60 3H60 M-32 -23V6 M-26 -23V6 M26 -23V6 M32 -23V6 M-59 2Q-42 -5 -29 -21Q0 16 29 -21Q42 -5 59 2" />
          <text y="22" stroke="none" fill="#1b4f9c" fontSize="13.5" textLength="110" lengthAdjust="spacingAndGlyphs">
            San Francisco
          </text>
        </g>
      </g>
    </svg>
  );
}

export function IdentityCard() {
  const [back, setBack] = useState(false);

  // Direct DOM refs so spring frames update GPU transforms with zero React re-renders
  const buttonRef = useRef<HTMLButtonElement>(null);
  const tiltRef = useRef<HTMLSpanElement>(null);
  const turnRef = useRef<HTMLSpanElement>(null);

  const frontFoilWrapRef = useRef<HTMLSpanElement>(null);
  const frontFoilRef = useRef<HTMLSpanElement>(null);
  const frontSpectrumRef = useRef<HTMLSpanElement>(null);
  const frontGlareWrapRef = useRef<HTMLSpanElement>(null);
  const frontGlareRef = useRef<HTMLSpanElement>(null);
  const frontMaskRef = useRef<HTMLSpanElement>(null);
  const frontInnerRef = useRef<HTMLSpanElement>(null);
  const fishFoilRef = useRef<SVGGElement>(null);
  const fishGlintRef = useRef<SVGRectElement>(null);

  const backFoilWrapRef = useRef<HTMLSpanElement>(null);
  const backFoilRef = useRef<HTMLSpanElement>(null);
  const backSpectrumRef = useRef<HTMLSpanElement>(null);
  const backGlareWrapRef = useRef<HTMLSpanElement>(null);
  const backGlareRef = useRef<HTMLSpanElement>(null);
  const backMaskRef = useRef<HTMLSpanElement>(null);
  const backInnerRef = useRef<HTMLSpanElement>(null);

  // Physics state kept completely outside React state
  const physics = useRef({
    targetX: 0,
    targetY: 0,
    targetHover: 0,
    targetFlip: 0,
    x: { val: 0, vel: 0 } as Spring,
    y: { val: 0, vel: 0 } as Spring,
    hover: { val: 0, vel: 0 } as Spring,
    flip: { val: 0, vel: 0 } as Spring,
    width: 440,
    rafId: 0,
    lastTime: 0,
  });

  const reducedMotion = useRef(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);

  const applyFrame = useRef<() => void>(() => {});
  const startLoop = useRef<() => void>(() => {});

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotion.current = mq.matches;
    const onMq = (e: MediaQueryListEvent) => {
      reducedMotion.current = e.matches;
      applyFrame.current();
    };
    mq.addEventListener('change', onMq);

    const renderFrame = () => {
      const p = physics.current;
      const isDark = document.documentElement.dataset.theme === 'dark';
      const reduce = reducedMotion.current;
      const cardW = p.width || 440;
      const cardH = cardW / 1.7;

      const x = reduce ? 0 : p.x.val;
      const y = reduce ? 0 : p.y.val;
      const hover = reduce ? 0 : p.hover.val;
      const flipDeg = reduce ? p.targetFlip : p.flip.val;

      const flipRad = (flipDeg * Math.PI) / 180;
      const edgeLift = Math.abs(Math.sin(flipRad));
      const scale = 1 + edgeLift * 0.032;

      if (tiltRef.current) {
        tiltRef.current.style.transform = reduce
          ? 'none'
          : `rotateX(${(-y * 5.2).toFixed(3)}deg) rotateY(${(x * 6.8).toFixed(3)}deg) scale(${scale.toFixed(4)})`;
      }

      if (turnRef.current) {
        turnRef.current.style.transform = `rotateY(${flipDeg.toFixed(3)}deg)`;
      }

      // Helper to update a face's foil, spectrum, glare, and light-catching hidden lines
      const updateFace = (
        fx: number,
        fy: number,
        foilWrap: HTMLSpanElement | null,
        foil: HTMLSpanElement | null,
        spectrum: HTMLSpanElement | null,
        glareWrap: HTMLSpanElement | null,
        glare: HTMLSpanElement | null,
        maskEl: HTMLSpanElement | null,
        innerEl: HTMLSpanElement | null,
        isFront: boolean
      ) => {
        if (foilWrap) {
          const baseOpacity = isDark ? 0.12 : 0.12;
          const activeOpacity = isDark ? 0.62 : 0.56;
          foilWrap.style.opacity = (baseOpacity + hover * (activeOpacity - baseOpacity)).toFixed(3);
        }
        if (foil) {
          const sx = (fx * -22).toFixed(3);
          const sy = (fy * -18).toFixed(3);
          foil.style.transform = `translate3d(${sx}%, ${sy}%, 0)`;
        }
        if (spectrum) {
          const sx = (fx * 24).toFixed(3);
          const sy = (fy * -20).toFixed(3);
          spectrum.style.transform = `translate3d(${sx}%, ${sy}%, 0) rotate(${(fx * 6).toFixed(2)}deg)`;
        }
        if (glareWrap) {
          glareWrap.style.opacity = (hover * (isDark ? 0.55 : 0.42)).toFixed(3);
        }
        if (glare) {
          glare.style.transform = isDark
            ? `translate3d(${(fx * 22).toFixed(2)}%, ${(fy * 22).toFixed(2)}%, 0)`
            : `translate3d(${(fx * 28).toFixed(2)}%, ${(fy * 12).toFixed(2)}%, 0)`;
        }

        // Hidden embroidered security lines revealed by light band (light) or UV torch (dark)
        if (maskEl && innerEl) {
          const ovdOpacity = reduce ? 0 : isDark ? hover * 1.0 : 0.06 + hover * 0.86;
          maskEl.style.opacity = ovdOpacity.toFixed(3);
          if (isDark) {
            const tx = fx * cardW * 0.48;
            const ty = fy * cardH * 0.48;
            maskEl.style.transform = `translate(-50%, -50%) translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
            innerEl.style.transform = `translate(-50%, -50%) translate3d(${(-tx).toFixed(2)}px, ${(-ty).toFixed(2)}px, 0)`;
          } else {
            const tx = fx * cardW * 0.46;
            const ty = fy * cardH * 0.24;
            maskEl.style.transform = `translate(-50%, -50%) translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(24deg)`;
            innerEl.style.transform = `translate(-50%, -50%) rotate(-24deg) translate3d(${(-tx).toFixed(2)}px, ${(-ty).toFixed(2)}px, 0)`;
          }
        }

        // Front fish etched foil shift + specular glint
        if (isFront && fishFoilRef.current && fishGlintRef.current) {
          const foilParent = fishFoilRef.current.parentElement;
          if (foilParent) {
            foilParent.style.opacity = (0.18 + hover * 0.72).toFixed(3);
          }
          fishFoilRef.current.style.transform = `translate(${(-fx * 110).toFixed(1)}px, ${(-fy * 65).toFixed(1)}px)`;
          fishGlintRef.current.style.transform = `translate(${(fx * 210).toFixed(1)}px, ${(fy * 80).toFixed(1)}px)`;
        }
      };

      updateFace(
        x, y,
        frontFoilWrapRef.current, frontFoilRef.current, frontSpectrumRef.current,
        frontGlareWrapRef.current, frontGlareRef.current,
        frontMaskRef.current, frontInnerRef.current,
        true
      );

      // Invert X on the back face so screen-space cursor and UV torch match 1:1
      updateFace(
        -x, y,
        backFoilWrapRef.current, backFoilRef.current, backSpectrumRef.current,
        backGlareWrapRef.current, backGlareRef.current,
        backMaskRef.current, backInnerRef.current,
        false
      );
    };

    applyFrame.current = renderFrame;

    const tick = (now: number) => {
      const p = physics.current;
      const dt = p.lastTime ? Math.min(0.032, (now - p.lastTime) / 1000) : 1 / 60;
      p.lastTime = now;

      let active = false;
      if (!reducedMotion.current) {
        active = stepSpring(p.x, p.targetX, 150, 20, dt) || active;
        active = stepSpring(p.y, p.targetY, 150, 20, dt) || active;
        active = stepSpring(p.hover, p.targetHover, 140, 24, dt) || active;
        active = stepSpring(p.flip, p.targetFlip, 115, 19.5, dt) || active;
      } else {
        p.x.val = 0; p.x.vel = 0;
        p.y.val = 0; p.y.vel = 0;
        p.hover.val = 0; p.hover.vel = 0;
        p.flip.val = p.targetFlip; p.flip.vel = 0;
      }

      renderFrame();

      if (active) {
        p.rafId = window.requestAnimationFrame(tick);
      } else {
        p.rafId = 0;
        p.lastTime = 0;
      }
    };

    const kick = () => {
      const p = physics.current;
      if (buttonRef.current) p.width = buttonRef.current.clientWidth || 440;
      if (reducedMotion.current) {
        renderFrame();
        return;
      }
      if (!p.rafId) {
        p.lastTime = 0;
        p.rafId = window.requestAnimationFrame(tick);
      }
    };

    startLoop.current = kick;
    if (buttonRef.current) physics.current.width = buttonRef.current.clientWidth || 440;
    renderFrame();

    const mo = new MutationObserver(() => renderFrame());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const onResize = () => {
      if (buttonRef.current) physics.current.width = buttonRef.current.clientWidth || 440;
      renderFrame();
    };
    window.addEventListener('resize', onResize);

    return () => {
      mq.removeEventListener('change', onMq);
      mo.disconnect();
      window.removeEventListener('resize', onResize);
      if (physics.current.rafId) window.cancelAnimationFrame(physics.current.rafId);
    };
  }, []);

  // Sync flip target whenever `back` toggles
  useEffect(() => {
    physics.current.targetFlip = back ? 180 : 0;
    startLoop.current();
  }, [back]);

  function track(e: PointerEvent<HTMLButtonElement>) {
    if (start.current !== null && Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 8) {
      dragged.current = true;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const unit = (v: number) => Math.max(-1, Math.min(1, v * 2 - 1));
    const p = physics.current;
    p.width = rect.width || 440;
    p.targetX = unit((e.clientX - rect.left) / rect.width);
    p.targetY = unit((e.clientY - rect.top) / rect.height);
    p.targetHover = 1;
    startLoop.current();
  }

  function reset() {
    const p = physics.current;
    p.targetX = 0;
    p.targetY = 0;
    p.targetHover = 0;
    start.current = null;
    startLoop.current();
  }

  function flip() {
    setBack((value) => !value);
    void clickSound().catch(() => {});
  }

  return (
    <div className="identity">
      <button
        ref={buttonRef}
        type="button"
        className="pass"
        aria-pressed={back}
        aria-label={
          back
            ? `Pass ${serial}. Silicon Valley, Vancouver, Austin, San Francisco and Pakistan. Flip to front`
            : `Identity card ${serial}. Tallal Mohar, age 23, software engineer, clearance Level I. Flip to back`
        }
        onPointerDown={(e) => {
          start.current = { x: e.clientX, y: e.clientY };
          dragged.current = false;
          e.currentTarget.setPointerCapture(e.pointerId);
          track(e);
        }}
        onPointerEnter={track}
        onPointerMove={track}
        onPointerLeave={reset}
        onPointerCancel={reset}
        onPointerUp={(e) => {
          start.current = null;
          if (e.pointerType !== 'mouse' || dragged.current) reset();
        }}
        onClick={(e) => {
          if (e.detail && dragged.current) return;
          flip();
        }}
      >
        <span ref={tiltRef} className="pass-tilt" aria-hidden="true">
          <span ref={turnRef} className="pass-turn">
            {/* FRONT FACE */}
            <span className="pass-face pass-front">
              <span className="pass-surface" />
              <span className="pass-dark-tint" />
              <CardEtching fishFoilRef={fishFoilRef} fishGlintRef={fishGlintRef} />

              {/* Hidden light-catching embroidered guilloché lines */}
              <span className="ovd-layer">
                <span ref={frontMaskRef} className="ovd-mask">
                  <span ref={frontInnerRef} className="ovd-inner">
                    <HiddenSecurityLines />
                    <span className="ovd-bloom">
                      <HiddenSecurityLines />
                    </span>
                  </span>
                </span>
              </span>

              {/* Multi-color holographic thin-film rainbow foil */}
              <span ref={frontFoilWrapRef} className="pass-foil-wrap">
                <span ref={frontFoilRef} className="pass-foil" />
                <span ref={frontSpectrumRef} className="pass-foil-spectrum" />
              </span>

              {/* Specular polycarbonate glare streak */}
              <span ref={frontGlareWrapRef} className="pass-glare-wrap">
                <span ref={frontGlareRef} className="pass-glare" />
              </span>

              <span className="pass-edge" />

              <span className="pass-row">
                <b>Identity card</b>
                <span className="pass-serial">{serial}</span>
              </span>
              <span className="fields">
                {fields.map(([label, value]) => (
                  <span key={label}>
                    <small>{label}</small>
                    {value}
                  </span>
                ))}
              </span>
            </span>

            {/* BACK FACE */}
            <span className="pass-face pass-back">
              <span className="pass-surface" />
              <span className="pass-dark-tint" />
              <CardEtching back />

              {/* Hidden light-catching embroidered lines on back */}
              <span className="ovd-layer">
                <span ref={backMaskRef} className="ovd-mask">
                  <span ref={backInnerRef} className="ovd-inner">
                    <HiddenSecurityLines back />
                    <span className="ovd-bloom">
                      <HiddenSecurityLines back />
                    </span>
                  </span>
                </span>
              </span>

              <span ref={backFoilWrapRef} className="pass-foil-wrap">
                <span ref={backFoilRef} className="pass-foil" />
                <span ref={backSpectrumRef} className="pass-foil-spectrum" />
              </span>

              <span ref={backGlareWrapRef} className="pass-glare-wrap">
                <span ref={backGlareRef} className="pass-glare" />
              </span>

              <span className="pass-edge" />

              <b>Pass</b>

              <Stamps active={back} />

              <span className="pass-row">
                <span>Tallal Mohar</span>
                <span className="pass-serial">{serial}</span>
              </span>
            </span>
          </span>
        </span>
      </button>

      <div className="flip-zone">
        <button
          type="button"
          className="flip"
          onClick={flip}
          aria-label={back ? 'Flip ID to front' : 'Flip ID to back'}
        >
          <span className="keycap">
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 10a9 9 0 0 1 15-4l2 2m0-5v5h-5M21 14a9 9 0 0 1-15 4l-2-2m0 5v-5h5" />
            </svg>
            Flip ID
          </span>
        </button>
      </div>
    </div>
  );
}
