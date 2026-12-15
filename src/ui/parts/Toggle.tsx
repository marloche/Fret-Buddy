// A chrome bat-lever toggle switch. Tapping moves it to the next position (2 or 3 positions).
import type { CSSProperties } from 'react';

export interface ToggleProps<T> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}

export function Toggle<T>({ label, options, value, onChange }: ToggleProps<T>) {
  const i = Math.max(0, options.findIndex((o) => o.value === value));
  const n = options.length;
  // Spread the lever over -30°..30°: 2 positions = -30/30, 3 = -30/0/30.
  const angle = n === 1 ? 0 : -30 + (60 * i) / (n - 1);
  const next = () => onChange(options[(i + 1) % n].value);
  const isSwitch = n === 2;
  return (
    <button
      type="button"
      className="toggle"
      onClick={next}
      role={isSwitch ? 'switch' : undefined}
      aria-checked={isSwitch ? i === 1 : undefined}
      aria-label={isSwitch ? label : `${label}: ${options[i].label}. Tap to change.`}
      style={{ '--lever': `${angle}deg` } as CSSProperties}
    >
      <span className="toggle-marks" aria-hidden="true">
        {options.map((o, j) => (
          <span key={o.label} className={j === i ? 'on' : ''}>
            {o.label}
          </span>
        ))}
      </span>
      <span className="toggle-body" aria-hidden="true">
        <span className="toggle-lever" />
        <span className="toggle-nut" />
      </span>
      <span className="silk">{label}</span>
    </button>
  );
}
