import { create } from 'zustand';
import { wedding } from '@/data/wedding';

export type Lamp = { id: string; text: string };

type State = {
  ready: boolean;
  muted: boolean;
  wicks: boolean[];
  served: number;
  tint: string;
  storyIndex: number;
  gallery: number | null;
  lampsDone: boolean;
  blessingCount: number;
  lamps: Lamp[];
  setReady: () => void;
  toggleMute: () => void;
  lightWick: (i: number) => void;
  lightNextWick: () => void;
  serve: () => void;
  clearLeaf: () => void;
  set: (s: Partial<State>) => void;
};

export const useStore = create<State>((set, get) => ({
  ready: false,
  muted: true,
  wicks: [false, false, false, false, false],
  served: 0,
  tint: '#f08a2e',
  storyIndex: 0,
  gallery: null,
  lampsDone: false,
  blessingCount: 0,
  lamps: [],
  setReady: () => set({ ready: true }),
  toggleMute: () => set({ muted: !get().muted }),
  // A wick that is already lit is ignored, so repeated taps cannot over-count.
  lightWick: (i) => {
    const w = get().wicks;
    if (w[i]) return;
    const next = w.slice();
    next[i] = true;
    set({ wicks: next });
  },
  lightNextWick: () => {
    const i = get().wicks.indexOf(false);
    if (i >= 0) get().lightWick(i);
  },
  serve: () => {
    const s = get().served;
    if (s < wedding.feast.length) set({ served: s + 1 });
  },
  clearLeaf: () => set({ served: 0 }),
  set: (s) => set(s),
}));
