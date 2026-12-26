import { elapsed, formatClock, itemRemaining } from '../logic/practice';
import { useNow, usePractice } from './PracticeContext';

/** Small "session running" strip above the mini pedal, shown on other tabs. */
export function SessionChip() {
  const p = usePractice();
  const s = p.session;
  const running = !!s && s.resumedAt !== null;
  const now = useNow(running);
  if (!s) return null;
  const items = s.plan ?? p.routine;
  const item = s.index !== null ? items[s.index] : undefined;
  const left = itemRemaining(s, items, now);
  return (
    <a className="session-chip" href="#/practice">
      <span className={`rec${running ? ' on' : ''}`} aria-hidden="true" />
      {s.done
        ? 'Routine complete. Tap to save'
        : item
          ? `${item.label} · ${formatClock(left ?? 0)} left`
          : `Practice · ${formatClock(elapsed(s, now))}`}
      {!running && !s.done && ' (paused)'}
    </a>
  );
}
