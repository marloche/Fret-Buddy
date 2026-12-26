// The practice path: four stages from "knows some riffs" to "plays a set people enjoy".
// Each stage has a 30-minute plan, goals that decide when to move on, and notes to read.
import type { ChordRef } from '../logic/changes';
import type { RoutineItem } from '../logic/practice';

export type StageColor = 'amber' | 'teal' | 'red' | 'blue';

export interface PlanItem {
  id: string;
  kind: RoutineItem['kind'];
  /** What to do. Left out when `song` names the item instead. */
  label?: string;
  /** Slot in the set (0-4) whose song is the item's name. */
  song?: number;
  detail: string;
  minutes: number;
  /** Chord pair to open in the Changes drill. */
  pair?: [ChordRef, ChordRef];
}

/**
 * changes = a score from the Changes drill, filled in by itself.
 * yes = the player says so. known = that many songs ticked in the set.
 */
export type GoalDef =
  | { type: 'changes'; id: string; name: string; pair: [ChordRef, ChordRef]; target: number }
  | { type: 'yes'; id: string; label: string; title: string; no: string; yes: string }
  | { type: 'known'; id: string; target: number };

export interface PathStage {
  id: number;
  name: string;
  color: StageColor;
  /** One line shown next to the pedal while it's still ahead. */
  teaser: string;
  plan: PlanItem[];
  goals: GoalDef[];
  /** Chord boxes in the notes. `easy` = the version where ring finger and pinky never move. */
  shapes: { chord: ChordRef; easy?: boolean }[];
  /** Paragraphs in the notes, above the goals. **bold** works. */
  notes: string[];
  steps?: string[];
  tab?: { title: string; systems: string[] };
  /** Song slot the notes offer to swap, with a line under it. */
  song?: { slot: number; hint: string };
  /** Numbered steps under the song, e.g. how to start singing over it. */
  songSteps?: { title: string; steps: string[] };
}

const c = (root: number, quality = 'maj'): ChordRef => ({ root, quality });
const G = c(7);
const CADD9 = c(0, 'add9');
const EM7 = c(4, 'm7');
const C = c(0);
const AM = c(9, 'min');
const FMAJ7 = c(5, 'maj7');

const warmUp: PlanItem = { id: 'warm', kind: 'exercise', label: 'Tune and warm up', detail: 'One spider pass', minutes: 2 };
const playOne: PlanItem = { id: 'known', kind: 'free', label: 'Play one you know', detail: 'No stopping, whatever happens', minutes: 3 };

