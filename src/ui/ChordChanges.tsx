// Chord changes drill, as a pedal: pick two chords, switch between them for one minute, then enter how many
// switches you made. Keeps your best per pair. You count yourself: tapping the screen would stop your hands.
import { useEffect, useRef, useState } from 'react';
import { chime, primeChime } from '../audio/chime';
import { keepAwake } from '../audio/wakeLock';
import { CHORD_QUALITIES } from '../data/chordQualities';
import { localDate, recordBest } from '../logic/bests';
import { pairKey, parsePairKey, ROUND_S, roundState, type ChordRef } from '../logic/changes';
import { useStored } from '../store';
import { buildChord, qualityById } from '../theory/build';
import { ROOTS } from '../theory/notes';
import { easyVoicing, voicingsFor } from '../theory/voicings';
import { useChangeBests } from './bestsStore';
import { ChordDiagram } from './ChordDiagram';
import { Footswitch } from './parts/Footswitch';
import { LedDigits } from './parts/LedDigits';
import { Lamps, Pedal, PedalName, Sticker } from './parts/Pedal';

const symbolOf = (c: ChordRef) => buildChord(c.root, qualityById(c.quality)).symbol;

const C = (root: number, quality = 'maj'): ChordRef => ({ root, quality });
/** Open-chord pairs most beginners work on first. */
const COMMON: [ChordRef, ChordRef][] = [
  [C(9), C(2)], // A–D
  [C(0), C(7)], // C–G
  [C(7), C(2)], // G–D
  [C(4, 'min'), C(0)], // Em–C
  [C(9, 'min'), C(4)], // Am–E
  [C(2), C(4, 'min')], // D–Em
];

