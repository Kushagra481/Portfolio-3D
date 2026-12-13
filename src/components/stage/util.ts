export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (v: number) => { const t = clamp01(v); return t * t * (3 - 2 * t); };
/** 1 at the stop, falling to 0 at ±width stops away. */
export const presence = (s: number, at: number, width = 0.8) => smooth(1 - Math.abs(s - at) / width);
export const damp = (a: number, b: number, lambda: number, dt: number) => a + (b - a) * (1 - Math.exp(-lambda * dt));
export const ACCENT = '#FF6A3D';
