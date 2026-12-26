// The five songs you're working toward, as a taped setlist.
import { useState } from 'react';
import { SET_SLOTS } from '../../data/pathStages';
import { swapSong, toggleKnown } from '../../logic/path';
import { usePath } from './pathStore';

export function MySet() {
  const [path, setPath] = usePath();
  // With no first song yet, picking it is why you're here.
  const [editing, setEditing] = useState<number | null>(path.songs[0] ? null : 0);
  const [draft, setDraft] = useState('');
  const edit = (i: number) => {
    setEditing(i);
    setDraft(path.songs[i]);
  };
  const save = (i: number) => {
    if (!draft.trim()) return;
    setPath((s) => swapSong(s, i, draft));
    setEditing(null);
  };
  return (
    <div className="page">
      <section className="paper setlist my-set">
        <span className="tape" aria-hidden="true" />
        <a className="back" href="#/practice">
          ◂ Path
        </a>
        <h1 className="stage-title">My set</h1>
        <p>Tick a song when you can play it from memory.</p>
        {SET_SLOTS.map((slot, i) =>
          editing === i ? (
            <form
              key={i}
              className="set-edit"
              onSubmit={(e) => {
                e.preventDefault();
                save(i);
              }}
            >
              <label htmlFor="set-song">{slot.kind} song</label>
              <input id="set-song" value={draft} maxLength={60} placeholder="Song name" autoComplete="off" onChange={(e) => setDraft(e.target.value)} />
              <div className="set-ideas" role="group" aria-label="Ideas">
                {slot.ideas
                  .filter((x) => x !== path.songs[i])
                  .map((x) => (
                    <button key={x} type="button" onClick={() => setDraft(x)}>
                      {x}
                    </button>
                  ))}
              </div>
              <div className="set-buttons">
                <button type="submit" className="ink-btn" disabled={!draft.trim()}>
                  Save
                </button>
                <button type="button" className="ink-btn outline" onClick={() => setEditing(null)}>
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div key={i} className="set-row">
              <button
                type="button"
                className="set-check"
                role="checkbox"
                aria-checked={path.known[i]}
                aria-label={`${path.songs[i] || 'Empty slot'}: I know it from memory`}
                disabled={!path.songs[i]}
                onClick={() => setPath((s) => toggleKnown(s, i))}
              >
                <i aria-hidden="true">{path.known[i] ? '✓' : ''}</i>
              </button>
              <div>
                <b>{path.songs[i] || 'No song yet'}</b>
                <small>{slot.hint}</small>
              </div>
              <button type="button" className="link" aria-label={`${path.songs[i] ? 'Swap' : 'Pick'} song ${i + 1}`} onClick={() => edit(i)}>
                {path.songs[i] ? 'Swap' : 'Pick'}
              </button>
            </div>
          ),
        )}
        <p className="small muted set-foot">Learn Happy Birthday too. You’ll get asked.</p>
      </section>
    </div>
  );
}
