// The Chords tab: a chord-finder pedal (root dial, type lamps, a sticker with the chord box),
// its paper manual, and a sheet with every shape side by side.
import { useEffect, useState } from 'react';
import { CHORD_QUALITIES } from '../../data/chordQualities';
import { useStored } from '../../store';
import { buildChord, qualityById } from '../../theory/build';
import { pcAt, STANDARD } from '../../theory/fretboard';
import { degreeText } from '../../theory/notes';
import { voicingsFor, type Voicing } from '../../theory/voicings';
import { ChordDiagram } from '../ChordDiagram';
import { Footswitch } from '../parts/Footswitch';
import { Lamps, Pedal, PedalName, Sticker } from '../parts/Pedal';
import { RootDial } from '../parts/RootDial';

export function ChordsPage() {
  const [root, setRoot] = useStored('chord.root', 0); // C
  const [qualityId, setQualityId] = useStored('chord.quality', 'maj');
  const [helpOpen, setHelpOpen] = useStored('chord.helpOpen', true);
  const [shape, setShape] = useState(0);
  const quality = qualityById(qualityId);
  const chord = buildChord(root, quality);
  const voicings = voicingsFor(root, quality.id);
  const v = voicings[shape % Math.max(1, voicings.length)];

  // A new chord starts on its first (easiest) shape.
  useEffect(() => setShape(0), [root, qualityId]);

  return (
    <div className="page">
      <Pedal color="teal" label="Chord finder pedal" jacks>
        <PedalName name="Chords" model="Chord finder · FB-2" />
        <RootDial label="Root" value={root} onChange={setRoot} />
        <Lamps
          label="Chord type"
          columns={5}
          value={quality.id}
          options={CHORD_QUALITIES.map((q) => ({ value: q.id, label: q.symbol || 'maj', title: q.name }))}
          onChange={setQualityId}
        />

        <Sticker>
          <div className="sticker-head">
            <span className="sticker-symbol">{chord.symbol}</span>
            <span className="sticker-name">{quality.name}</span>
          </div>
          <p className="sticker-blurb">{quality.blurb}</p>
          <ToneChips tones={chord.tones} />
          {v && (
            <figure className="voicing-big">
              <ChordDiagram voicing={v} chord={chord} />
              <figcaption>{v.label}</figcaption>
            </figure>
          )}
        </Sticker>

        {voicings.length > 1 && (
          <div className="stomp-row shape-row">
            <div className="shape-count" aria-live="polite">
              <span className="silk">
                Shape {(shape % voicings.length) + 1} of {voicings.length}
              </span>
              <span className="pips" aria-hidden="true">
                {voicings.map((x, i) => (
                  <i key={x.id} className={i === shape % voicings.length ? 'on' : ''} />
                ))}
              </span>
            </div>
            <Footswitch size="md" onClick={() => setShape((i) => (i + 1) % voicings.length)} label="Next shape" caption="Next shape" on />
          </div>
        )}
      </Pedal>

      <details className="paper sheet manual" open={helpOpen} onToggle={(e) => setHelpOpen((e.currentTarget as HTMLDetailsElement).open)}>
        <summary>
          <span className="manual-tab">Manual</span> What am I looking at?
        </summary>
        {voicings[0] && <Explainer chord={chord} first={voicings[0]} count={voicings.length} typeName={quality.name.toLowerCase()} />}
      </details>

      {voicings.length > 1 && (
        <section className="paper sheet">
          <h2 className="sheet-title">Every {chord.symbol} shape</h2>
          <div className="voicings">
            {voicings.map((x, i) => (
              <button
                key={x.id}
                type="button"
                className={`voicing${i === shape % voicings.length ? ' on' : ''}`}
                aria-pressed={i === shape % voicings.length}
                onClick={() => setShape(i)}
              >
                <ChordDiagram voicing={x} chord={chord} />
                <span className="voicing-label">{x.label}</span>
              </button>
            ))}
          </div>
          <p className="small muted">
            Numbers are fingers (1 index … 4 pinky). × = don't play, ○ = open string. Red = root. Notes under each string show what
            sounds.
          </p>
        </section>
      )}
    </div>
  );
}

/** The chord's notes as little stamped chips: name on top, scale step under it. Root first, in red. */
export function ToneChips({ tones }: { tones: { degree: string; name: string }[] }) {
  return (
    <div className="tone-row" aria-label="Notes">
      {tones.map((t, i) => (
        <div key={t.degree} className={`tone${i === 0 ? ' root' : ''}`}>
          <span className="tone-name">{t.name}</span>
          <span className="tone-degree">{degreeText(t.degree)}</span>
        </div>
      ))}
    </div>
  );
}

/** Explains the note chips vs the notes in the chord box, using the chord on screen. */
function Explainer({ chord, first, count, typeName }: { chord: ReturnType<typeof buildChord>; first: Voicing; count: number; typeName: string }) {
  const sounding = first.frets
    .map((f, s) => (f === null ? null : chord.byPc.get(pcAt(STANDARD, s, f))?.name))
    .filter((n): n is string => !!n);
  const toneNames = chord.tones.map((t) => t.name);
  const missing = chord.tones.filter((t) => !sounding.includes(t.name));
  const repeats = sounding.length > new Set(sounding).size;

  return (
    <div className="explain-body">
      <p>
        <strong>The note chips are the recipe.</strong> {chord.symbol} is built from {toneNames.length} notes: {toneNames.join(', ')}.
        The small numbers say which step of the scale each one is (1 = root, 3 = third…). Those steps are what make it{' '}
        {typeName.match(/^[aeiou]/i) ? 'an' : 'a'} {typeName} chord.
      </p>
      <p>
        <strong>The chord box is one way to play it.</strong> A guitar has six strings but this chord only has {toneNames.length} notes
        {repeats ? ', so some notes appear twice, one an octave higher' : ''}. The first shape plays{' '}
        <span className="mono">{sounding.join(' ')}</span> from the lowest string up
        {repeats ? ". Doubling notes just makes the chord fuller; it's still the same chord" : ''}.
        {missing.length > 0 &&
          ` It leaves out ${missing.map((t) => `${t.name} (the ${degreeText(t.degree)})`).join(' and ')}: the 5th adds little color, so shapes often skip it to stay playable.`}
      </p>
      {count > 1 && (
        <p>
          <strong>Why {count} shapes?</strong> The same notes exist all over the neck. Each shape is the same chord in a different spot:
          open position near the nut, or a barre shape further up. Stomp <em>Next shape</em> to flip through them, and pick whichever
          is closest to the chords around it.
        </p>
      )}
      <a className="next-lesson" href="#/learn/building-chords">
        More: How chords are built →
      </a>
    </div>
  );
}
