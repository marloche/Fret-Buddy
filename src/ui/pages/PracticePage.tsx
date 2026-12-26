// The Path tab: the stage you're on as a pedal, the rest of the path wired below it, then the
// free timer with your own routine, and a notebook page with this week's practice.
import { useState } from 'react';
import { EXERCISES, exerciseById } from '../../data/exercises';
import {
  dayTotals,
  elapsed,
  formatClock,
  formatDuration,
  itemRemaining,
  summarize,
  totalMinutes,
  type RoutineItem,
} from '../../logic/practice';
import { ExerciseCard } from '../ExerciseCard';
import { Footswitch } from '../parts/Footswitch';
import { LedDigits } from '../parts/LedDigits';
import { Pedal, PedalName } from '../parts/Pedal';
import { LivePedal } from '../path/LivePedal';
import { MySet } from '../path/MySet';
import { PassedStages, StagesAhead } from '../path/PathCables';
import { usePath } from '../path/pathStore';
import { StageNotes } from '../path/StageNotes';
import { useNow, usePractice } from '../PracticeContext';
import { canSave } from '../../store';

const MINUTE_CHOICES = [1, 2, 3, 5, 10, 15, 20, 30];
/** A day with at least this much practice gets a full, dark bar. */
const GOOD_DAY_MS = 15 * 60_000;
const SAVES = canSave();

/** The page itself, or one of its sheets: #/practice/stage-2, #/practice/set. */
export function PracticePage({ sub }: { sub?: string }) {
  const p = usePractice();
  const [path] = usePath();
  const stage = sub?.match(/^stage-([1-4])$/);
  if (stage) return <StageNotes key={sub} id={Number(stage[1])} />;
  if (sub === 'set') return <MySet />;
  // Your own routine or the free timer takes over the page until it's finished.
  if (p.session && !p.session.plan)
    return (
      <div className="page">
        <SessionView />
        <LogView />
      </div>
    );
  return (
    <div className="page">
      {!SAVES && (
        <p className="note-flag board" role="status">
          This browser isn’t saving. Your scores will be gone when you close it. Open Fret Buddy from the home screen instead.
        </p>
      )}
      <PassedStages stage={path.stage} />
      <LivePedal />
      <StagesAhead stage={path.stage} />
      <JustPlay />
      <LogView />
    </div>
  );
}

function JustPlay() {
  const p = usePractice();
  const [editing, setEditing] = useState(false);
  const busy = !!p.session;
  return (
    <>
      <Pedal color="black" label="Just play pedal" className="just-play">
        <div className="pedal-name">
          <h2 className="pedal-title">Just play</h2>
          <span className="silk-text">{busy ? 'Finish the path session first' : 'No plan, only the clock'}</span>
        </div>
        <div className="stomp-row two">
          <Footswitch
            size="md"
            led={false}
            onClick={() => p.start(true)}
            disabled={busy || !p.routine.length}
            label={`Start my routine, ${totalMinutes(p.routine)} minutes`}
            caption="My routine"
          />
          <Footswitch size="md" led={false} onClick={() => p.start(false)} disabled={busy} label="Start free timer" caption="Free timer" />
        </div>
        <button type="button" className="pedal-link" aria-expanded={editing} onClick={() => setEditing((e) => !e)}>
          {editing ? 'Close my routine' : 'Edit my routine'}
        </button>
      </Pedal>
      {editing && <RoutineEditor />}
    </>
  );
}

