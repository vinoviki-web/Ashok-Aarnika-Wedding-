import { wedding } from '@/data/wedding';
import { storyPos } from './rail';

type V3 = [number, number, number];
/** t = rail position, p = camera position, l = look target, sx = look shift on wide screens, sy = look shift on tall screens */
type Key = { t: number; p: V3; l: V3; sx?: number; sy?: number };

const n = wedding.story.length;
export const STORY_GAP = 5;
export const storyX = (pos: number) => (pos - (n - 1) / 2) * STORY_GAP;

const storyKeys: Key[] = Array.from({ length: 41 }, (_, i) => {
  const q = i / 40;
  const x = storyX(storyPos(q, n));
  return { t: 5.05 + q * 0.81, p: [x, 4.2, -89], l: [x, 4.2, -100], sy: -1.2 };
});

export const keys: Key[] = [
  { t: 0, p: [0, 96, 70], l: [0, 99, 20] },
  { t: 0.9, p: [0, 95, 66], l: [0, 98, 20] },
  { t: 1.0, p: [0, 90, 70], l: [0, 80, 10] },
  { t: 1.35, p: [0, 52, 84], l: [0, 34, 0] },
  { t: 1.75, p: [0, 15, 70], l: [0, 24, 0] },
  { t: 2.0, p: [0, 12, 56], l: [0, 22, 0] },
  { t: 2.3, p: [6, 26, 38], l: [0, 28, 0] },
  { t: 2.6, p: [-5, 45, 30], l: [0, 44, 0] },
  { t: 2.85, p: [0, 22, 34], l: [0, 12, 0] },
  { t: 3.0, p: [0, 9, 30], l: [0, 2, 12] },
  { t: 3.45, p: [0, 11.5, 24], l: [0, 0, 13.6] },
  { t: 3.75, p: [0, 3.4, 19], l: [0, 3.2, 0] },
  { t: 3.95, p: [0, 3.2, 10], l: [0, 3.2, -20] },
  { t: 4.0, p: [0, 3.2, 5], l: [0, 3.2, -30] },
  { t: 4.44, p: [0, 3.2, -44], l: [0, 3, -70] },
  { t: 4.5, p: [0, 3.3, -55.2], l: [0, 2.1, -60], sy: -0.6 },
  { t: 4.72, p: [0, 3.3, -55.6], l: [0, 2.1, -60], sy: -0.6 },
  { t: 4.8, p: [0, 3.7, -60.5], l: [0, 3.9, -70] },
  { t: 4.95, p: [0, 3.7, -62], l: [0, 3.9, -70] },
  { t: 5.0, p: [0, 3.5, -72], l: [-4, 4, -95] },
  ...storyKeys,
  { t: 5.9, p: [storyX(n - 1), 4.2, -89], l: [storyX(n - 1), 4.2, -100], sy: -1.2 },
  { t: 6.0, p: [4, 4, -112], l: [0, 3.2, -140] },
  { t: 6.25, p: [0, 3.6, -130], l: [0, 3.0, -140], sy: 0.6 },
  { t: 6.9, p: [0, 3.8, -131], l: [0, 3.0, -140], sy: 0.6 },
  { t: 7.0, p: [6, 5, -140], l: [0, 4.5, -175] },
  { t: 7.9, p: [0, 5, -158], l: [0, 4.5, -175] },
  { t: 8.0, p: [0, 4.8, -168], l: [0, 2.8, -190] },
  { t: 8.2, p: [0, 4.6, -180.5], l: [0, 2.8, -190], sx: 3.2, sy: -2.4 },
  { t: 8.9, p: [0, 4.6, -181], l: [0, 2.8, -190], sx: 3.2, sy: -2.4 },
  { t: 9.0, p: [0, 8.5, -198], l: [0, 1.2, -214] },
  { t: 9.2, p: [0, 8.6, -211], l: [0, 1.2, -215] },
  { t: 9.9, p: [0, 8.6, -211], l: [0, 1.2, -215] },
  { t: 10.0, p: [0, 7, -238], l: [0, 2, -285] },
  { t: 10.2, p: [0, 5, -262], l: [0, 2.2, -290], sy: -1.5 },
  { t: 10.9, p: [0, 5.4, -264], l: [0, 2.2, -290], sy: -1.5 },
  { t: 11.0, p: [11, 7, -300], l: [0, 0, -340] },
  { t: 11.2, p: [0, 6.5, -317], l: [0, 0, -340] },
  { t: 11.9, p: [0, 17, -312], l: [0, 0, -345] },
  { t: 12, p: [0, 18, -311], l: [0, 0, -345] },
];

const out = { pos: [0, 0, 0] as V3, look: [0, 0, 0] as V3 };

export function samplePose(p: number, aspect: number) {
  let i = 0;
  while (i < keys.length - 2 && keys[i + 1].t <= p) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const f = Math.min(1, Math.max(0, (p - a.t) / (b.t - a.t)));
  const wide = aspect >= 1.15 ? 1 : 0;
  const tall = aspect < 0.85 ? 1 : 0;
  for (let k = 0; k < 3; k++) {
    out.pos[k] = a.p[k] + (b.p[k] - a.p[k]) * f;
    out.look[k] = a.l[k] + (b.l[k] - a.l[k]) * f;
  }
  out.look[0] += wide * ((a.sx ?? 0) + ((b.sx ?? 0) - (a.sx ?? 0)) * f);
  out.look[1] += tall * ((a.sy ?? 0) + ((b.sy ?? 0) - (a.sy ?? 0)) * f);
  return out;
}

/** Time of day along the journey: dawn → day → dim hall → day → dusk → night. */
export const lights = [
  { t: 0, sky: '#f1c6a3', hemi: 1.15, sun: 1.3, sunColor: '#ffd9b0', fog: 0.012 },
  { t: 1.0, sky: '#f1c6a3', hemi: 1.15, sun: 1.3, sunColor: '#ffd9b0', fog: 0.012 },
  { t: 1.7, sky: '#8fc4ea', hemi: 1.25, sun: 1.9, sunColor: '#fff1d6', fog: 0.0035 },
  { t: 3.8, sky: '#8fc4ea', hemi: 1.25, sun: 1.9, sunColor: '#fff1d6', fog: 0.0035 },
  { t: 4.1, sky: '#20140d', hemi: 0.4, sun: 0.3, sunColor: '#ffcf99', fog: 0.016 },
  { t: 4.95, sky: '#20140d', hemi: 0.4, sun: 0.3, sunColor: '#ffcf99', fog: 0.016 },
  { t: 5.04, sky: '#9dcdef', hemi: 1.3, sun: 2.0, sunColor: '#fff4dd', fog: 0.0035 },
  { t: 5.9, sky: '#9dcdef', hemi: 1.3, sun: 2.0, sunColor: '#fff4dd', fog: 0.0035 },
  { t: 6.3, sky: '#e39a6c', hemi: 0.85, sun: 1.1, sunColor: '#ff9d5c', fog: 0.006 },
  { t: 6.9, sky: '#5d3a5e', hemi: 0.55, sun: 0.45, sunColor: '#ff8a5c', fog: 0.008 },
  { t: 7.3, sky: '#0c1028', hemi: 0.42, sun: 0.2, sunColor: '#8fa3ff', fog: 0.008 },
  { t: 13, sky: '#070817', hemi: 0.36, sun: 0.16, sunColor: '#8fa3ff', fog: 0.008 },
];
