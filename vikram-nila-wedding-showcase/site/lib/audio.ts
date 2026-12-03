import { useStore } from './store';

let ctx: AudioContext | null = null;

/** Audio is only created after a guest gesture (browsers require it, and so does good manners). */
export function unlockAudio() {
  if (ctx || typeof window === 'undefined') return;
  try {
    ctx = new AudioContext();
  } catch {
    ctx = null;
  }
}

export function chime(freq = 880, length = 1.6) {
  if (!ctx || useStore.getState().muted) return;
  if (ctx.state === 'suspended') void ctx.resume();
  const now = ctx.currentTime;
  for (const [mult, gain] of [
    [1, 0.16],
    [2.76, 0.06],
    [5.4, 0.03],
  ]) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq * mult;
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + length);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + length);
  }
}
