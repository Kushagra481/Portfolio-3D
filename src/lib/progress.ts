export const CHAPTERS = 6;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Uniform mapping of page progress p (0..1) to a chapter index and progress inside it. */
export function chapterAt(p: number): { index: number; local: number } {
  const q = clamp(p, 0, 1) * CHAPTERS;
  if (q >= CHAPTERS) return { index: CHAPTERS - 1, local: 1 };
  const index = Math.floor(q);
  return { index, local: q - index };
}

/**
 * Continuous chapter position from scroll offset and each section's top offset.
 * Returns i + fraction while inside section i; exactly i at its top. Pure, so scrolling back gives the same value.
 */
export function chapterFromScroll(scrollY: number, tops: readonly number[]): number {
  const last = tops.length - 1;
  if (last < 0 || scrollY <= tops[0]) return 0;
  if (scrollY >= tops[last]) return last;
  let i = 0;
  while (i < last && scrollY >= tops[i + 1]) i++;
  return i + (scrollY - tops[i]) / (tops[i + 1] - tops[i]);
}

/** Tiny mutable store read every frame by the 3D stage (no React re-renders). */
export const scrollState = { chapter: 0, pointerX: 0, pointerY: 0, lambda: 0.12 };
