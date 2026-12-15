// A number you nudge with −/+ (hold to repeat). On a pedal it reads as a small amber LED; on paper, as ink.
import { ledText } from '../../logic/sevenSeg';
import { useRepeatPress } from '../useRepeatPress';
import { LedDigits } from './LedDigits';

export function Stepper({
  label,
  value,
  min,
  max,
  onChange,
  look = 'led',
  unit,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  look?: 'led' | 'ink';
  unit?: string;
}) {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, v)));
  const minus = useRepeatPress(() => set(value - 1), () => set(value - 5));
  const plus = useRepeatPress(() => set(value + 1), () => set(value + 5));
  const width = String(max).length;
  return (
    <div className={`stepper stepper-${look}`} role="group" aria-label={label}>
      <span className="silk">{label}</span>
      <div className="stepper-row">
        <button type="button" className="rubber small" aria-label={`${label}: less`} disabled={value <= min} {...minus}>
          −
        </button>
        {look === 'led' ? (
          <span className="led-window small" role="img" aria-label={`${value}${unit ? ` ${unit}` : ''}`}>
            <LedDigits text={ledText(value, width)} color="amber" />
          </span>
        ) : (
          <output className="stepper-value" aria-live="polite">
            {value}
          </output>
        )}
        <button type="button" className="rubber small" aria-label={`${label}: more`} disabled={value >= max} {...plus}>
          +
        </button>
      </div>
    </div>
  );
}
