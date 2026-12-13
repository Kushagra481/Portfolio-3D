import { describe, expect, it } from 'vitest';
import { chapterAt, CHAPTERS } from './progress';

describe('chapterAt', () => {
  it('has six chapters', () => expect(CHAPTERS).toBe(6));
  it('clamps below 0', () => expect(chapterAt(-0.1)).toEqual({ index: 0, local: 0 }));
  it('starts at chapter 0', () => expect(chapterAt(0)).toEqual({ index: 0, local: 0 }));
  it('maps a boundary to the next chapter start', () => {
    const r = chapterAt(1 / 6);
    expect(r.index).toBe(1);
    expect(r.local).toBeCloseTo(0);
  });
  it('maps the middle', () => {
    const r = chapterAt(0.5);
    expect(r.index).toBe(3);
    expect(r.local).toBeCloseTo(0);
  });
  it('ends on the last chapter fully arrived', () => expect(chapterAt(1)).toEqual({ index: 5, local: 1 }));
  it('clamps above 1', () => expect(chapterAt(1.2)).toEqual({ index: 5, local: 1 }));
});

import { chapterFromScroll } from './progress';

describe('chapterFromScroll', () => {
  const tops = [0, 1000, 2500, 4000, 7000, 8000];
  it('is 0 at the top', () => expect(chapterFromScroll(0, tops)).toBe(0));
  it('interpolates inside a chapter', () => expect(chapterFromScroll(500, tops)).toBeCloseTo(0.5));
  it('hits the next integer at a section top', () => expect(chapterFromScroll(2500, tops)).toBeCloseTo(2));
  it('is reversible (same value on the way back)', () => {
    const a = chapterFromScroll(5500, tops);
    chapterFromScroll(7900, tops);
    expect(chapterFromScroll(5500, tops)).toBe(a);
  });
  it('clamps before the first and after the last section', () => {
    expect(chapterFromScroll(-200, tops)).toBe(0);
    expect(chapterFromScroll(99999, tops)).toBe(5);
  });
});
