// The path itself: stages you've passed as small pedals above the live one, the ones ahead below it,
// all wired by patch cables that end at the room you'll play for.
import type { ReactNode } from 'react';
import { PATH_STAGES } from '../../data/pathStages';
import { ALL_DONE, LAST_STAGE } from '../../logic/path';

const CABLES = ['#c8381f', '#6f8fb5', '#e3a622', '#59a36b'];
const WIDTH = 347;
/** Distance between the tops of two pedals in the chain. */
const STEP = 186;
const AMP_H = 118;

function Cable({ d, color }: { d: string; color: string }) {
  return (
    <>
      <path d={d} fill="none" stroke="#000" strokeOpacity={0.45} strokeWidth={11} transform="translate(3 6)" />
      <path d={d} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />
      <path d={d} fill="none" stroke="#fff" strokeOpacity={0.25} strokeWidth={2} transform="translate(-1.5 -1.5)" />
    </>
  );
}

function Plug({ x, y }: { x: number; y: number }) {
  return (
    <>
      <rect x={x - 10} y={y - 9} width={20} height={18} rx={3} fill="#b9b9b9" stroke="#555" />
      <rect x={x - 10} y={y - 4} width={20} height={3} fill="#eee" />
    </>
  );
}

function Screws() {
  return (
    <>
      {['tl', 'tr', 'bl', 'br'].map((c, i) => (
        <span key={c} className={`screw ${c}`} aria-hidden="true" style={{ '--turn': `${[30, 75, 120, 10][i]}deg` } as React.CSSProperties} />
      ))}
    </>
  );
}

/** Stages behind you: small pedals with a green light, plugged into the live one. */
export function PassedStages({ stage }: { stage: number }) {
  const n = Math.min(stage - 1, LAST_STAGE);
  if (n < 1) return null;
  const end = 6 + (n - 1) * 94 + 72;
  return (
    <div className="path-passed">
      <svg width={WIDTH} height={90} aria-hidden="true">
        {Array.from({ length: n - 1 }, (_, i) => {
          const x = 6 + i * 94;
          return <Cable key={i} color={CABLES[i]} d={`M${x + 72} 31 C${x + 80} 24 ${x + 86} 38 ${x + 94} 31`} />;
        })}
        {n < LAST_STAGE ? (
          <Cable color={CABLES[n - 1]} d={`M${end} 31 C${end + 44} 26 ${end + 48} 44 ${end + 36} 92`} />
        ) : (
          <Cable color={CABLES[n - 1]} d={`M${end - 36} 58 C${end - 36} 74 ${end - 30} 80 ${end - 34} 92`} />
        )}
      </svg>
      {PATH_STAGES.slice(0, n).map((s) => (
        <a key={s.id} href={`#/practice/stage-${s.id}`} className={`pedal pedal-${s.color} path-mini`} aria-label={`Stage ${s.id}, ${s.name}, behind you. Read the notes`}>
          <i aria-hidden="true" />
          {s.id}
        </a>
      ))}
    </div>
  );
}

/** Stages ahead, zigzagging down to the amp. */
export function StagesAhead({ stage }: { stage: number }) {
  const ahead = PATH_STAGES.filter((s) => s.id > stage);
  const lit = stage >= ALL_DONE;
  const cables: ReactNode[] = [];
  const plugs: ReactNode[] = [];
  let ampTop = 100;

  if (!ahead.length) cables.push(<Cable key="amp" color={CABLES[3]} d="M14 -20 C2 40 10 74 60 84 S104 96 106 110" />);
  else {
    cables.push(<Cable key="in" color={CABLES[0]} d="M14 -20 C2 60 10 134 84 138 S150 138 172 138" />);
    plugs.push(<Plug key="in" x={176} y={138} />);
  }
  const tops = ahead.map((_, i) => 58 + STEP * i);
  ahead.forEach((s, i) => {
    const right = i % 2 === 0; // pedals alternate right, left, right
    const color = CABLES[(i + 1) % CABLES.length];
    const out = tops[i] + (right ? 70 : 74);
    plugs.push(<Plug key={`${s.id}-out`} x={right ? 330 : 20} y={out} />);
    if (i === ahead.length - 1) {
      ampTop = tops[i] + 210;
      cables.push(
        <Cable
          key={s.id}
          color={color}
          d={
            right
              ? `M330 ${out} C380 ${out + 10} 372 ${out + 90} 300 ${out + 112} S262 ${out + 136} 258 ${out + 150}`
              : `M22 ${out} C-28 ${out + 10} -20 ${out + 90} 48 ${out + 112} S86 ${out + 136} 90 ${out + 150}`
          }
        />,
      );
      return;
    }
    const into = tops[i + 1] + (right ? 72 : 78);
    plugs.push(<Plug key={`${s.id}-next`} x={right ? 180 : 176} y={into} />);
    cables.push(
      <Cable
        key={s.id}
        color={color}
        d={
          right
            ? `M330 ${out} C385 ${out + 6} 352 ${out + 108} 290 ${out + 154} S210 ${into} 186 ${into}`
            : `M22 ${out} C-34 ${out + 12} -8 ${out + 152} 70 ${out + 174} S140 ${into} 172 ${into}`
        }
      />,
    );
  });

  const height = ampTop + AMP_H;
  return (
    <div className="path-chain" style={{ height }}>
      <svg className="path-cables" width={WIDTH} height={height} viewBox={`0 0 ${WIDTH} ${height}`} aria-hidden="true">
        {cables}
        {plugs}
      </svg>
      {ahead.map((s, i) => {
        const right = i % 2 === 0;
        return (
          <div key={s.id}>
            <p className="path-say" style={{ left: right ? 44 : 206, top: right ? tops[i] - 14 : tops[i] + 88, width: right ? 134 : 140 }}>
              <b>{i === 0 ? 'Then' : i === ahead.length - 1 ? 'Last' : 'After that'}</b>
              {s.teaser}
            </p>
            <a
              href={`#/practice/stage-${s.id}`}
              className={`pedal pedal-${s.color} path-small`}
              style={{ left: right ? 180 : 22, top: tops[i] }}
              aria-label={`Stage ${s.id}, ${s.name}, ahead of you. Read the notes`}
            >
              <Screws />
              <b>{s.name}</b>
              <span className="path-knobs" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="path-switch" aria-hidden="true" />
            </a>
          </div>
        );
      })}
      <div className={`path-amp${lit ? ' lit' : ''}`} style={{ top: ampTop }}>
        <div>
          <b>The room</b>
          {lit ? 'You played it. Who’s next?' : '15 minutes for one real person'}
        </div>
      </div>
    </div>
  );
}
