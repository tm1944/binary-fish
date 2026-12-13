import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { clickSound } from '../utils/clickSound';

export function ThemeSwitch() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.dataset.theme === 'dark');
  }, []);
  const thumb = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ id: number; start: number; offset: number; travel: number } | null>(null);
  const moved = useRef(false);

  function apply(nextDark: boolean) {
    if (nextDark === dark) return;
    const next = nextDark ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    setDark(nextDark);
    try { localStorage.setItem('theme', next); } catch { /* Storage unavailable */ }
    void clickSound('switch').catch(() => {});
  }

  function begin(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || e.button !== 0 || !thumb.current) return;
    const knob = thumb.current;
    const travel = e.currentTarget.clientWidth - knob.offsetWidth;
    const offset = knob.getBoundingClientRect().left - e.currentTarget.getBoundingClientRect().left;
    drag.current = { id: e.pointerId, start: e.clientX, offset, travel };
    moved.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    knob.style.transition = 'none';
    knob.style.transform = `translateX(${offset}px)`;
  }

  function move(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || !thumb.current) return;
    const dx = e.clientX - d.start;
    if (Math.abs(dx) > 3) moved.current = true;
    const x = Math.max(0, Math.min(d.travel, d.offset + dx));
    thumb.current.style.transform = `translateX(${x}px)`;
  }

  function finish(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || !thumb.current) return;
    drag.current = null;
    thumb.current.style.removeProperty('transition');
    thumb.current.style.removeProperty('transform');
    if (e.type === 'pointerup' && moved.current) {
      apply(d.offset + e.clientX - d.start >= d.travel / 2);
    }
  }

  return (
    <button className="theme" type="button" role="switch" aria-checked={dark} aria-label="Dark mode"
      onPointerDown={begin} onPointerMove={move} onPointerUp={finish}
      onPointerCancel={finish} onLostPointerCapture={finish}
      onClick={e => { if (!e.detail || !moved.current) apply(!dark); }}
      onKeyDown={e => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          apply(e.key === 'ArrowRight');
        }
      }}>
      <span ref={thumb} className="thumb" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path className="theme-moon" d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/>
          <g className="theme-sun">
            <circle cx="12" cy="12" r="4"/>
            {Array.from({ length: 8 }, (_, i) => <path key={i} d="M12 2v2" transform={`rotate(${i * 45} 12 12)`}/>)}
          </g>
        </svg>
      </span>
    </button>
  );
}
