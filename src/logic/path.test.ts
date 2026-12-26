import { describe, expect, it } from 'vitest';
import { CHORD_QUALITIES } from '../data/chordQualities';
import { PATH_STAGES, SET_SLOTS } from '../data/pathStages';
import { pcAt, STANDARD } from '../theory/fretboard';
import { easyVoicing, voicingsFor } from '../theory/voicings';
import type { Bests } from './bests';
import { pairKey, parsePairSlug } from './changes';
import {
  ALL_DONE,
  DEFAULT_PATH,
  goalsFor,
  goToStage,
  isReady,
  planFor,
  recordToday,
  setYes,
  stageOf,
  swapSong,
  todayAt,
  toggleKnown,
  upgradeSongs,
  type PathState,
} from './path';
import { totalMinutes } from './practice';

const G = { root: 7, quality: 'maj' };
const CADD9 = { root: 0, quality: 'add9' };
const C = { root: 0, quality: 'maj' };
const AM = { root: 9, quality: 'min' };
const FMAJ7 = { root: 5, quality: 'maj7' };
const best = (value: number) => ({ value, date: '2026-12-26' });
const D = '2026-12-26';

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
/** Reads a printed tab back into notes, left to right. String 0 = low E, like the fretboard code. */
const tabNotes = (system: string) =>
  system
    .split('\n')
    .slice(1)
    .flatMap((line, i) => [...line.slice(2).matchAll(/\d+/g)].map((m) => ({ string: 5 - i, fret: Number(m[0]), col: m.index })))
    .sort((a, b) => a.col - b.col);

describe('path content', () => {
  it('every stage is a 30-minute plan with at least one goal', () => {
    PATH_STAGES.forEach((st, i) => {
      expect(st.id).toBe(i + 1);
      expect(totalMinutes(planFor({ ...DEFAULT_PATH, stage: st.id })), st.name).toBe(30);
      expect(st.goals.length).toBeGreaterThan(0);
    });
  });

  it('only points at chords and song slots that exist', () => {
    const ids = CHORD_QUALITIES.map((q) => q.id);
    for (const st of PATH_STAGES) {
      for (const p of st.plan) if (p.song !== undefined) expect(SET_SLOTS[p.song]).toBeDefined();
      for (const g of st.goals) if (g.type === 'changes') for (const c of g.pair) expect(ids).toContain(c.quality);
      for (const s of st.shapes) {
        const v = s.easy ? easyVoicing(s.chord.root, s.chord.quality) : voicingsFor(s.chord.root, s.chord.quality)[0];
        expect(v, `${st.name} ${s.chord.root}${s.chord.quality}`).toBeDefined();
      }
    }
  });

  it('stage 1 shapes really keep ring finger and pinky on fret 3 of the top two strings', () => {
    for (const s of PATH_STAGES[0].shapes) {
      const v = easyVoicing(s.chord.root, s.chord.quality)!;
      expect(v.frets.slice(4)).toEqual([3, 3]);
      expect(v.fingers.slice(4)).toEqual([3, 4]);
    }
  });

  it('the Ode to Joy tab lines up and plays the tune over C and G', () => {
    const systems = PATH_STAGES[2].tab!.systems;
    for (const sys of systems) expect(new Set(sys.split('\n').slice(1).map((l) => l.length)).size).toBe(1);
    const notes = systems.flatMap(tabNotes).map((n) => ({ ...n, name: NAMES[pcAt(STANDARD, n.string, n.fret)] }));
    expect(notes.filter((n) => n.string >= 4).map((n) => n.name).join(' ')).toBe('E E F G G F E D C C D E E D D');
    expect(notes.filter((n) => n.string < 4).map((n) => n.name).join(' ')).toBe('C G C G');
  });
});

