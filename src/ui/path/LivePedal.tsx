// The stage you're on, as one pedal: goals, the one thing to do now, and a switch to start.
import { SET_SLOTS } from '../../data/pathStages';
import { localDate } from '../../logic/bests';
import { goalsFor, goToStage, isReady, LAST_STAGE, planFor, stageOf, todayAt, type Goal } from '../../logic/path';
import { formatClock, itemRemaining } from '../../logic/practice';
import { useChangeBests } from '../bestsStore';
import { Footswitch } from '../parts/Footswitch';
import { GoalMeter } from '../parts/GoalMeter';
import { LedDigits } from '../parts/LedDigits';
import { Pedal } from '../parts/Pedal';
import { useNow, usePractice } from '../PracticeContext';
import { usePath } from './pathStore';

const goalLabel = ({ def, value, target }: Goal) =>
  def.type === 'changes' ? `${def.name} changes` : def.type === 'known' ? `Songs from memory: ${value} of ${target}` : def.label;

export function LivePedal() {
  const p = usePractice();
  const [path, setPath] = usePath();
  const [bests] = useChangeBests();
  const session = p.session;
  const running = !!session && session.resumedAt !== null;
  const now = useNow(running);

  const stage = stageOf(path.stage);
  const today = localDate();
  const plan = session?.plan ?? planFor(path);
  const at = session?.index ?? todayAt(path, today, plan.length);
  const finished = !session && at >= plan.length;
  const ready = !session && isReady(path, bests);
  const item = plan[Math.min(at, plan.length - 1)];
  const needsSong = !session && path.stage === 1 && !path.songs[0];
  const minutes = Math.round((path.today?.date === today ? path.today.ms : 0) / 60_000);
  const left = session ? (itemRemaining(session, plan, now) ?? 0) : 0;
  const clock = formatClock(Math.ceil(left / 1000) * 1000);

  const start = () => p.startPlan(plan, finished ? 0 : at);
  const skip = () => (session ? p.next() : setPath((s) => ({ ...s, today: { date: today, at: at + 1, ms: s.today?.date === today ? s.today.ms : 0 } })));
  const finish = () => {
    if (!p.finish()) alert('Sessions under 10 seconds are not saved.');
  };

  return (
    <Pedal color={stage.color} label={`Stage ${stage.id}: ${stage.name}`} className="path-live">
      <h1 className={`pedal-title${stage.name.length > 12 ? ' long' : ''}`}>{stage.name}</h1>
      <a className="path-notes-link" href={`#/practice/stage-${stage.id}`}>
        Stage {stage.id} of {LAST_STAGE}, read the notes
      </a>

      {!session && (
        <div className="path-goals">
          {goalsFor(stage, path, bests).map((g) =>
            g.def.type === 'changes' ? (
              <div key={g.def.id} className="path-goal">
                <span>{goalLabel(g)}</span>
                <span>{g.value ? `${g.value} of ${g.target}` : 'Not timed yet'}</span>
                <GoalMeter value={g.value} target={g.target} label={goalLabel(g)} />
              </div>
            ) : (
              <div key={g.def.id} className="path-goal-lamp">
                <span className={`led${g.met ? ' ok' : ''}`} aria-hidden="true" />
                {goalLabel(g)}
                <span className="sr-only">{g.met ? ', done' : ', not yet'}</span>
              </div>
            ),
          )}
        </div>
      )}

      {ready ? (
        <div className="sticker path-card pass">
          <div>
            <b>Stage {stage.id} done</b>
            <span>{path.stage < LAST_STAGE ? `Stomp to switch on ${stageOf(path.stage + 1).name}` : 'Stomp to light the room'}</span>
          </div>
        </div>
      ) : finished ? (
        <div className="sticker path-card">
          <div>
            <b>{minutes ? `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} played` : 'Done for today'}</b>
            <span>{minutes ? 'Saved in your notebook' : 'Too short to save'}</span>
          </div>
        </div>
      ) : needsSong ? (
        <div className="sticker path-card">
          <div>
            <b>Pick a first song</b>
            <span>{SET_SLOTS[0].ideas[0]} fits this stage</span>
          </div>
          <a className="ink-btn" href="#/practice/set">
            Pick
          </a>
        </div>
      ) : (
        <div className="sticker path-card">
          <div>
            <b className={item.label.length > 17 ? 'long' : ''} aria-live="polite">
              {item.label}
            </b>
            {item.href ? <a href={item.href}>{item.detail}</a> : <span>{item.detail}</span>}
          </div>
          {session ? (
            <div className="led-window" role="timer" aria-label={`${clock} left`}>
              <LedDigits text={clock} color={left < 10_000 ? 'amber' : 'red'} />
            </div>
          ) : (
            <div className="path-mins">
              {item.minutes}
              <small>min</small>
            </div>
          )}
        </div>
      )}

      {!ready && (
        <div className="path-dots" role="img" aria-label={`${Math.min(at, plan.length)} of ${plan.length} parts done today`}>
          {plan.map((x, i) => (
            <i key={x.id} className={i < at ? 'done' : i === at ? 'now' : ''} />
          ))}
        </div>
      )}

      {ready ? (
        <div className="stomp-row">
          {/* You may come back to a stage you've passed, so practicing it has to stay possible. */}
          <Footswitch size="md" led={false} onClick={start} label="Practice this stage" caption="Practice" />
          <Footswitch
            onClick={() => setPath((s) => goToStage(s, s.stage + 1))}
            label={path.stage < LAST_STAGE ? `Move on to stage ${path.stage + 1}` : 'Light the room'}
            caption={path.stage < LAST_STAGE ? 'Next stage' : 'Light it up'}
            on="ok"
          />
        </div>
      ) : finished ? (
        <div className="stomp-row">
          <Footswitch onClick={() => setPath((s) => ({ ...s, today: null }))} label="Go again" caption="Go again" on="ok" />
        </div>
      ) : (
        <div className="stomp-row">
          <Footswitch size="md" led={false} onClick={skip} disabled={!session && at >= plan.length - 1} label="Next part" caption="Next" />
          <Footswitch
            onClick={!session ? start : running ? p.pause : p.resume}
            on={running}
            label={!session ? 'Start' : running ? 'Pause' : 'Resume'}
            caption={!session ? 'Stomp to start' : running ? 'Stomp to pause' : 'Stomp to go on'}
          />
        </div>
      )}

      {session && !running && (
        <div className="pedal-buttons path-end">
          <button type="button" className="ink-btn" onClick={finish}>
            Finish and save
          </button>
          <button
            type="button"
            className="ink-btn outline"
            onClick={() => {
              if (confirm('Discard this session without saving it?')) p.finish(true);
            }}
          >
            Discard
          </button>
        </div>
      )}
    </Pedal>
  );
}
