import { useEffect, useRef, useState, type PointerEvent } from 'react';

export type TeamId = keyof typeof teams;
type Interaction = 'pointer' | 'keyboard' | 'touch';

interface TeamMentionProps {
  team: TeamId;
  children: string;
}

// The players on each side face into the text. The original pose carries the team crest.
const teams = {
  sixers: { url: 'https://www.nba.com/sixers', left: 'sixers', right: 'sixers-dribble' },
  cubs: { url: 'https://www.mlb.com/cubs', left: 'cubs-bat', right: 'cubs' },
  bears: { url: 'https://www.chicagobears.com/', left: 'bears-pass', right: 'bears' },
};

const WAVE_RADIUS = 66;
const MAX_SCALE = 0.22;
const MAX_LIFT = 4.5;
const MAX_SPREAD = 2.4;

// Pass a stadium wave down the line until the visitor discovers the stickers.
export function useTeamWave() {
  const paragraph = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const root = paragraph.current;
    const links = root?.querySelectorAll('.team-mention');
    if (!root || !links?.length) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let next = 0;
    let timer: number | undefined;
    let wave: Animation[] = [];

    const play = () => {
      const letters = links[next].querySelectorAll('.team-char');
      wave = Array.from(letters, (letter, i) => {
        const ink = letter.classList.contains('team-char-accent') ? '--team-accent' : '--team-primary';
        return letter.animate(
          [{ offset: .44, transform: 'translateY(-.15em)', color: `var(${ink})` }],
          { duration: 410, delay: i * 32, easing: 'ease-in-out' },
        );
      });
      next = (next + 1) % links.length;
      timer = window.setTimeout(play, 3200);
    };

    const pause = () => {
      window.clearTimeout(timer);
      wave.forEach(animation => animation.cancel());
      wave = [];
    };
    const sync = () => {
      pause();
      if (visible && !motion.matches && !document.hidden) timer = window.setTimeout(play, 2600);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .45;
      sync();
    }, { threshold: .45 });
    const stop = () => {
      pause();
      observer.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      links.forEach(link => {
        link.removeEventListener('pointerenter', stop);
        link.removeEventListener('focus', stop);
      });
    };
    observer.observe(root);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    links.forEach(link => {
      link.addEventListener('pointerenter', stop);
      link.addEventListener('focus', stop);
    });
    return stop;
  }, []);

  return paragraph;
}

export function TeamMention({ team, children }: TeamMentionProps) {
  const words = children.split(' ');
  const lastWordIndex = words.length - 1;

  const linkRef = useRef<HTMLAnchorElement>(null);
  const logoImgRef = useRef<HTMLImageElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const touch = useRef(false);
  const [active, setActive] = useState<Interaction>();
  const preview = active === 'touch';

  useEffect(() => {
    if (!active) return;
    const dismiss = () => setActive(undefined);
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss();
    };
    // Never keep large fixed artwork over the next section when someone scrolls.
    window.addEventListener('scroll', dismiss, { passive: true });
    window.addEventListener('resize', dismiss);
    window.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('scroll', dismiss);
      window.removeEventListener('resize', dismiss);
      window.removeEventListener('keydown', escape);
    };
  }, [active]);

  useEffect(() => {
    if (!preview) return;
    const dismiss = (event: globalThis.PointerEvent) => {
      if (!linkRef.current?.contains(event.target as Node)) setActive(undefined);
    };
    const timeout = window.setTimeout(() => setActive(undefined), 3500);
    document.addEventListener('pointerdown', dismiss);
    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener('pointerdown', dismiss);
    };
  }, [preview]);

  const state = useRef({
    hovered: false,
    pointerX: 0,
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
      if (e.matches) {
        const s = state.current;
        window.cancelAnimationFrame(s.rafId);
        s.rafId = s.logoX = s.logoTargetX = 0;
        s.influences.fill(0);
        s.spreads.fill(0);
        for (const char of charRefs.current) char?.style.removeProperty('transform');
        logoImgRef.current?.style.removeProperty('transform');
      }
    };
    mq.addEventListener('change', onMq);

    return () => {
      mq.removeEventListener('change', onMq);
      if (state.current.rafId) window.cancelAnimationFrame(state.current.rafId);
    };
  }, []);

  function measureCharacters() {
    const s = state.current;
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

      // Let the crest trail the pointer a little as the illustration arrives.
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

  function handlePointerMove(e: PointerEvent<HTMLAnchorElement>) {
    if (e.pointerType !== 'mouse' || reducedMotion.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const s = state.current;
    if (!s.centers.length) measureCharacters();
    s.hovered = true;
    s.pointerX = e.clientX - rect.left;
    s.logoTargetX = 12 * (s.pointerX / rect.width - 0.5);
    startAnimation();
  }

  function placeStickers(link: HTMLAnchorElement, interaction: Interaction) {
    const name = link.getBoundingClientRect();
    // On phones, stack both poses on the roomier side if a link is near the edge.
    const space = Math.min(window.innerWidth * .55, window.innerHeight * .4) + 32;
    link.dataset.stack = name.bottom + space > window.innerHeight ? 'above' : name.top < space ? 'below' : '';
    link.parentElement?.style.setProperty('--sticker-y', `${name.top + name.height / 2}px`);
    setActive(interaction);
  }

  function handlePointerLeave(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType === 'touch') return;
    const s = state.current;
    s.hovered = false;
    s.logoTargetX = 0;
    startAnimation();
    if (active === 'pointer') setActive(undefined);
  }

  // Build flat character index across words so refs stay cleanly aligned
  let charIndex = 0;

  return (
    <>
      <a
        ref={linkRef}
        href={teams[team].url}
        target="_blank"
        rel="noreferrer"
        className="team-mention"
        data-team={team}
        aria-label={children}
        data-active={active}
        onPointerDown={event => { touch.current = event.pointerType === 'touch'; }}
        onClick={event => {
          if (touch.current && event.detail && !preview) {
            event.preventDefault();
            placeStickers(event.currentTarget, 'touch');
          } else {
            setActive(undefined);
          }
        }}
        onFocus={event => {
          if (event.currentTarget.matches(':focus-visible')) placeStickers(event.currentTarget, 'keyboard');
        }}
        onBlur={() => setActive(undefined)}
        onPointerEnter={event => {
          if (event.pointerType === 'touch') return;
          placeStickers(event.currentTarget, 'pointer');
          if (event.pointerType === 'mouse' && !reducedMotion.current) measureCharacters();
          handlePointerMove(event);
        }}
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
      </a>
      <span className="team-aside" data-team={team} aria-hidden="true">
        {(['right', 'left'] as const).map(side => {
          const art = teams[team][side];
          return (
            <span key={side} className={`team-sticker team-sticker-${side}`}>
              <img
                className="team-player" alt="" width="450" height="450"
                src={`/teams/${art}.webp`}
                srcSet={`/teams/${art}.webp 450w, /teams/${art}-large.webp 840w`}
                sizes="(max-width: 760px) min(55vw, 40vh), min(37vw, 48vh, 540px)"
                loading="lazy" decoding="async" fetchPriority="low"
              />
              {art === team && (
                <img ref={logoImgRef} className="team-logo" src={`/logos/${team}.png`} alt="" width="60" height="60" loading="lazy" decoding="async" />
              )}
            </span>
          );
        })}
        {preview && <span className="team-hint">Tap again to visit ↗</span>}
      </span>
    </>
  );
}
