// Rotary root selector: the 12 notes around a knob. Tap a note, or tap the knob to step to the next one.
import type { CSSProperties } from 'react';
import { ROOTS } from '../../theory/notes';

const RADIUS = 86;
const SIZE = 220;

export function RootDial({ value, onChange, label }: { value: number; onChange: (pc: number) => void; label: string }) {
  const idx = Math.max(0, ROOTS.findIndex((r) => r.pc === value));
  const current = ROOTS[idx];
  return (
    <div className="root-dial" role="group" aria-label={label} style={{ width: SIZE, height: SIZE }}>
      {ROOTS.map((r, i) => {
        const a = ((i * 30 - 90) * Math.PI) / 180;
        const on = r.pc === value;
        return (
          <button
            key={r.pc}
            type="button"
            className={`dial-note${on ? ' on' : ''}`}
            aria-pressed={on}
            aria-label={r.label.replace('/', ' or ')}
            onClick={() => onChange(r.pc)}
            style={{ left: SIZE / 2 + RADIUS * Math.cos(a), top: SIZE / 2 + RADIUS * Math.sin(a) } as CSSProperties}
          >
            {/* "C♯/D♭" doesn't fit a dial dot: show the first spelling, say both. */}
            <span aria-hidden="true">{r.label.split('/')[0]}</span>
          </button>
        );
      })}
      <button
        type="button"
        className="dial-knob"
        aria-label={`${label}: ${current.label.replace('/', ' or ')}. Tap for the next note.`}
        onClick={() => onChange(ROOTS[(idx + 1) % ROOTS.length].pc)}
        style={{ '--angle': `${idx * 30}deg` } as CSSProperties}
      >
        <span className="knob-cap" />
        <span className="knob-pointer" />
      </button>
    </div>
  );
}
