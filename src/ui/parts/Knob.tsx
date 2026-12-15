// A rotary knob you can drag (up = more), turn with arrow keys, or read with a screen reader as a slider.
import { useRef, type CSSProperties } from 'react';
import { dragValue, keyValue, knobAngle } from '../../logic/knob';

export interface KnobProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  /** Shift/Page step. */
  big?: number;
  onChange: (v: number) => void;
  /** What a screen reader says, e.g. "96 BPM". */
  valueText?: string;
  size?: 'sm' | 'md' | 'lg';
  /** Drag distance for one step. */
  pxPerStep?: number;
  /** Small print under the label, e.g. the current value. */
  readout?: string;
}

export function Knob({ label, value, min, max, step = 1, big = step * 5, onChange, valueText, size = 'md', pxPerStep = 4, readout }: KnobProps) {
  const drag = useRef<{ y: number; start: number } | null>(null);
  const style = { '--angle': `${knobAngle(value, min, max)}deg` } as CSSProperties;
  return (
    <div className={`knob-wrap ${size}`}>
      <div
        className="knob"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={valueText}
        style={style}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.focus();
          drag.current = { y: e.clientY, start: value };
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const v = dragValue(drag.current.start, e.clientY - drag.current.y, pxPerStep, min, max, step);
          if (v !== value) onChange(v);
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={(e) => {
          const v = keyValue(value, e.key, e.shiftKey, min, max, step, big);
          if (v === null) return;
          e.preventDefault();
          e.stopPropagation(); // the metronome's own arrow-key shortcut must not also fire
          if (v !== value) onChange(v);
        }}
      >
        <span className="knob-cap" />
        <span className="knob-pointer" />
      </div>
      <span className="silk">{label}</span>
      {readout && <span className="knob-readout">{readout}</span>}
    </div>
  );
}
