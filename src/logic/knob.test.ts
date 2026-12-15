import { describe, expect, it } from 'vitest';
import { dragValue, keyValue, knobAngle, snap } from './knob';
import { ledText, segmentsFor } from './sevenSeg';

describe('knobAngle', () => {
  it('sweeps -135 to 135', () => {
    expect(knobAngle(20, 20, 300)).toBe(-135);
    expect(knobAngle(300, 20, 300)).toBe(135);
    expect(knobAngle(160, 20, 300)).toBe(0);
  });
  it('clamps out-of-range values', () => {
    expect(knobAngle(5, 20, 300)).toBe(-135);
    expect(knobAngle(999, 20, 300)).toBe(135);
  });
});

describe('snap', () => {
  it('rounds to the step without float noise', () => {
    expect(snap(0.30000000000000004, 0, 1, 0.05)).toBe(0.3);
    expect(snap(0.82, 0, 1, 0.05)).toBe(0.8);
  });
  it('clamps', () => {
    expect(snap(-3, 0, 1, 0.05)).toBe(0);
    expect(snap(400, 20, 300, 1)).toBe(300);
  });
});

describe('dragValue', () => {
  it('turns up when dragging up', () => {
    expect(dragValue(96, -40, 4, 20, 300, 1)).toBe(106);
  });
  it('turns down when dragging down', () => {
    expect(dragValue(96, 40, 4, 20, 300, 1)).toBe(86);
  });
  it('ignores movement smaller than half a step', () => {
    expect(dragValue(96, -1, 4, 20, 300, 1)).toBe(96);
  });
  it('stays in range', () => {
    expect(dragValue(25, 400, 4, 20, 300, 1)).toBe(20);
  });
});

describe('keyValue', () => {
  it('arrows step by one step', () => {
    expect(keyValue(96, 'ArrowUp', false, 20, 300, 1, 5)).toBe(97);
    expect(keyValue(96, 'ArrowLeft', false, 20, 300, 1, 5)).toBe(95);
  });
  it('shift and page keys take big steps', () => {
    expect(keyValue(96, 'ArrowUp', true, 20, 300, 1, 5)).toBe(101);
    expect(keyValue(96, 'PageDown', false, 20, 300, 1, 5)).toBe(91);
  });
  it('home and end jump to the limits', () => {
    expect(keyValue(0.5, 'Home', false, 0, 1, 0.05, 0.25)).toBe(0);
    expect(keyValue(0.5, 'End', false, 0, 1, 0.05, 0.25)).toBe(1);
  });
  it('other keys are ignored', () => {
    expect(keyValue(96, 'a', false, 20, 300, 1, 5)).toBeNull();
  });
});

describe('seven-segment', () => {
  it('lights the right segments', () => {
    expect([...segmentsFor('1')].sort().join('')).toBe('bc');
    expect(segmentsFor('8').size).toBe(7);
    expect(segmentsFor('x').size).toBe(0);
  });
  it('pads on the left like a real display', () => {
    expect(ledText(96, 3)).toBe(' 96');
    expect(ledText(120, 3)).toBe('120');
  });
});
