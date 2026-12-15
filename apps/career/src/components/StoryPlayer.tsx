// Full-screen story: progress bars on top, tap right for next, tap left for
// back, hold to pause, swipe down to close. Visible buttons and arrow keys do
// the same for keyboards and screen readers. No auto-advance with reduced motion.
import { useCallback, useEffect, useRef, useState } from 'react';
import { STORY_CARD_MS } from '../config';
import type { Story } from '../content/mango-stories';
import { useReducedMotion } from '../lib/motion';
import { useClassroom } from '../lib/classroom';
import { Icon } from './Icon';

const HOLD_MS = 220;
const SWIPE_CLOSE_PX = 90;

export function StoryPlayer({ story, onClose, onAction }: { story: Story; onClose: () => void; onAction: () => void }) {
  const reduce = useReducedMotion();
  // In classroom mode the teacher sets the pace: no auto-advance.
  const classroom = useClassroom();
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  const [paused, setPaused] = useState(false);
  const [dragY, setDragY] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const press = useRef<{ x: number; y: number; t: number; timer: number } | null>(null);
  const last = story.cards.length - 1;
  const card = story.cards[i];
  const auto = !reduce && !classroom && !paused && !held && i < last;

  const next = useCallback(() => setI((n) => Math.min(n + 1, last)), [last]);
  const back = useCallback(() => setI((n) => Math.max(n - 1, 0)), []);

  // Focus the close button on open, restore focus on close.
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prevOverflow; before?.focus?.(); };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') back();
      else return;
      e.preventDefault();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [next, back, onClose]);

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    const timer = window.setTimeout(() => setHeld(true), HOLD_MS);
    press.current = { x: e.clientX, y: e.clientY, t: Date.now(), timer };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!press.current) return;
    const dy = e.clientY - press.current.y;
    if (dy > 8) { clearTimeout(press.current.timer); setDragY(dy); }
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const p = press.current;
    press.current = null;
    if (!p) return;
    clearTimeout(p.timer);
    const wasHold = Date.now() - p.t >= HOLD_MS;
    setHeld(false);
    if (dragY > SWIPE_CLOSE_PX) return onClose();
    setDragY(0);
    if (wasHold || Math.abs(e.clientY - p.y) > 8) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    if (e.clientX - rect.left < rect.width / 3) back();
    else next();
  };

  return (
    <div
      className="story"
      role="dialog"
      aria-modal="true"
      aria-label={story.title}
      style={dragY ? { transform: `translateY(${dragY}px)`, opacity: 1 - dragY / 600 } : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => { press.current = null; setHeld(false); setDragY(0); }}
    >
      <div className="story-bars" aria-hidden="true">
        {story.cards.map((_, n) => (
          <span key={n} className="story-bar">
            <span
              key={n === i ? `run-${i}` : n}
              className={n < i || (n === i && (reduce || i === last)) ? 'fill done' : n === i ? 'fill run' : 'fill'}
              style={n === i ? { animationDuration: `${STORY_CARD_MS}ms`, animationPlayState: auto ? 'running' : 'paused' } : undefined}
              onAnimationEnd={n === i ? next : undefined}
            />
          </span>
        ))}
      </div>

      <div className="story-top">
        <span className="story-name">
          <span className="ring-inner" aria-hidden="true"><Icon name={story.icon} size={18} /></span>
          {story.sample ? 'Sample story' : 'Mango Story'}
        </span>
        {!reduce && i < last && (
          <button className="icon-btn" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play' : 'Pause'}>
            <Icon name={paused ? 'play' : 'pause'} />
          </button>
        )}
        <button ref={closeRef} className="icon-btn" onClick={onClose} aria-label="Close story">
          <Icon name="close" />
        </button>
      </div>

      <div className="story-card" key={i} aria-live="polite">
        <p className="sr-only">Card {i + 1} of {story.cards.length}</p>
        <div className="story-icon"><Icon name={card.icon} size={64} stroke={1.4} /></div>
        <h2>{card.title}</h2>
        <p>{card.body}</p>
        {i === last && (
          <button className="btn-story" onClick={onAction}>{story.action.label}</button>
        )}
      </div>

      <div className="story-nav">
        <button className="icon-btn" onClick={back} disabled={i === 0} aria-label="Back">
          <Icon name="back" />
        </button>
        <span className="story-count" aria-hidden="true">{i + 1} / {story.cards.length}</span>
        <button className="icon-btn" onClick={next} disabled={i === last} aria-label="Next">
          <Icon name="next" />
        </button>
      </div>
    </div>
  );
}
