import { TONES, type AudioRef, type Tone } from '@/content/types';

let ctx: AudioContext | null = null;
const audioCtx = () => (ctx ??= new AudioContext());
let current: { stop: () => void } | null = null;

export interface PlayOptions {
  slow?: boolean;
  /** Used to synthesise a placeholder when no recording exists yet. */
  tones?: Tone[];
  /** Play only this syllable (index) — "Spell it slowly". */
  syllable?: number;
  onEnd?: () => void;
}

/**
 * Plays a recording. Slow mode prefers a recorded slow take, otherwise slows the
 * normal take while keeping pitch, so tone stays intact.
 * Until real recordings exist, plays a soft hum that follows the tone pattern,
 * so tone exercises are still testable.
 */
export function play(ref: AudioRef | undefined, opts: PlayOptions = {}): void {
  stop();
  if (ref?.normal && !ref.normal.startsWith('local:')) {
    const el = new Audio(opts.slow && ref.slow ? ref.slow : ref.normal);
    if (opts.slow && !ref.slow) {
      el.playbackRate = 0.65;
      el.preservesPitch = true;
    }
    const times = ref.syllableTimes;
    if (opts.syllable !== undefined && times?.[opts.syllable]) {
      const [a, b] = times[opts.syllable];
      el.currentTime = a;
      el.ontimeupdate = () => { if (el.currentTime >= b) { el.pause(); opts.onEnd?.(); } };
    }
    el.onended = () => opts.onEnd?.();
    void el.play().catch(() => opts.onEnd?.());
    current = { stop: () => el.pause() };
    return;
  }
  hum(opts.syllable !== undefined && opts.tones ? [opts.tones[opts.syllable]] : opts.tones ?? ['M'], opts.slow ? 1.6 : 1, opts.onEnd);
}

export function stop() {
  current?.stop();
  current = null;
}

function hum(tones: Tone[], stretch: number, onEnd?: () => void) {
  const ac = audioCtx();
  void ac.resume();
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'triangle';
  osc.connect(gain).connect(ac.destination);
  const base = 180, range = 120, syl = 0.28 * stretch, gap = 0.06 * stretch;
  let t = ac.currentTime + 0.02;
  gain.gain.setValueAtTime(0, t);
  for (const tone of tones) {
    const { start, end } = TONES[tone];
    osc.frequency.setValueAtTime(base + start * range, t);
    osc.frequency.linearRampToValueAtTime(base + end * range, t + syl);
    gain.gain.linearRampToValueAtTime(0.18, t + 0.03);
    gain.gain.setValueAtTime(0.18, t + syl - 0.04);
    gain.gain.linearRampToValueAtTime(0, t + syl);
    t += syl + gap;
  }
  osc.start();
  osc.stop(t);
  osc.onended = () => onEnd?.();
  current = { stop: () => { try { osc.stop(); } catch { /* already stopped */ } } };
}
