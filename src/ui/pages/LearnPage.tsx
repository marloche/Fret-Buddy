// The Learn tab, printed as the pedalboard's owner's manual: a contents page, then one chapter per lesson.
import { Fragment, type ReactNode } from 'react';
import { LESSONS, lessonById, type Block } from '../../data/lessons';
import { useStored } from '../../store';
import { buildChord, buildScale, qualityById, scaleTypeById } from '../../theory/build';
import { parseNote, pcOf } from '../../theory/notes';
import { voicingsFor } from '../../theory/voicings';
import { ChordDiagram } from '../ChordDiagram';
import { Fretboard } from '../Fretboard';
import { TabView } from '../TabView';

/** Contents, or one chapter when the URL is #/learn/<id>. */
export function LearnPage({ sub }: { sub?: string }) {
  const [read, setRead] = useStored<string[]>('learn.read', []);
  const lesson = sub ? lessonById(sub) : undefined;

  if (!lesson) {
    return (
      <div className="page">
        <article className="paper sheet manual-page">
          <span className="clip" aria-hidden="true" />
          <p className="eyebrow">FB-1 · Owner's manual</p>
          <h2 className="manual-title">How to play this thing.</h2>
          <p>
            Short chapters, in order. Each one is a few minutes and ends with something to try on the guitar.{' '}
            <span className="muted">
              {read.length} of {LESSONS.length} read.
            </span>
          </p>
          <ol className="toc">
            {LESSONS.map((l, i) => {
              const done = read.includes(l.id);
              return (
                <li key={l.id}>
                  <a href={`#/learn/${l.id}`}>
                    <span className="toc-num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="toc-text">
                      <strong>{l.title}</strong>
                      <span className="toc-summary">{l.summary}</span>
                    </span>
                    <span className="toc-mark" aria-label={done ? 'Read' : undefined}>
                      {done ? '✓' : ''}
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </article>
      </div>
    );
  }

  const idx = LESSONS.indexOf(lesson);
  const next = LESSONS[idx + 1];
  const done = read.includes(lesson.id);
  const toggleRead = () => setRead((r) => (r.includes(lesson.id) ? r.filter((x) => x !== lesson.id) : [...r, lesson.id]));
  return (
    <div className="page">
      <article className="paper sheet lesson">
        <span className="clip" aria-hidden="true" />
        <a className="back" href="#/learn">
          ◂ Contents
        </a>
        <p className="eyebrow">Chapter {idx + 1}</p>
        <h2 className="manual-title">{lesson.title}</h2>
        {lesson.blocks.map((b, i) => (
          <BlockView key={i} block={b} />
        ))}
        <div className="lesson-end">
          <button type="button" className={`stamp-btn${done ? ' on' : ''}`} aria-pressed={done} onClick={toggleRead}>
            {done ? 'Read ✓' : 'Mark read'}
          </button>
          {next && (
            <a className="next-lesson" href={`#/learn/${next.id}`}>
              Next: {next.title} →
            </a>
          )}
        </div>
      </article>
    </div>
  );
}

/** Very small inline formatter: **bold** only. */
function rich(text: string): ReactNode {
  return text.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>,
  );
}

function BlockView({ block: b }: { block: Block }) {
  switch (b.type) {
    case 'h':
      return <h3 className="lesson-h">{b.text}</h3>;
    case 'p':
      return <p>{rich(b.text)}</p>;
    case 'tip':
      return <p className="sticky-note">{rich(b.text)}</p>;
    case 'list': {
      const items = b.items.map((t) => <li key={t}>{rich(t)}</li>);
      return b.ordered ? <ol>{items}</ol> : <ul>{items}</ul>;
    }
    case 'tab':
      return (
        <figure className="lesson-fig">
          <TabView notes={b.notes} groupSize={b.groupSize} label={b.caption ?? 'example'} />
          {b.caption && <figcaption>{b.caption}</figcaption>}
        </figure>
      );
    case 'chord': {
      const pc = pcOf(parseNote(b.root));
      const chord = buildChord(pc, qualityById(b.quality));
      const voicing = voicingsFor(pc, b.quality)[b.voicing ?? 0];
      return (
        <figure className="lesson-fig chord-fig">
          <ChordDiagram voicing={voicing} chord={chord} />
          {b.caption && <figcaption>{b.caption}</figcaption>}
        </figure>
      );
    }
    case 'scale': {
      const built = buildScale(pcOf(parseNote(b.root)), scaleTypeById(b.scale));
      return (
        <figure className="lesson-fig">
          <Fretboard built={built} labels={b.labels ?? 'names'} maxFret={b.maxFret ?? 12} />
          {b.caption && <figcaption>{b.caption}</figcaption>}
        </figure>
      );
    }
    case 'table':
      return (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                {b.head.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r) => (
                <tr key={r.join()}>
                  {r.map((c, i) => (
                    <td key={i}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}