export const PATH_STAGES: PathStage[] = [
  {
    id: 1,
    name: 'Never stop',
    color: 'amber',
    teaser: 'One song, no stops',
    plan: [
      warmUp,
      { id: 'changes', kind: 'chords', label: 'Chord changes', detail: 'G to Cadd9, G to Em7', minutes: 5, pair: [G, CADD9] },
      { id: 'song', kind: 'free', song: 0, detail: 'Start to finish, then fix the worst bar', minutes: 15 },
      { id: 'riff', kind: 'free', label: 'Riff or melody', detail: 'One you like, slow and clean', minutes: 5 },
      playOne,
    ],
    goals: [
      { type: 'changes', id: 'g-cadd9', name: 'G to Cadd9', pair: [G, CADD9], target: 60 },
      { type: 'yes', id: 'song', label: 'One whole song, no stops', title: 'One whole song', no: 'No stops allowed', yes: 'Played it through' },
    ],
    shapes: [
      { chord: G, easy: true },
      { chord: EM7, easy: true },
      { chord: CADD9, easy: true },
      { chord: c(2, 'sus4'), easy: true },
    ],
    notes: [
      'Your ring finger and pinky **stay put** (red). Only the other two move.',
      'Chord late? Strum the open strings and land the next beat.',
    ],
    song: { slot: 0, hint: 'Pick one that fits these shapes' },
    songSteps: {
      title: 'Add your voice',
      steps: [
        'Play the chords without looking.',
        'Hum the tune over them.',
        'Sing the words, one strum per chord.',
        'Sing with the full strum. This is the one that counts.',
      ],
    },
  },
  {
    id: 2,
    name: 'Sound good',
    color: 'teal',
    teaser: 'Three songs from memory',
    plan: [
      warmUp,
      { id: 'changes', kind: 'chords', label: 'Chord changes', detail: 'C to G, Am to Fmaj7', minutes: 5, pair: [C, G] },
      { id: 'song', kind: 'free', song: 1, detail: 'Quiet verse, loud chorus', minutes: 15 },
      { id: 'riff', kind: 'free', song: 2, detail: 'Four times round, then end it', minutes: 5 },
      playOne,
    ],
    goals: [
      { type: 'changes', id: 'c-g', name: 'C to G', pair: [C, G], target: 40 },
      { type: 'changes', id: 'am-fmaj7', name: 'Am to Fmaj7', pair: [AM, FMAJ7], target: 40 },
      { type: 'known', id: 'three-songs', target: 3 },
    ],
    shapes: [{ chord: C }, { chord: G }, { chord: AM }, { chord: FMAJ7 }],
    notes: [
      'Now the regular shapes, where every finger moves.',
      '**Verses at half volume, choruses full.** Nothing else makes you sound better this fast.',
      'For picking: thumb plays the bass string, then index, middle and ring climb up, then back down.',
    ],
  },
  {
    id: 3,
    name: 'Carry the tune',
    color: 'red',
    teaser: 'Melodies people can name',
    plan: [
      warmUp,
      { id: 'changes', kind: 'chords', label: 'Chord changes', detail: 'Your slowest pair', minutes: 5 },
      { id: 'song', kind: 'free', song: 4, detail: 'Tune first, then add bass notes', minutes: 15 },
      { id: 'ear', kind: 'free', label: 'Find a tune by ear', detail: 'Top two strings only', minutes: 5 },
      playOne,
    ],
    goals: [
      { type: 'yes', id: 'named', label: 'Someone named the tune', title: 'Someone named the tune', no: 'Pick one they know, give no hints', yes: 'They got it' },
    ],
    shapes: [],
    notes: [],
    steps: ['Find the tune by ear on the top two strings.', 'Add one bass note on beat 1.', 'Fill the gaps with the middle strings.'],
    // Beethoven's tune is public domain; this two-voice version was written for the app.
    tab: {
      title: 'Ode to Joy',
      systems: [
        [
          '  C                G',
          'e|0---0---1---3---|3---1---0-------|',
          'B|----------------|------------3---|',
          'G|----------------|----------------|',
          'D|----------------|----------------|',
          'A|3---------------|----------------|',
          'E|----------------|3---------------|',
        ].join('\n'),
        [
          '  C                G',
          'e|------------0---|0---------------|',
          'B|1---1---3-------|------3-3-------|',
          'G|----------------|----------------|',
          'D|----------------|----------------|',
          'A|3---------------|----------------|',
          'E|----------------|3---------------|',
        ].join('\n'),
      ],
    },
    song: { slot: 4, hint: 'Melody and chords together' },
  },
  {
    id: 4,
    name: 'The set',
    color: 'blue',
    teaser: 'Five songs in a row',
    plan: [
      { id: 'set', kind: 'free', label: 'The whole set, cold', detail: 'No warmup, no restarts', minutes: 15 },
      { id: 'worst', kind: 'free', label: 'Worst ten seconds', detail: 'Loop it slowly', minutes: 5 },
      { id: 'ends', kind: 'free', label: 'Starts and endings', detail: 'First and last ten seconds of each', minutes: 5 },
      { id: 'fun', kind: 'free', label: 'Play one for fun', detail: 'Anything you like', minutes: 5 },
    ],
    goals: [
      { type: 'yes', id: 'room', label: '15 minutes for one person', title: '15 minutes for one person', no: 'No restarts', yes: 'Played it for someone' },
    ],
    shapes: [],
    notes: [
      'Play all five in order, once a day, **with no warmup**. That’s how it happens in real life.',
      'Hit a wrong note? Keep going. Nobody counts them but you.',
      'Practice starts and endings more than the middle.',
    ],
  },
];

export interface SetSlot {
  /** Label over the field when swapping. */
  kind: string;
  /** The small line under the song's name. */
  hint: string;
  /** Used until the player picks their own. Slot 1 starts empty on purpose: picking it is the first step. */
  song: string;
  ideas: string[];
}

export const SET_SLOTS: SetSlot[] = [
  { kind: 'Strummed', hint: 'Strummed, stage 1', song: '', ideas: ['Let The Light In', 'Wonderwall', 'Good Riddance'] },
  { kind: 'Strummed', hint: 'Strummed, stage 2', song: 'Creep', ideas: ['Creep', 'When the Sun Hits', 'Stand By Me'] },
  { kind: 'Riff', hint: 'The riff, stage 2', song: 'Falling Away from Me', ideas: ['Falling Away from Me', 'Freak on a Leash', 'Seven Nation Army'] },
  { kind: 'Picked', hint: 'Picked, stage 2', song: 'Dagger', ideas: ['Dagger', 'Street Spirit', 'Nothing Else Matters'] },
  { kind: 'Melody', hint: 'Melody and chords, stage 3', song: 'Fly Love', ideas: ['Fly Love', 'Can’t Help Falling in Love', 'Happy Birthday'] },
];
