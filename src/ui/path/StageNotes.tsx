// One stage's page: what to learn, and the goals that get you through it.
import type { ReactNode } from 'react';
import { ALL_DONE, goalsFor, goToStage, isReady, setYes, stageOf, type Goal } from '../../logic/path';
import { pairSlug } from '../../logic/changes';
import { buildChord, qualityById } from '../../theory/build';
import { easyVoicing, voicingsFor } from '../../theory/voicings';
import { useChangeBests } from '../bestsStore';
import { GoalMeter } from '../parts/GoalMeter';
import { MiniChord } from '../parts/MiniChord';
import { usePractice } from '../PracticeContext';
import { usePath } from './pathStore';

/** Turns **bold** into <strong>. */
const rich = (text: string) => text.split('**').map((t, i) => (i % 2 ? <strong key={i}>{t}</strong> : t));

function Row({ title, sub, children, below }: { title: string; sub: string; children?: ReactNode; below?: ReactNode }) {
  return (
    <div className="note-row">
      <div>
        <b>{title}</b>
        {sub}
        {below}
      </div>
      {children}
    </div>
  );
}

export function StageNotes({ id }: { id: number }) {
  const [path, setPath] = usePath();
  const [bests] = useChangeBests();
  const { session } = usePractice();
  const stage = stageOf(id);
  const here = stage.id === stageOf(path.stage).id;
  const ahead = stage.id > path.stage;
  const ready = here && isReady(path, bests);
  const go = (to: number) => {
    setPath((s) => goToStage(s, to));
    location.hash = '#/practice';
  };

  const goalRow = (g: Goal) => {
    const d = g.def;
    if (d.type === 'changes') {
      const best = g.met ? `Done at ${g.target}` : g.value ? `Best ${g.value}, need ${g.target}` : `Need ${g.target} a minute`;
      return (
        <Row key={d.id} title={d.name} sub={best} below={!ahead && <GoalMeter value={g.value} target={g.target} label={`${d.name} changes`} />}>
          {here && (
            <a className="ink-btn" href={`#/exercises/${pairSlug(...d.pair)}`}>
              Time it
            </a>
          )}
        </Row>
      );
    }
    if (d.type === 'known')
      return (
        <Row key={d.id} title="Songs from memory" sub={`${g.value} of ${g.target} known`}>
          {here && (
            <a className="ink-btn outline" href="#/practice/set">
              My set
            </a>
          )}
        </Row>
      );
    return (
      <Row key={d.id} title={d.title} sub={g.met ? d.yes : d.no}>
        {here && (
          <button type="button" className={`ink-btn${g.met ? '' : ' outline'}`} aria-pressed={g.met} onClick={() => setPath((s) => setYes(s, d.id, !g.met))}>
            {g.met ? '✓ Did it' : 'I did it'}
          </button>
        )}
      </Row>
    );
  };

  const chords = stage.shapes.length > 0 && (
    <div className="mini-chords">
      {stage.shapes.map(({ chord, easy }) => {
        const v = easy ? easyVoicing(chord.root, chord.quality) : voicingsFor(chord.root, chord.quality)[0];
        const name = buildChord(chord.root, qualityById(chord.quality)).symbol;
        return v && <MiniChord key={name} voicing={v} name={name} hold={easy} />;
      })}
    </div>
  );

  return (
    <div className="page">
      <article className="paper sheet stage-notes">
        <span className="clip" aria-hidden="true" />
        <a className="back" href="#/practice">
          ◂ Path
        </a>
        <h1 className="stage-title">{stage.name}</h1>
        {ahead && <p className="note-flag">You’re on stage {path.stage}. Have a look, or skip ahead if this is already easy.</p>}
        {stage.notes[0] && <p>{rich(stage.notes[0])}</p>}
        {chords}
        {stage.notes.slice(1).map((n) => (
          <p key={n}>{rich(n)}</p>
        ))}
        {stage.steps && (
          <ol className="steps">
            {stage.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        )}
        {stage.tab && (
          <>
            <h2 className="lesson-h">Try it: {stage.tab.title}</h2>
            <div className="tab-view" role="img" aria-label={`Tab: ${stage.tab.title}, melody on the top strings with one bass note per bar`}>
              {stage.tab.systems.map((s) => (
                <pre key={s}>{s}</pre>
              ))}
            </div>
          </>
        )}
        {goalsFor(stage, path, bests).map(goalRow)}
        {stage.song && (
          <Row title={`Song: ${path.songs[stage.song.slot] || 'none yet'}`} sub={stage.song.hint}>
            {here && (
              <a className="ink-btn outline" href="#/practice/set">
                {path.songs[stage.song.slot] ? 'Swap' : 'Pick'}
              </a>
            )}
          </Row>
        )}
        {stage.songSteps && (
          <>
            <h2 className="lesson-h">{stage.songSteps.title}</h2>
            <ol className="steps">
              {stage.songSteps.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </>
        )}
        {stage.id === 4 && (
          <Row title="My set" sub={`${path.songs.filter(Boolean).length} songs`}>
            {here && (
              <a className="ink-btn outline" href="#/practice/set">
                Open
              </a>
            )}
          </Row>
        )}
        {here ? (
          path.stage < ALL_DONE && (
            <button type="button" className={`stamp-btn stage-stamp${ready ? '' : ' off'}`} disabled={!ready || !!session} onClick={() => go(path.stage + 1)}>
              {ready ? 'Stage done' : 'Not yet'}
            </button>
          )
        ) : (
          <button type="button" className="ink-btn outline wide" disabled={!!session} onClick={() => go(stage.id)}>
            {ahead ? 'Skip to this stage' : 'Go back to this stage'}
          </button>
        )}
        {session && (!here || ready) && <p className="small muted">Finish the session that’s running first.</p>}
      </article>
      {here && <p className="sticky-note">Sunday: record your song on your phone. Keep the clip.</p>}
    </div>
  );
}