describe('path goals', () => {
  it('reads chord scores from the Changes drill, in either order', () => {
    const bests: Bests = { [pairKey(CADD9, G)]: best(38) };
    const [changes, song] = goalsFor(stageOf(1), DEFAULT_PATH, bests);
    expect(changes).toMatchObject({ value: 38, target: 60, met: false });
    expect(song).toMatchObject({ value: 0, target: 1, met: false });
  });

  it('is ready only when every goal is met, and scores over the target count as the target', () => {
    const bests: Bests = { [pairKey(G, CADD9)]: best(71) };
    expect(isReady(DEFAULT_PATH, bests)).toBe(false);
    const s = setYes(DEFAULT_PATH, 'song', true);
    expect(goalsFor(stageOf(1), s, bests)[0].value).toBe(60);
    expect(isReady(s, bests)).toBe(true);
    expect(isReady(setYes(s, 'song', false), bests)).toBe(false);
  });

  it('stage 2 needs both pairs and three known songs', () => {
    let s: PathState = goToStage(swapSong(DEFAULT_PATH, 0, 'Wonderwall'), 2);
    const bests: Bests = { [pairKey(C, G)]: best(40), [pairKey(AM, FMAJ7)]: best(41) };
    s = toggleKnown(toggleKnown(s, 0), 1);
    expect(isReady(s, bests)).toBe(false);
    s = toggleKnown(s, 2);
    expect(isReady(s, bests)).toBe(true);
    expect(isReady(s, {})).toBe(false);
  });

  it('is never "ready" again after the last stage, and keeps the last plan', () => {
    const s = setYes(goToStage(DEFAULT_PATH, ALL_DONE), 'room', true);
    expect(isReady(s, {})).toBe(false);
    expect(planFor(s)).toEqual(planFor(goToStage(s, 4)));
    expect(goToStage(s, 99).stage).toBe(ALL_DONE);
    expect(goToStage(s, 0).stage).toBe(1);
  });
});

describe('path plan and today', () => {
  it('names song items after the set, with a stand-in until one is picked', () => {
    expect(planFor(DEFAULT_PATH)[2].label).toBe('Your first song');
    expect(planFor(swapSong(DEFAULT_PATH, 0, ' Zombie '))[2].label).toBe('Zombie');
  });

  it('links chord changes to the drill with the right pair', () => {
    const href = planFor(DEFAULT_PATH)[1].href!;
    expect(parsePairSlug(href.split('/').pop())).toEqual([G, CADD9]);
  });

  it('picks up where today stopped, adds up the time, and starts fresh tomorrow', () => {
    let s = recordToday(DEFAULT_PATH, D, 2, 7 * 60_000);
    expect(todayAt(s, D, 5)).toBe(2);
    s = recordToday(s, D, 5, 23 * 60_000);
    expect(s.today).toEqual({ date: D, at: 5, ms: 30 * 60_000 });
    expect(todayAt(s, '2026-12-27', 5)).toBe(0);
    expect(recordToday(s, '2026-12-27', 1, 1000).today!.ms).toBe(1000);
  });

  it('starts the plan over when the stage changes', () => {
    expect(goToStage(recordToday(DEFAULT_PATH, D, 3, 1), 2).today).toBeNull();
  });
});

describe('the set', () => {
  it('swapping a song clears its tick; blank or same names change nothing', () => {
    const s = toggleKnown(DEFAULT_PATH, 1);
    expect(s.known[1]).toBe(true);
    expect(swapSong(s, 1, '   ')).toBe(s);
    expect(swapSong(s, 1, s.songs[1])).toBe(s);
    const t = swapSong(s, 1, 'Riptide');
    expect(t.songs[1]).toBe('Riptide');
    expect(t.known[1]).toBe(false);
  });

  it('replaces old starter songs once, but never one you picked or know', () => {
    const old = {
      stage: 2,
      yes: { song: true },
      songs: ['Wonderwall', 'Stand By Me', 'Seven Nation Army', 'Zombie', 'Can’t Help Falling in Love'],
      known: [true, false, true, false, false],
      today: null,
    };
    const s = upgradeSongs(old);
    expect(s.songs).toEqual(['Wonderwall', SET_SLOTS[1].song, 'Seven Nation Army', 'Zombie', SET_SLOTS[4].song]);
    expect(s).toMatchObject({ stage: 2, yes: old.yes, known: old.known });
    const back = swapSong(s, 1, 'Stand By Me');
    expect(upgradeSongs(back)).toEqual(back);
  });

  it('every starter song is also one of its slot’s ideas', () => {
    for (const x of SET_SLOTS) if (x.song) expect(x.ideas).toContain(x.song);
  });

  it('an empty slot cannot be ticked', () => {
    expect(toggleKnown(DEFAULT_PATH, 0)).toBe(DEFAULT_PATH);
  });
});
