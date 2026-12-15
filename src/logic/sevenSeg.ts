// Seven-segment LED digits for the pedal displays. Segments are named a–g, clockwise from the top,
// with g in the middle:
//    a
//  f   b
//    g
//  e   c
//    d
export type Segment = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g';

const MAP: Record<string, string> = {
  '0': 'abcdef',
  '1': 'bc',
  '2': 'abdeg',
  '3': 'abcdg',
  '4': 'bcfg',
  '5': 'acdfg',
  '6': 'acdefg',
  '7': 'abc',
  '8': 'abcdefg',
  '9': 'abcdfg',
  '-': 'g',
  ' ': '',
};

/** Lit segments for one character. Unknown characters are blank. */
export function segmentsFor(ch: string): Set<Segment> {
  return new Set((MAP[ch] ?? '').split('') as Segment[]);
}

/** Pads a number on the left with blanks to fill `width` digit cells, like a real LED display. */
export function ledText(value: number | string, width: number): string {
  return String(value).padStart(width, ' ').slice(-width);
}