/** `pair` opens the drill on two chords, e.g. from the Path. */
export function ChordChanges({ pair }: { pair?: [ChordRef, ChordRef] }) {
  const [a, setA] = useStored<ChordRef>('changes.a', C(9));
  const [b, setB] = useStored<ChordRef>('changes.b', C(2));
  useEffect(() => {
    if (!pair) return;
    setA(pair[0]);
    setB(pair[1]);
    // Only when the drill opens: after that the pickers are free to change it.
  }, []);
  const [bests, setBests] = useChangeBests();
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [count, setCount] = useState('');
  const [note, setNote] = useState<string | null>(null);
  const chimed = useRef(false);

  const key = pairKey(a, b);
  const best = bests[key];
  const state = startedAt === null ? null : roundState(now - startedAt);
  const phase = state?.phase ?? 'idle';
  const active = phase === 'countdown' || phase === 'running';

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [active]);

  useEffect(() => {
    if (phase === 'done' && !chimed.current) {
      chimed.current = true;
      chime(2);
      keepAwake('changes', false);
    }
  }, [phase]);
  useEffect(() => () => keepAwake('changes', false), []);

  const go = () => {
    primeChime(); // inside the tap, so iOS lets the chime play later
    chimed.current = false;
    const t = Date.now();
    setNow(t);
    setStartedAt(t);
    setCount('');
    setNote(null);
    keepAwake('changes', true);
  };
  const stop = () => {
    setStartedAt(null);
    keepAwake('changes', false);
  };
  const save = () => {
    const n = Math.round(Number(count));
    if (!Number.isFinite(n) || n <= 0) return;
    if (best && best.value >= n) setNote(`${n} changes. Your best for this pair is still ${best.value}.`);
    else {
      setBests((prev) => recordBest(prev, key, n, localDate()));
      setNote(best ? `New best! ${n} changes, up from ${best.value}.` : `First score saved: ${n} changes.`);
    }
    setStartedAt(null);
  };
  const choose = ([x, y]: [ChordRef, ChordRef]) => {
    setA(x);
    setB(y);
    setNote(null);
  };

  // When both chords have it, show the version where ring finger and pinky never move.
  const easyA = easyVoicing(a.root, a.quality);
  const easyB = easyVoicing(b.root, b.quality);
  const shapes = easyA && easyB ? [easyA, easyB] : [a, b].map((c) => voicingsFor(c.root, c.quality)[0]);

  const pairs = Object.entries(bests)
    .map(([k, v]) => ({ key: k, pair: parsePairKey(k), ...v }))
    .filter((p): p is typeof p & { pair: [ChordRef, ChordRef] } => p.pair !== null)
    .sort((x, y) => y.date.localeCompare(x.date));

  // The LED clock: 1:00 waiting, an amber countdown, then the minute ticking down.
  const clock =
    phase === 'countdown' ? `  ${state!.left}` : phase === 'running' ? `0:${String(state!.left).padStart(2, '0')}` : phase === 'done' ? '0:00' : '1:00';
  const clockLabel =
    phase === 'countdown' ? `Starting in ${state!.left}` : phase === 'running' ? `${state!.left} seconds left` : phase === 'done' ? 'Time is up' : 'One minute';

  return (
    <>
      <Pedal color="blue" label="Chord changes pedal" className="changes-pedal">
        <span id="chord-changes" className="anchor" />
        <PedalName name="Changes" model="One-minute drill · FB-4" />
        <p className="silk-text">
          Switch between two chords for one minute, strumming once each time a chord lands. Count every switch ({symbolOf(a)} →{' '}
          {symbolOf(b)} is 1, back again is 2), then punch in the number.
          {easyA && easyB && ' Your ring finger and pinky never lift.'}
        </p>

        <Lamps
          label="Common pairs"
          columns={3}
          disabled={active}
          value={key}
          options={COMMON.map((p) => ({ value: pairKey(p[0], p[1]), label: `${symbolOf(p[0])}–${symbolOf(p[1])}` }))}
          onChange={(k) => {
            const p = COMMON.find((x) => pairKey(x[0], x[1]) === k);
            if (p) choose(p);
          }}
        />
        <div className="pick-pair">
          <ChordPick label="First chord" value={a} onChange={setA} disabled={active} />
          <ChordPick label="Second chord" value={b} onChange={setB} disabled={active} />
        </div>

        <div className="changes-cards">
          {[a, b].map((c, i) => {
            const v = shapes[i];
            const chord = buildChord(c.root, qualityById(c.quality));
            return (
              <Sticker key={i} className="changes-card">
                <span className="sticker-symbol">{chord.symbol}</span>
                {v && <ChordDiagram voicing={v} chord={chord} />}
              </Sticker>
            );
          })}
        </div>

        <div className="changes-run">
          <div className={`led-window clock${phase === 'countdown' ? ' amber' : ''}`} role="timer" aria-label={clockLabel}>
            <LedDigits text={clock} color={phase === 'countdown' ? 'amber' : 'red'} />
          </div>
          {phase === 'done' ? null : active ? (
            <Footswitch size="md" onClick={stop} on label="Stop the round" caption="Stop" />
          ) : (
            <Footswitch size="md" onClick={go} label="Start one minute" caption="Stomp to go" />
          )}
        </div>
        <p className="silk-text status" aria-live="polite">
          {phase === 'countdown' && `Fingers on ${symbolOf(a)}…`}
          {phase === 'running' && 'Switch! Count in your head.'}
          {phase === 'idle' && (best ? `Best for ${symbolOf(a)}–${symbolOf(b)}: ${best.value} changes` : 'No score for this pair yet.')}
        </p>

        {phase === 'done' && (
          <form
            className="sticker changes-entry"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <p>
              <strong>Time!</strong> How many changes in {ROUND_S} seconds?
            </p>
            <div className="entry-row">
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={300}
                value={count}
                aria-label="Number of changes"
                autoFocus
                onChange={(e) => setCount(e.target.value)}
              />
              <button type="submit" className="ink-btn">
                Save
              </button>
              <button type="button" className="ink-btn outline" onClick={stop}>
                Skip
              </button>
            </div>
          </form>
        )}
        {note && (
          <p className="marker-note on-pedal" role="status">
            {note}
          </p>
        )}
      </Pedal>

      {pairs.length > 0 && (
        <details className="paper sheet">
          <summary>
            <span className="manual-tab">Scores</span> Your chord changes ({pairs.length})
          </summary>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Pair</th>
                  <th>Best</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {pairs.map((p) => (
                  <tr key={p.key}>
                    <td>
                      <button className="link" disabled={active} onClick={() => choose(p.pair)}>
                        {symbolOf(p.pair[0])} – {symbolOf(p.pair[1])}
                      </button>
                    </td>
                    <td>{p.value}</td>
                    <td>{p.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </>
  );
}

function ChordPick(p: { label: string; value: ChordRef; onChange: (c: ChordRef) => void; disabled: boolean }) {
  return (
    <div className="pick">
      <span className="silk">{p.label}</span>
      <div className="pick-row">
        <select
          aria-label={`${p.label}: root`}
          value={p.value.root}
          disabled={p.disabled}
          onChange={(e) => p.onChange({ ...p.value, root: Number(e.target.value) })}
        >
          {ROOTS.map((r) => (
            <option key={r.pc} value={r.pc}>
              {r.label}
            </option>
          ))}
        </select>
        <select
          aria-label={`${p.label}: type`}
          value={p.value.quality}
          disabled={p.disabled}
          onChange={(e) => p.onChange({ ...p.value, quality: e.target.value })}
        >
          {CHORD_QUALITIES.map((q) => (
            <option key={q.id} value={q.id}>
              {q.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
