import { useEffect, useState } from 'react';
import type { Exercise } from '../data/exercises';
import { clearBest, localDate, progress, recordBest } from '../logic/bests';
import { useDrillBests } from './bestsStore';
import { useMetronome } from './MetronomeContext';

const SEGMENTS = 10;

/** Personal best for one drill: an LED meter from start to goal tempo, and a button to mark the current tempo as clean. */
export function BestRow({ exercise: e }: { exercise: Exercise }) {
  const m = useMetronome();
  const [bests, setBests] = useDrillBests();
  const [note, setNote] = useState<string | null>(null);
  const best = bests[e.id];
  const bpm = m.settings.bpm;
  const lit = best ? Math.round(progress(e.startBpm, e.goalBpm, best.value) * SEGMENTS) : 0;

  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), 3000);
    return () => clearTimeout(t);
  }, [note]);

  const mark = () => {
    if (best && best.value >= bpm) {
      setNote(`Nice and clean. Your best is still ${best.value}.`);
      return;
    }
    setBests((prev) => recordBest(prev, e.id, bpm, localDate()));
    setNote(best ? `New best! ${bpm}, up from ${best.value}.` : `First best saved: ${bpm} BPM.`);
  };
  const reset = () => {
    if (confirm(`Reset your best for "${e.name}"?`)) setBests((prev) => clearBest(prev, e.id));
  };

  return (
    <div className="best">
      <div className="best-head">
        <span className="best-label">Best</span>
        <span
          className="led-meter"
          role="progressbar"
          aria-label="Best tempo toward the goal"
          aria-valuemin={e.startBpm}
          aria-valuemax={e.goalBpm}
          aria-valuenow={best?.value ?? e.startBpm}
          aria-valuetext={best ? `${best.value} of ${e.goalBpm} BPM` : 'No best yet'}
        >
          {Array.from({ length: SEGMENTS }, (_, i) => (
            <i key={i} className={i < lit ? (i < 6 ? 'g' : i < 8 ? 'a' : 'r') : ''} />
          ))}
        </span>
        <span className="best-value">
          {best ? best.value : '—'}
          <span className="muted"> / {e.goalBpm}</span>
        </span>
      </div>
      <div className="best-actions">
        <button className="ink-btn outline" onClick={mark}>
          ✓ Clean at {bpm}
        </button>
        {best && (
          <button className="link small" onClick={reset}>
            Reset best
          </button>
        )}
      </div>
      {note && (
        <p className="marker-note" role="status">
          {note}
        </p>
      )}
    </div>
  );
}
