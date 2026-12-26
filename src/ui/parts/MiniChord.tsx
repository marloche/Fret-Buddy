// A small chord box for comparing shapes side by side. `hold` paints the ring finger and
// pinky red, for shapes where those two never move.
import type { Voicing } from '../../theory/voicings';

export function MiniChord({ voicing, name, hold = false }: { voicing: Voicing; name: string; hold?: boolean }) {
  const x = (s: number) => 8 + s * 9;
  const y = (f: number) => 14 + f * 13;
  const describe = voicing.frets.map((f) => (f === null ? 'x' : f)).join(' ');
  return (
    <figure className="mini-chord">
      <figcaption>{name}</figcaption>
      <svg viewBox="0 0 61 56" role="img" aria-label={`${name}: ${describe} (low to high)`}>
        {voicing.frets.map((_, s) => (
          <path key={s} d={`M${x(s)} 14V53`} stroke="#1d1a14" />
        ))}
        {[0, 1, 2, 3].map((f) => (
          <path key={f} d={`M8 ${y(f)}H53`} stroke="#1d1a14" strokeWidth={f ? 1 : 3} />
        ))}
        {voicing.frets.map((f, s) =>
          f === null ? (
            <path key={s} d={`M${x(s) - 2.5} 3.5l5 5m0 -5l-5 5`} stroke="#1d1a14" strokeWidth={1.3} />
          ) : f === 0 ? (
            <circle key={s} cx={x(s)} cy={6} r={2.8} fill="none" stroke="#1d1a14" />
          ) : (
            <circle key={s} cx={x(s)} cy={y(f) - 6.5} r={4.8} fill={hold && voicing.fingers[s]! > 2 ? '#c8381f' : '#1d1a14'} />
          ),
        )}
      </svg>
    </figure>
  );
}
