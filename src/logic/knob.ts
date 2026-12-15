// Math for the rotary knobs: where the pointer sits, and what a drag or key press does to the value.
// Pure functions so the feel can be tested without a browser.

/** Knobs sweep 270°, from -135° (min) to +135° (max), like most pedal pots. */
export const SWEEP = 270;

export function knobAngle(value: number, min: number, max: number): number {
  if (max <= min) return -SWEEP / 2;
  const t = Math.min(1, Math.max(0, (value - min) / (max - min)));
  return Math.round(-SWEEP / 2 + t * SWEEP);
}

/** Rounds to the nearest step and keeps the value in range. Avoids float noise like 0.30000000000000004. */
export function snap(value: number, min: number, max: number, step: number): number {
  const n = Math.round((value - min) / step);
  const v = min + n * step;
  const clean = Number(v.toFixed(6));
  return Math.min(max, Math.max(min, clean));
}

/**
 * Value after dragging. Up (negative dy) turns the knob up, like a real pot under your thumb.
 * `pxPerStep` sets how far you move for one step: bigger is finer.
 */
export function dragValue(start: number, dy: number, pxPerStep: number, min: number, max: number, step: number): number {
  return snap(start + Math.round(-dy / pxPerStep) * step, min, max, step);
}

/** Value after a key press, or null when the key doesn't turn knobs. Page keys and Shift move by `big`. */
export function keyValue(value: number, key: string, shift: boolean, min: number, max: number, step: number, big: number): number | null {
  const d: Record<string, number> = {
    ArrowUp: 1,
    ArrowRight: 1,
    ArrowDown: -1,
    ArrowLeft: -1,
    PageUp: big / step,
    PageDown: -big / step,
  };
  if (key === 'Home') return min;
  if (key === 'End') return max;
  if (!(key in d)) return null;
  const n = shift && Math.abs(d[key]) === 1 ? (d[key] * big) / step : d[key];
  return snap(value + n * step, min, max, step);
}
