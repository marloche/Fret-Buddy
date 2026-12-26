import { CATEGORY_LABELS, EXERCISES, type ExerciseCategory } from '../../data/exercises';
import { parsePairSlug } from '../../logic/changes';
import { useStored } from '../../store';
import { ChordChanges } from '../ChordChanges';
import { ExerciseCard } from '../ExerciseCard';

/** 'changes' is the chord changes drill, which isn't a tab exercise. */
type Filter = ExerciseCategory | 'all' | 'changes';

/** `sub` is a chord pair from the Path (#/exercises/7.maj-0.add9): show only the Changes drill, set to it. */
export function ExercisesPage({ sub }: { sub?: string }) {
  const [saved, setFilter] = useStored<Filter>('exercises.filter', 'all');
  const pair = parsePairSlug(sub);
  const filter: Filter = pair ? 'changes' : saved;
  const choose = (c: Filter) => {
    setFilter(c);
    if (pair) location.hash = '#/exercises';
  };
  const cats = Object.keys(CATEGORY_LABELS) as ExerciseCategory[];
  const shown = EXERCISES.filter((e) => filter === 'all' || e.category === filter);
  const label = (c: Filter) => (c === 'all' ? 'All' : c === 'changes' ? 'Chord changes' : CATEGORY_LABELS[c]);
  return (
    <div className="page">
      <div className="tape-chips" role="group" aria-label="Drill type">
        {(['all', 'changes', ...cats] as Filter[]).map((c) => (
          <button key={c} type="button" className={filter === c ? 'on' : ''} aria-pressed={filter === c} onClick={() => choose(c)}>
            {label(c)}
          </button>
        ))}
      </div>
      {pair ? (
        <a className="board-back" href="#/practice">
          ◂ Back to Path
        </a>
      ) : (
        <p className="board-note">
          Start at the suggested tempo. Go up 5 only after three clean, relaxed run-throughs: speed comes from accuracy. When a run is
          clean, tap "Clean at…" to save your best.
        </p>
      )}
      {(filter === 'all' || filter === 'changes') && <ChordChanges key={sub ?? ''} pair={pair ?? undefined} />}
      {shown.map((e) => (
        <ExerciseCard key={e.id} exercise={e} />
      ))}
    </div>
  );
}
