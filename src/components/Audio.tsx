import { useEffect, useState } from 'react';
import type { AudioRef, Tone } from '@/content/types';
import { play, stop } from '@/lib/audio';
import { Icon } from './Icon';

let activeId = 0;

/** Play button that shows pause while playing. Uses placeholder tone hum when no audio. */
export function PlayButton({ audio, tones, label, size = 56, variant = 'lat', slow = false }: {
  audio?: AudioRef; tones?: Tone[]; label: string; size?: number; variant?: 'lat' | 'soft' | 'green'; slow?: boolean;
}) {
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => { if (playing) stop(); }, [playing]);
  const onClick = () => {
    if (playing) { stop(); setPlaying(false); return; }
    const id = ++activeId;
    setPlaying(true);
    play(audio, { tones, slow, onEnd: () => id === activeId && setPlaying(false) });
  };
  return (
    <button type="button" className={`play play--${variant}`} style={{ width: size, height: size }} aria-label={playing ? 'Stop' : label} data-playing={playing && variant === 'lat'} onClick={onClick}>
      <Icon name={playing ? 'pause' : 'play'} size={Math.round(size * 0.42)} />
    </button>
  );
}

export function SlowButton({ audio, tones, size = 52 }: { audio?: AudioRef; tones?: Tone[]; size?: number }) {
  return (
    <button type="button" className="play play--slow" style={{ width: size, height: size }} aria-label="Play slowly"
      onClick={() => play(audio, { tones, slow: true })}>0.5×</button>
  );
}

export function Waveform({ peaks, variant, offFrom, offTo, label }: { peaks: number[]; variant?: 'mine'; offFrom?: number; offTo?: number; label: string }) {
  return (
    <div className={`wave ${variant ? 'wave--' + variant + ' wave--off' : ''}`} role="img" aria-label={label}>
      {peaks.map((p, i) => (
        <span key={i} className={offFrom !== undefined && i >= offFrom && i <= (offTo ?? offFrom) ? 'off' : undefined} style={{ height: Math.max(4, Math.round(p * 34)) }} />
      ))}
    </div>
  );
}

/** Stand-in waveform until a real recording exists, shaped by the tone pattern. */
export function tonePeaks(tones: Tone[], n = 40): number[] {
  const per = Math.max(1, Math.floor(n / tones.length));
  return Array.from({ length: n }, (_, i) => {
    const k = Math.min(tones.length - 1, Math.floor(i / per));
    const pos = (i % per) / per;
    return 0.25 + 0.6 * Math.sin(Math.PI * pos) * (tones[k] === 'H' || tones[k] === 'F' ? 1 : 0.75);
  });
}
