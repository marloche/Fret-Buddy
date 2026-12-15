// Seven-segment LED readout. Digits, blanks, '-' and ':' (drawn as two dots).
import { segmentsFor, type Segment } from '../../logic/sevenSeg';

const POLY: Record<Segment, string> = {
  a: '7,4 9.5,1.5 24.5,1.5 27,4 24.5,6.5 9.5,6.5',
  b: '29,5 31.5,7.5 31.5,26.5 29,29 26.5,26.5 26.5,7.5',
  c: '29,31 31.5,33.5 31.5,52.5 29,55 26.5,52.5 26.5,33.5',
  d: '7,56 9.5,53.5 24.5,53.5 27,56 24.5,58.5 9.5,58.5',
  e: '5,31 7.5,33.5 7.5,52.5 5,55 2.5,52.5 2.5,33.5',
  f: '5,5 7.5,7.5 7.5,26.5 5,29 2.5,26.5 2.5,7.5',
  g: '7,30 9.5,27.5 24.5,27.5 27,30 24.5,32.5 9.5,32.5',
};
const ALL = Object.keys(POLY) as Segment[];

/** `text` is drawn as-is (pad it yourself, see ledText). Hidden from screen readers: give the parent a label. */
export function LedDigits({ text, color = 'red' }: { text: string; color?: 'red' | 'amber' }) {
  return (
    <span className={`led-digits ${color}`} aria-hidden="true">
      {text.split('').map((ch, i) =>
        ch === ':' ? (
          <span key={i} className="led-colon">
            <i />
            <i />
          </span>
        ) : (
          <svg key={i} viewBox="0 0 34 60" className="led-digit">
            {ALL.map((s) => (
              <polygon key={s} points={POLY[s]} className={segmentsFor(ch).has(s) ? 'lit' : ''} />
            ))}
          </svg>
        ),
      )}
    </span>
  );
}
