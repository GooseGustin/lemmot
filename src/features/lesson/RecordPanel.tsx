import { useCallback, useEffect, useRef, useState } from 'react';
import type { Tone } from '@/content/types';
import { Recorder, type Recording } from '@/lib/recorder';
import { pitchTrack, syllableShape, toneFeedback } from '@/lib/pitch';
import { Waveform } from '@/components/Audio';
import { Icon } from '@/components/Icon';

type Phase = 'idle' | 'rec' | 'review' | 'error';

/**
 * Record, then compare with the speaker. Tap or click to start and stop; on a
 * computer, hold Space. Feedback is coaching, never a score.
 */
export function RecordPanel({ tones, reference, onDone, disabled, showReference = true, idleHint }: {
  tones: Tone[]; reference: number[]; onDone: (ok: boolean, rec?: Recording) => void; disabled?: boolean; showReference?: boolean; idleHint?: string;
}) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [level, setLevel] = useState(0);
  const [rec, setRec] = useState<Recording | null>(null);
  const [tip, setTip] = useState<string | null>(null);
  const recorder = useRef<Recorder | null>(null);
  const audioUrl = useRef<string | null>(null);

  const start = useCallback(async () => {
    if (disabled) return;
    try {
      recorder.current = new Recorder();
      setPhase('rec');
      await recorder.current.start(setLevel);
    } catch {
      setPhase('error');
    }
  }, [disabled]);

  const finish = useCallback(async () => {
    if (!recorder.current) return;
    const r = await recorder.current.stop();
    recorder.current = null;
    setRec(r);
    const shape = syllableShape(pitchTrack(r.buffer.getChannelData(0), r.buffer.sampleRate), tones.length);
    setTip(toneFeedback(tones, shape));
    if (audioUrl.current) URL.revokeObjectURL(audioUrl.current);
    audioUrl.current = URL.createObjectURL(r.blob);
    setPhase('review');
    onDone(true, r);
  }, [tones, onDone]);

  // Hold Space to record on a computer (ignored while typing in a field).
  useEffect(() => {
    const typing = (e: KeyboardEvent) => (e.target as HTMLElement)?.closest('input, textarea, select, [contenteditable]');
    const down = (e: KeyboardEvent) => { if (e.code === 'Space' && !e.repeat && !typing(e) && phase === 'idle') { e.preventDefault(); void start(); } };
    const up = (e: KeyboardEvent) => { if (e.code === 'Space' && !typing(e) && phase === 'rec') { e.preventDefault(); void finish(); } };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, [phase, start, finish]);

  useEffect(() => () => { if (audioUrl.current) URL.revokeObjectURL(audioUrl.current); }, []);

  if (phase === 'error') {
    return (
      <div className="card stack center" role="alert">
        <p>We couldn't reach your microphone. Check that Lemmot is allowed to use it, then try again.</p>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn btn--secondary btn--sm" onClick={() => setPhase('idle')}>Try again</button>
          <button className="btn btn--ghost" onClick={() => onDone(true)}>Can't speak now</button>
        </div>
      </div>
    );
  }

  return (
    <div className="stack center" style={{ alignItems: 'center', gap: 14 }}>
      {phase === 'idle' && (
        <>
          <button className="rec" aria-label="Start recording" disabled={disabled} onClick={start}><Icon name="mic" size={38} /></button>
          <div style={{ font: '600 15px var(--sans)' }}>Tap to record</div>
          <div className="t-caption" style={{ textAlign: 'center' }}>{idleHint ?? 'Speak, then tap again to stop. On a computer, hold Space.'}</div>
        </>
      )}
      {phase === 'rec' && (
        <>
          <button className="rec rec--on" aria-label="Stop recording" onClick={finish}><span style={{ width: 28, height: 28, borderRadius: 7, background: 'currentColor' }} /></button>
          <div className="wave" aria-hidden="true">
            {Array.from({ length: 18 }, (_, i) => <span key={i} style={{ height: 6 + Math.round(level * 26 * (0.5 + 0.5 * Math.sin(i * 1.7))), background: 'var(--redTx)' }} />)}
          </div>
          <div className="t-mono" style={{ color: 'var(--redTx)' }}>● Recording · tap to stop</div>
        </>
      )}
      {phase === 'review' && rec && (
        <>
          <div className="card card--flat stack" style={{ width: '100%' }}>
            {showReference && <div className="row"><span className="t-caption" style={{ width: 60 }}>Speaker</span><Waveform peaks={reference} label="Speaker waveform" /></div>}
            <div className="row"><span className="t-caption" style={{ width: 60 }}>You</span><Waveform peaks={rec.peaks} variant="mine" label="Your waveform" /></div>
            <p style={{ font: '500 15px/1.45 var(--sans)' }}>{tip ?? 'You said that beautifully.'}</p>
          </div>
          <div className="row">
            <button className="btn btn--secondary btn--sm" disabled={disabled} onClick={() => { setPhase('idle'); setRec(null); onDone(false); }}><Icon name="redo" size={18} />Re-record</button>
            <button className="play play--green" style={{ width: 56, height: 56 }} aria-label="Play my recording" onClick={() => audioUrl.current && void new Audio(audioUrl.current).play()}><Icon name="play" size={24} /></button>
          </div>
        </>
      )}
    </div>
  );
}
