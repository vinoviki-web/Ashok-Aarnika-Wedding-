/**
 * Shared, mutable per-frame state. The page writes the scroll position here,
 * the 3D world reads it. Nothing in here triggers a React render.
 */
export const rail = {
  /** chapter index + progress through it, e.g. 4.5 = halfway down the pillar hall */
  p: 0,
  reduced: false,
  kolam: 0,
  venueRot: 0,
  pull: [0, 0],
  bells: [0, 0, 0, 0, 0],
  waveStart: -1,
  wickStamp: 0,
  bursts: [] as { x: number; y: number; z: number }[],
  frame: new Set<() => void>(),
  jump: (_chapter: number) => {},
  pauseScroll: (_paused: boolean) => {},
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lin = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const smooth = (v: number) => {
  v = clamp(v);
  return v * v * (3 - 2 * v);
};
export const inRange = (a: number, b: number) => rail.p >= a && rail.p <= b;

/** Story timeline: each moment holds in the centre, then slides to the next. q is 0…1. */
export function storyPos(q: number, n: number) {
  const s = clamp(q) * n;
  const i = Math.min(n - 1, Math.floor(s));
  const fr = s - i;
  return i + (i < n - 1 ? smooth((fr - 0.6) / 0.4) : 0);
}
/** Local progress of the story chapter (5) mapped to 0…1 across its pinned span. */
export const storyQ = (p: number) => lin(p, 5.05, 5.86);