function RoutineEditor() {
  const { routine, setRoutine } = usePractice();
  const update = (i: number, patch: Partial<RoutineItem>) => setRoutine(routine.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= routine.length) return;
    const next = [...routine];
    [next[i], next[j]] = [next[j], next[i]];
    setRoutine(next);
  };
  const add = (value: string) => {
    if (!value) return;
    const id = `r${Date.now()}`;
    const ex = exerciseById(value);
    const item: RoutineItem = ex
      ? { id, kind: 'exercise', exerciseId: ex.id, label: ex.name, minutes: 5 }
      : value === 'scales'
        ? { id, kind: 'scales', label: 'Scales', minutes: 5 }
        : value === 'chords'
          ? { id, kind: 'chords', label: 'Chord changes', minutes: 5 }
          : value === 'learn'
            ? { id, kind: 'learn', label: 'Read a lesson', minutes: 5 }
            : { id, kind: 'free', label: 'Play a song', minutes: 10 };
    setRoutine([...routine, item]);
  };

  return (
    <section className="paper setlist">
      <span className="tape" aria-hidden="true" />
      <h2 className="setlist-title">My routine · {totalMinutes(routine)} min</h2>
      {routine.length === 0 && <p className="muted">Empty. Add something below.</p>}
      <ol className="routine">
        {routine.map((r, i) => (
          <li key={r.id}>
            <input className="routine-label" value={r.label} aria-label="Item name" onChange={(e) => update(i, { label: e.target.value })} />
            <select value={r.minutes} aria-label="Minutes" onChange={(e) => update(i, { minutes: Number(e.target.value) })}>
              {MINUTE_CHOICES.map((m) => (
                <option key={m} value={m}>
                  {m}'
                </option>
              ))}
            </select>
            <span className="routine-btns">
              <button aria-label="Move up" onClick={() => move(i, -1)} disabled={i === 0}>
                ↑
              </button>
              <button aria-label="Move down" onClick={() => move(i, 1)} disabled={i === routine.length - 1}>
                ↓
              </button>
              <button aria-label="Remove" onClick={() => setRoutine(routine.filter((_, j) => j !== i))}>
                ✕
              </button>
            </span>
          </li>
        ))}
      </ol>
      <label className="field">
        <span className="label">Add to my routine</span>
        <select value="" onChange={(e) => add(e.target.value)}>
          <option value="">Choose…</option>
          <optgroup label="Drills">
            {EXERCISES.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </optgroup>
          <optgroup label="Other">
            <option value="scales">Scales</option>
            <option value="chords">Chord changes</option>
            <option value="learn">Read a lesson</option>
            <option value="free">Play a song / free play</option>
          </optgroup>
        </select>
      </label>
      <p className="small muted">Item names can be edited, e.g. the song you're learning.</p>
    </section>
  );
}

const LINKS: Partial<Record<RoutineItem['kind'], [string, string]>> = {
  scales: ['#/scales', 'Open Scales'],
  chords: ['#/chords', 'Open Chords'],
  learn: ['#/learn', 'Open Learn'],
};

