// A stompbox enclosure: painted metal, four corner screws, optional jack strip on top.
import type { CSSProperties, ReactNode } from 'react';

export type PedalColor = 'amber' | 'teal' | 'red' | 'blue' | 'black' | 'green';

export function Pedal({
  color,
  children,
  label,
  jacks = false,
  className = '',
}: {
  color: PedalColor;
  children: ReactNode;
  /** Region name for screen readers, e.g. "Tempo pedal". */
  label: string;
  jacks?: boolean;
  className?: string;
}) {
  return (
    <section className={`pedal pedal-${color} ${className}`} aria-label={label}>
      <span className="screw tl" aria-hidden="true" style={{ '--turn': '30deg' } as CSSProperties} />
      <span className="screw tr" aria-hidden="true" style={{ '--turn': '75deg' } as CSSProperties} />
      <span className="screw bl" aria-hidden="true" style={{ '--turn': '120deg' } as CSSProperties} />
      <span className="screw br" aria-hidden="true" style={{ '--turn': '10deg' } as CSSProperties} />
      {jacks && (
        <div className="jacks silk" aria-hidden="true">
          <span>◂ OUT</span>
          <span>DC 9V</span>
          <span>IN ▸</span>
        </div>
      )}
      {children}
    </section>
  );
}

/** Big painted name on the pedal, with the small model line under it. */
export function PedalName({ name, model }: { name: string; model: string }) {
  return (
    <div className="pedal-name">
      <span className="pedal-title">{name}</span>
      <span className="silk pedal-model">{model}</span>
    </div>
  );
}

/** A row of LED lamp buttons: pick one. */
export function Lamps<T extends string | number>({
  label,
  options,
  value,
  onChange,
  columns,
  disabled,
}: {
  label: string;
  options: { value: T; label: string; title?: string }[];
  value: T;
  onChange: (v: T) => void;
  columns?: number;
  disabled?: boolean;
}) {
  return (
    <div className="lamps" role="group" aria-label={label} style={columns ? ({ '--cols': columns } as CSSProperties) : undefined}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          className={`lamp${o.value === value ? ' on' : ''}`}
          aria-pressed={o.value === value}
          aria-label={o.title}
          disabled={disabled}
          onClick={() => onChange(o.value)}
        >
          <span className="lamp-led" aria-hidden="true" />
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Cream paper sticker stuck on a pedal (chord or scale readout). */
export function Sticker({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`sticker ${className}`}>{children}</div>;
}
