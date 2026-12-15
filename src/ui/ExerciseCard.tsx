// One drill, printed as a tab sheet held by a clip: stamps, steps or tab, tips, your best and a load button.
import { CATEGORY_LABELS, type Exercise } from '../data/exercises';
import { SUBDIVISIONS } from '../logic/tempo';
import { BestRow } from './BestRow';
import { LoadBpmButton } from './LoadBpmButton';
import { TabView } from './TabView';

export function ExerciseCard({ exercise: e }: { exercise: Exercise }) {
  const perBeat = SUBDIVISIONS.find((s) => s.value === e.notesPerBeat)?.label.toLowerCase();
  return (
    <article className="paper sheet exercise" id={`ex-${e.id}`}>
      <span className="clip" aria-hidden="true" />
      <header className="sheet-head">
        <h2 className="sheet-title">{e.name}</h2>
        <div className="stamps">
          <span className="stamp">{CATEGORY_LABELS[e.category]}</span>
          <span className="stamp">{e.level}</span>
          {e.tab && (
            <span className="stamp">
              {e.startBpm}→{e.goalBpm} BPM · {perBeat}
            </span>
          )}
        </div>
      </header>
      {e.steps && (
        <ol className="steps">
          {e.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      )}
      {e.tab && <TabView notes={e.tab} groupSize={e.groupSize} label={e.name} />}
      <ul className="tips">
        {e.tips.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      {e.tab && <BestRow exercise={e} />}
      {e.tab && <LoadBpmButton exercise={e} />}
    </article>
  );
}