function SessionView() {
  const p = usePractice();
  const s = p.session!;
  const running = s.resumedAt !== null;
  const now = useNow(running);
  const total = elapsed(s, now);
  const item = s.index !== null ? p.routine[s.index] : undefined;
  const left = itemRemaining(s, p.routine, now);
  const exercise = item?.exerciseId ? exerciseById(item.exerciseId) : undefined;
  const link = item ? LINKS[item.kind] : undefined;
  const clock = s.done ? formatClock(total) : item ? formatClock(left ?? 0) : formatClock(total);
  const warn = !s.done && item && left !== null && left < 10_000;

  const finish = () => {
    const saved = p.finish();
    if (!saved) alert('Sessions under 10 seconds are not saved.');
  };

  return (
    <>
      <Pedal color="black" label="Session pedal">
        <div className="pedal-head">
          <PedalName name="Session" model="Practice looper · FB-5" />
          <span className={`rec-light${running ? ' on' : ''}`} aria-hidden="true">
            {running ? 'REC' : s.done ? 'DONE' : 'PAUSED'}
          </span>
        </div>
        {s.done ? (
          <p className="pedal-line">Routine complete ✓</p>
        ) : item ? (
          <p className="pedal-line">
            <span className="silk">
              Item {s.index! + 1} of {p.routine.length}
            </span>
            {item.label}
          </p>
        ) : (
          <p className="pedal-line">Free practice</p>
        )}
        <div className={`led-window clock${warn ? ' warn' : ''}`} role="timer" aria-label={item && !s.done ? `${clock} left` : `${clock} practiced`}>
          <LedDigits text={clock} color={warn ? 'amber' : 'red'} />
        </div>
        <p className="silk-text">
          Session {formatClock(total)}
          {s.maxBpm !== null && ` · top tempo ${s.maxBpm} BPM`}
        </p>
        <div className="stomp-row three">
          {s.index !== null ? (
            <button className="rubber" onClick={p.prev} disabled={s.index === 0 && !s.done} aria-label="Previous item">
              ⏮
            </button>
          ) : (
            <span />
          )}
          {!s.done && (
            <Footswitch size="md" onClick={running ? p.pause : p.resume} on={running} label={running ? 'Pause' : 'Resume'} caption={running ? 'Pause' : 'Resume'} />
          )}
          {s.index !== null && !s.done ? (
            <button className="rubber" onClick={p.next} aria-label="Next item">
              ⏭
            </button>
          ) : (
            <span />
          )}
        </div>
        <div className="pedal-buttons">
          <button className="ink-btn light" onClick={finish}>
            Finish &amp; save
          </button>
          <button
            className="ink-btn outline light"
            onClick={() => {
              if (confirm('Discard this session without saving it?')) p.finish(true);
            }}
          >
            Discard
          </button>
        </div>
        {link && !s.done && (
          <a className="pedal-link" href={link[0]}>
            {link[1]} →
          </a>
        )}
      </Pedal>
      {exercise && !s.done && <ExerciseCard exercise={exercise} />}
    </>
  );
}

function LogView() {
  const p = usePractice();
  const now = Date.now();
  const sum = summarize(p.log, now);
  const days = dayTotals(p.log, now);
  const max = Math.max(GOOD_DAY_MS, ...days.map((d) => d.ms));
  return (
    <section className="paper notebook" aria-label="Practice log">
      <div className="notebook-head">
        <h2 className="marker-title">This week</h2>
        <span className="mono">{sum.weekMs ? formatDuration(sum.weekMs) : '0 min'}</span>
      </div>
      <div className="week-bars" role="img" aria-label={days.map((d) => `${weekday(d.day, 'long')}: ${Math.round(d.ms / 60_000)} min`).join(', ')}>
        {days.map((d, i) => (
          <span key={d.day} className="day">
            <span className="day-min">{d.ms ? Math.round(d.ms / 60_000) : '·'}</span>
            <span
              className={`bar${d.ms >= GOOD_DAY_MS ? ' full' : ''}${i === days.length - 1 ? ' today' : ''}`}
              style={{ height: `${Math.max(3, Math.round((d.ms / max) * 64))}px` }}
            />
            <span className="day-name">{weekday(d.day, 'narrow')}</span>
          </span>
        ))}
      </div>
      <p className="stats-line">
        <strong>{sum.weekSessions}</strong> {sum.weekSessions === 1 ? 'session' : 'sessions'} · <strong>{sum.streakDays}</strong>-day streak
      </p>
      {p.log.length === 0 ? (
        <p className="muted">No sessions yet. Finished sessions show up here.</p>
      ) : (
        <ul className="log">
          {p.log.map((e) => (
            <li key={e.id}>
              <div className="log-head">
                <strong>
                  {new Date(e.start).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}{' '}
                  <span className="muted">{new Date(e.start).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>
                </strong>
                <span>
                  {formatDuration(e.durationMs)}
                  {e.maxBpm !== null && ` · ${e.maxBpm} BPM`}
                </span>
              </div>
              <div className="log-items">{e.items.join(' · ')}</div>
              <button
                className="link small"
                onClick={() => {
                  if (confirm('Delete this log entry? This cannot be undone.')) p.deleteEntry(e.id);
                }}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const weekday = (t: number, style: 'narrow' | 'long') => new Date(t).toLocaleDateString(undefined, { weekday: style });
