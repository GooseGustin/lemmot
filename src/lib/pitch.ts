import { TONES, type Tone } from '@/content/types';

/** Fundamental frequency per 10 ms frame (0 = unvoiced), by autocorrelation. */
export function pitchTrack(samples: Float32Array, sampleRate: number, minHz = 70, maxHz = 450): number[] {
  const frame = Math.round(sampleRate * 0.03);
  const hop = Math.round(sampleRate * 0.01);
  const minLag = Math.floor(sampleRate / maxHz);
  const maxLag = Math.ceil(sampleRate / minHz);
  const out: number[] = [];
  for (let s = 0; s + frame + maxLag < samples.length; s += hop) {
    let energy = 0;
    for (let i = 0; i < frame; i++) energy += samples[s + i] ** 2;
    if (energy / frame < 1e-4) { out.push(0); continue; }
    let best = 0, bestLag = 0;
    for (let lag = minLag; lag <= maxLag; lag++) {
      let c = 0;
      for (let i = 0; i < frame; i++) c += samples[s + i] * samples[s + i + lag];
      if (c > best) { best = c; bestLag = lag; }
    }
    out.push(best / energy > 0.3 && bestLag ? sampleRate / bestLag : 0);
  }
  return out;
}

/** Mean relative pitch (0..1) at the start and end of each syllable, splitting the
 *  voiced part evenly. Real syllable times from annotation replace the even split. */
export function syllableShape(track: number[], syllables: number): { start: number; end: number }[] {
  const voiced = track.filter((f) => f > 0);
  if (voiced.length < syllables * 4) return [];
  const lo = Math.min(...voiced), hi = Math.max(...voiced);
  const norm = (f: number) => (hi - lo < 10 ? 0.5 : (f - lo) / (hi - lo));
  const per = Math.floor(voiced.length / syllables);
  return Array.from({ length: syllables }, (_, i) => {
    const seg = voiced.slice(i * per, (i + 1) * per);
    const q = Math.max(1, Math.floor(seg.length / 3));
    const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    return { start: norm(avg(seg.slice(0, q))), end: norm(avg(seg.slice(-q))) };
  });
}

/**
 * Gentle, specific coaching: finds the syllable furthest from its expected tone.
 * Returns null when everything is close enough. Celebrates effort, never scores.
 */
export function toneFeedback(expected: Tone[], shape: { start: number; end: number }[], tolerance = 0.3): string | null {
  if (shape.length !== expected.length) return null;
  let worst = -1, worstErr = tolerance, dir = 0;
  expected.forEach((t, i) => {
    const want = (TONES[t].start + TONES[t].end) / 2;
    const got = (shape[i].start + shape[i].end) / 2;
    if (Math.abs(got - want) > worstErr) { worstErr = Math.abs(got - want); worst = i; dir = want - got; }
  });
  if (worst < 0) return null;
  const nth = ['first', 'second', 'third', 'fourth', 'fifth'][worst] ?? `${worst + 1}th`;
  return `Try a ${dir > 0 ? 'higher' : 'lower'} tone on the ${nth} syllable.`;
}
