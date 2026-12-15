// The Scales tab: a "box finder" pedal (key dial, scale lamps, a sticker with the formula) above the neck.
import { SCALE_TYPES } from '../../data/scaleTypes';
import { useStored } from '../../store';
import { buildScale, scaleTypeById } from '../../theory/build';
import { degreeText } from '../../theory/notes';
import { Fretboard } from '../Fretboard';
import { Lamps, Pedal, PedalName, Sticker } from '../parts/Pedal';
import { RootDial } from '../parts/RootDial';
import { Toggle } from '../parts/Toggle';
import { ToneChips } from './ChordsPage';

/** Lamp labels: the full names don't fit next to an LED. Screen readers get the full name. */
const SHORT: Record<string, string> = {
  major: 'Major',
  minor: 'Minor',
  'major-pent': 'Maj pent',
  'minor-pent': 'Min pent',
  blues: 'Blues',
  'harmonic-minor': 'Harm min',
  'melodic-minor': 'Mel min',
  dorian: 'Dorian',
  phrygian: 'Phrygian',
  lydian: 'Lydian',
  mixolydian: 'Mixo',
  locrian: 'Locrian',
};

const LABELS = [
  { value: 'names' as const, label: 'Names' },
  { value: 'degrees' as const, label: 'Steps' },
];

export function ScalesPage() {
  const [root, setRoot] = useStored('scale.root', 9); // A
  const [typeId, setTypeId] = useStored('scale.type', 'minor-pent');
  const [labels, setLabels] = useStored<'names' | 'degrees'>('scale.labels', 'names');
  const type = scaleTypeById(typeId);
  const built = buildScale(root, type);
  const title = `${built.rootName} ${type.name.toLowerCase().replace(/\(.*\)/, '').trim()}`;

  return (
    <div className="page">
      <Pedal color="red" label="Scale finder pedal" jacks>
        <PedalName name="Scales" model="Box finder · FB-3" />
        <RootDial label="Key" value={root} onChange={setRoot} />
        <Lamps
          label="Scale"
          columns={3}
          value={type.id}
          options={SCALE_TYPES.map((t) => ({ value: t.id, label: SHORT[t.id] ?? t.name, title: t.name }))}
          onChange={setTypeId}
        />
        <Sticker>
          <div className="sticker-head">
            <span className="sticker-symbol scale">{title}</span>
            <span className="sticker-name formula">{type.degrees.map(degreeText).join(' ')}</span>
          </div>
          <p className="sticker-blurb">{type.blurb}</p>
          <ToneChips tones={built.tones} />
        </Sticker>
        <div className="toggle-row one">
          <Toggle label="Neck shows" options={LABELS} value={labels} onChange={setLabels} />
        </div>
      </Pedal>

      <section className="neck" aria-label="The neck">
        <h2 className="marker-title">the neck · frets 0–15</h2>
        <Fretboard built={built} labels={labels} />
        <p className="board-note">
          Red dots are the root ({built.rootName}). High e string on top, like tab. Slide sideways on a phone to see the whole neck.
        </p>
      </section>
    </div>
  );
}
