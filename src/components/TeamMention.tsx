import { useEffect, useRef, type PointerEvent } from 'react';

export type TeamId = 'sixers' | 'cubs' | 'bears';

interface TeamMentionProps {
  team: TeamId;
  children: string;
}

const TEAM_CONFIG: Record<TeamId, { url: string; logo: string; alt: string }> = {
  sixers: {
    url: 'https://www.nba.com/sixers',
    logo: '/logos/sixers.png',
    alt: 'Philadelphia 76ers logo',
  },
  cubs: {
    url: 'https://www.mlb.com/cubs',
    logo: '/logos/cubs.png',
    alt: 'Chicago Cubs logo',
  },
  bears: {
    url: 'https://www.chicagobears.com/',
    logo: '/logos/bears.png',
    alt: 'Chicago Bears logo',
  },
};

const WAVE_RADIUS = 66;
const MAX_SCALE = 0.36; // Peak hovered letter grows to ~1.36x
const MAX_LIFT = 6.5;   // Peak hovered letter lifts 6.5px upward
const MAX_SPREAD = 3.8; // Flank kerning spread so magnified letters stay crisp and never overlap

export function TeamMention({ team, children }: TeamMentionProps) {
  const { url, logo } = TEAM_CONFIG[team];
  const words = children.split(' ');
  const lastWordIndex = words.length - 1;

  const linkRef = useRef<HTMLAnchorElement>(null);
  const logoImgRef = useRef<HTMLImageElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const state = useRef({
    hovered: false,
    pointerX: 0,
    linkWidth: 100,
    centers: [] as number[],
    influences: [] as number[],
    spreads: [] as number[],
    logoX: 0,
    logoTargetX: 0,
    rafId: 0,
    lastTime: 0,
  });

  const reducedMotion = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotion.current = mq.matches;
    const onMq = (e: MediaQueryListEvent) => {
      reducedMotion.current = e.matches;
    };
    mq.addEventListener('change', onMq);

    return () => {
      mq.removeEventListener('change', onMq);
      if (state.current.rafId) window.cancelAnimationFrame(state.current.rafId);
    };
  }, []);

  function measureCharacters() {
    const link = linkRef.current;
    if (!link) return;
    const s = state.current;
    const linkRect = link.getBoundingClientRect();
    s.linkWidth = linkRect.width || 100;
    s.centers = charRefs.current.map((el) => {
      if (!el) return 0;
      return el.offsetLeft + el.offsetWidth / 2;
    });
    if (s.influences.length !== s.centers.length) {
      s.influences = new Array(s.centers.length).fill(0);
      s.spreads = new Array(s.centers.length).fill(0);
    }
  }

  function startAnimation() {
    const s = state.current;
    if (reducedMotion.current || s.rafId) return;

    const tick = (now: number) => {
      const dt = s.lastTime ? Math.min(0.032, (now - s.lastTime) / 1000) : 1 / 60;
      s.lastTime = now;
      // Smooth exponential follow (frame-rate independent)
      const alpha = 1 - Math.exp(-18 * dt);
      const logoAlpha = 1 - Math.exp(-12 * dt);

      let active = false;
      const count = charRefs.current.length;

      for (let i = 0; i < count; i++) {
        const el = charRefs.current[i];
        if (!el) continue;

        let targetInf = 0;
        let targetSpread = 0;

        if (s.hovered) {
          const dx = s.centers[i] - s.pointerX;
          const dist = Math.abs(dx);
          const norm = Math.min(1, dist / WAVE_RADIUS);
          // macOS Dock raised-cosine bell curve + subtle baseline lift across whole hovered name
          const wave = 0.5 * (1 + Math.cos(norm * Math.PI));
          targetInf = Math.max(0.08, wave);
          targetSpread = dist < WAVE_RADIUS ? Math.sign(dx) * Math.sin(norm * Math.PI) * MAX_SPREAD : 0;
        }

        const nextInf = s.influences[i] + (targetInf - s.influences[i]) * alpha;
        const nextSpread = s.spreads[i] + (targetSpread - s.spreads[i]) * alpha;
        s.influences[i] = Math.abs(targetInf - nextInf) < 0.001 ? targetInf : nextInf;
        s.spreads[i] = Math.abs(targetSpread - nextSpread) < 0.01 ? targetSpread : nextSpread;

        if (s.influences[i] !== targetInf || s.spreads[i] !== targetSpread) {
          active = true;
        }

        const inf = s.influences[i];
        const sp = s.spreads[i];
        if (inf === 0 && sp === 0) {
          el.style.transform = '';
        } else {
          const scale = 1 + inf * MAX_SCALE;
          const lift = -inf * MAX_LIFT;
          el.style.transform = `translate3d(${sp.toFixed(2)}px, ${lift.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        }
      }

      // Gently glide the floating team logo along the wave peak
      const nextLogoX = s.logoX + (s.logoTargetX - s.logoX) * logoAlpha;
      s.logoX = Math.abs(s.logoTargetX - nextLogoX) < 0.05 ? s.logoTargetX : nextLogoX;
      if (s.logoX !== s.logoTargetX) active = true;
      if (logoImgRef.current) {
        logoImgRef.current.style.transform = s.logoX === 0 ? '' : `translate3d(${s.logoX.toFixed(2)}px, 0, 0)`;
      }

      if (active) {
        s.rafId = window.requestAnimationFrame(tick);
      } else {
        s.rafId = 0;
        s.lastTime = 0;
      }
    };

    s.lastTime = 0;
    s.rafId = window.requestAnimationFrame(tick);
  }

  function handlePointerEnter(e: PointerEvent<HTMLAnchorElement>) {
    if (e.pointerType !== 'mouse') return;
    measureCharacters();
    const rect = e.currentTarget.getBoundingClientRect();
    const s = state.current;
    s.hovered = true;
    s.pointerX = e.clientX - rect.left;
    const maxShift = Math.max(12, s.linkWidth * 0.28);
    s.logoTargetX = Math.max(-maxShift, Math.min(maxShift, s.pointerX - s.linkWidth / 2));
    startAnimation();
  }

  function handlePointerMove(e: PointerEvent<HTMLAnchorElement>) {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const s = state.current;
    if (!s.centers.length) measureCharacters();
    s.hovered = true;
    s.pointerX = e.clientX - rect.left;
    const maxShift = Math.max(12, s.linkWidth * 0.28);
    s.logoTargetX = Math.max(-maxShift, Math.min(maxShift, s.pointerX - s.linkWidth / 2));
    startAnimation();
  }

  function handlePointerLeave() {
    const s = state.current;
    s.hovered = false;
    s.logoTargetX = 0;
    startAnimation();
  }

  // Build flat character index across words so refs stay cleanly aligned
  let charIndex = 0;

  return (
    <a
      ref={linkRef}
      href={url}
      target="_blank"
      rel="noreferrer"
      className="team-mention"
      data-team={team}
      aria-label={children}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
    >
      <span className="team-words" aria-hidden="true">
        {words.map((word, wIdx) => {
          const isMascot = wIdx === lastWordIndex;
          return (
            <span key={wIdx} className="team-word-wrap">
              <span className="team-word">
                {Array.from(word).map((ch) => {
                  const idx = charIndex++;
                  return (
                    <span
                      key={idx}
                      ref={(el) => {
                        charRefs.current[idx] = el;
                      }}
                      className={isMascot ? 'team-char team-char-accent' : 'team-char team-char-primary'}
                    >
                      {ch}
                    </span>
                  );
                })}
              </span>
              {wIdx < lastWordIndex ? ' ' : null}
            </span>
          );
        })}
      </span>

      <span className="team-crest" aria-hidden="true">
        <img ref={logoImgRef} className="team-logo" src={logo} alt="" decoding="async" />
      </span>
    </a>
  );
}
