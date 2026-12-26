// The practice path: which stage you're on, whether its goals are met, and today's plan.
// Pure functions; scores come from the Changes drill's bests.
import { PATH_STAGES, SET_SLOTS, type GoalDef, type PathStage } from '../data/pathStages';
import type { Bests } from './bests';
import { pairKey, pairSlug } from './changes';
import type { RoutineItem } from './practice';

export interface PathState {
  /** 1-4, or 5 once the last goal is met. */
  stage: number;
  /** Goals the player ticks themself, by goal id. */
  yes: Record<string, boolean>;
  /** Five songs, one per slot. '' = not picked yet. */
  songs: string[];
  /** Which of those can be played from memory. */
  known: boolean[];
  /** How far today's plan got. Ignored once the date changes. */
  today: { date: string; at: number; ms: number } | null;
  /** Which edition of the starter songs this was saved with. Missing in the first one. */
  edition?: number;
}

export const LAST_STAGE = PATH_STAGES.length;
export const ALL_DONE = LAST_STAGE + 1;

export const DEFAULT_PATH: PathState = {
  stage: 1,
  yes: {},
  songs: SET_SLOTS.map((s) => s.song),
  known: SET_SLOTS.map(() => false),
  today: null,
  edition: 2,
};

/** Starter songs of the first edition. Slot 1 was empty, as it is now. */
const FIRST_SONGS = ['', 'Stand By Me', 'Seven Nation Army', 'House of the Rising Sun', 'Can’t Help Falling in Love'];

/** Swaps leftover first-edition starter songs for the current ones, once. Songs you picked or ticked stay. */
export function upgradeSongs(saved: Partial<PathState>): PathState {
  const s = { ...DEFAULT_PATH, ...saved };
  if (saved.edition) return s;
  return { ...s, edition: 2, songs: s.songs.map((x, i) => (x === FIRST_SONGS[i] && !s.known[i] ? SET_SLOTS[i].song : x)) };
}

/** The stage to practice. After the last goal you keep practicing the last stage. */
export function stageOf(id: number): PathStage {
  return PATH_STAGES[Math.min(Math.max(1, id), LAST_STAGE) - 1];
}

export interface Goal {
  def: GoalDef;
  /** Changes or songs so far, capped at the target. 0 or 1 for yes/no goals. */
  value: number;
  target: number;
  met: boolean;
}

export function goalsFor(stage: PathStage, s: PathState, bests: Bests): Goal[] {
  return stage.goals.map((def) => {
    const target = def.type === 'yes' ? 1 : def.target;
    const raw =
      def.type === 'changes'
        ? (bests[pairKey(...def.pair)]?.value ?? 0)
        : def.type === 'known'
          ? s.songs.filter((name, i) => name && s.known[i]).length
          : s.yes[def.id]
            ? 1
            : 0;
    return { def, value: Math.min(raw, target), target, met: raw >= target };
  });
}

/** All goals of the current stage are met. Moving on still takes a stomp. */
export function isReady(s: PathState, bests: Bests): boolean {
  return s.stage <= LAST_STAGE && goalsFor(stageOf(s.stage), s, bests).every((g) => g.met);
}

/** Today's 30 minutes, as routine items the session timer can run. */
export function planFor(s: PathState): RoutineItem[] {
  return stageOf(s.stage).plan.map((p) => ({
    id: p.id,
    kind: p.kind,
    label: (p.song === undefined ? p.label : s.songs[p.song]) || 'Your first song',
    minutes: p.minutes,
    detail: p.detail,
    ...(p.pair && { href: `#/exercises/${pairSlug(...p.pair)}` }),
  }));
}

/** Index of the next item today; equal to the plan's length when today is done. */
export function todayAt(s: PathState, date: string, planLength: number): number {
  return s.today?.date === date ? Math.min(s.today.at, planLength) : 0;
}

/** Remembers where today's plan stopped and adds up the time. */
export function recordToday(s: PathState, date: string, at: number, ms: number): PathState {
  const before = s.today?.date === date ? s.today.ms : 0;
  return { ...s, today: { date, at, ms: before + ms } };
}

/** Skip ahead, go back, or move on. Today's plan starts over, because it's a different plan. */
export function goToStage(s: PathState, stage: number): PathState {
  return { ...s, stage: Math.min(Math.max(1, stage), ALL_DONE), today: null };
}

export function setYes(s: PathState, id: string, value: boolean): PathState {
  return { ...s, yes: { ...s.yes, [id]: value } };
}

/** A new song has to be learned again, so its tick is cleared. Blank names are ignored. */
export function swapSong(s: PathState, slot: number, name: string): PathState {
  const song = name.trim();
  if (!song || song === s.songs[slot]) return s;
  return { ...s, songs: s.songs.map((x, i) => (i === slot ? song : x)), known: s.known.map((k, i) => (i === slot ? false : k)) };
}

export function toggleKnown(s: PathState, slot: number): PathState {
  if (!s.songs[slot]) return s;
  return { ...s, known: s.known.map((k, i) => (i === slot ? !k : k)) };
}
