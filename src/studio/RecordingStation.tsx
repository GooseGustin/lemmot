import { useEffect, useMemo, useRef, useState } from 'react';
import { zipSync } from 'fflate';
import type { LexiconEntry } from '@/content/types';
import { Recorder, encodeWav, peaks, trimSilence } from '@/lib/recorder';
import { supabase } from '@/lib/supabase';
import { Waveform } from '@/components/Audio';
import { Icon } from '@/components/Icon';
import { toast } from '@/components/ui';
import { studio, useStudioLexicon } from './store';

type Speed = 'normal' | 'slow';
interface Take { n: number; samples: Float32Array; rate: number; peaks: number[]; url: string; seconds: number }
interface Saved { name: string; wav: Blob }

const TARGET_RATE = 48000;

/** Resample to 48 kHz for the archive master (content-inventory §4.3). */
async function to48k(buf: AudioBuffer): Promise<Float32Array> {
  if (buf.sampleRate === TARGET_RATE) return buf.getChannelData(0).slice();
  const off = new OfflineAudioContext(1, Math.ceil(buf.duration * TARGET_RATE), TARGET_RATE);
  const src = off.createBufferSource();
  src.buffer = buf; src.connect(off.destination); src.start();
  return (await off.startRendering()).getChannelData(0);
}

export const fileName = (id: string, speed: Speed, speaker: string, take: number) => `${id}_${speed}_${speaker}_t${take}.wav`;

/**
 * A speaker works through the list: record up to three takes, pick the best.
 * Keyboard: R or Space record/stop, 1–3 pick a take, → next word.
 */
export function RecordingStation() {
  const all = useStudioLexicon();
  const [speaker, setSpeaker] = useState('S01');
  const [speed, setSpeed] = useState<Speed>('normal');
  const [onlyTodo, setOnlyTodo] = useState(true);
  const queue = useMemo(() => all.filter((e) => !e.restricted && (!onlyTodo || e.status === 'draft')), [all, onlyTodo]);
  const [idx, setIdx] = useState(0);
  const item: LexiconEntry | undefined = queue[Math.min(idx, queue.length - 1)];
  const [takes, setTakes] = useState<Take[]>([]);
  const [recording, setRecording] = useState(false);
  const [level, setLevel] = useState(0);
  const [saved, setSaved] = useState<Saved[]>([]);
  const rec = useRef<Recorder | null>(null);

  useEffect(() => { setTakes([]); }, [item?.id, speed]);

  const toggle = async () => {
    if (!item) return;
    if (!recording) {
      if (takes.length >= 3) return toast('Three takes is enough. Pick the best one.');
      try { rec.current = new Recorder(); await rec.current.start(setLevel); setRecording(true); }
      catch { toast('Microphone not available. Check browser permissions.'); }
      return;
    }
    const r = await rec.current!.stop();
    setRecording(false);
    const samples = trimSilence(await to48k(r.buffer), TARGET_RATE);
    const wav = encodeWav(samples, TARGET_RATE, 16); // preview only
    setTakes((t) => [...t, { n: t.length + 1, samples, rate: TARGET_RATE, peaks: peaks(samples, 40), url: URL.createObjectURL(wav), seconds: samples.length / TARGET_RATE }]);
  };

  const choose = async (t: Take) => {
    if (!item) return;
    const name = fileName(item.id, speed, speaker, t.n);
    const wav = encodeWav(t.samples, t.rate, 24);
    let url = '';
    if (supabase) {
      const path = `masters/${item.id}/${name}`;
      const { error } = await supabase.storage.from('recordings').upload(path, wav, { upsert: true, contentType: 'audio/wav' });
      if (error) return toast(`Upload failed: ${error.message}`);
      url = supabase.storage.from('recordings').getPublicUrl(path).data.publicUrl;
      await supabase.from('recordings').insert({ entry_id: item.id, speed, speaker_id: speaker, take: t.n, path, seconds: t.seconds });
    }
    setSaved((s) => [...s.filter((x) => x.name !== name), { name, wav }]);
    const audio = { ...(item.audio ?? { normal: '' }), speakerId: speaker, [speed]: url || `local:${name}` };
    const err = await studio.save({ ...item, audio, status: item.status === 'draft' && speed === 'slow' ? 'recorded' : item.status });
    if (err) toast(err); else toast(`Saved ${name}`);
    if (speed === 'slow') { setSpeed('normal'); setIdx((i) => i + 1); } else setSpeed('slow');
  };

  const downloadAll = () => {
    if (!saved.length) return;
    Promise.all(saved.map(async (s) => [s.name, new Uint8Array(await s.wav.arrayBuffer())] as const)).then((files) => {
      const zip = zipSync(Object.fromEntries(files), { level: 0 });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([zip as BlobPart], { type: 'application/zip' }));
      a.download = `lemmot-recordings-${speaker}.zip`; a.click();
    });
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input, select, textarea')) return;
      if (e.key === 'r' || e.code === 'Space') { e.preventDefault(); void toggle(); }
      if (['1', '2', '3'].includes(e.key)) { const t = takes[Number(e.key) - 1]; if (t) void choose(t); }
      if (e.key === 'ArrowRight') setIdx((i) => Math.min(queue.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  return (
    <div className="studio">
      <div className="row" style={{ flexWrap: 'wrap' }}>
        <h1 className="t-h1 grow">Recording station</h1>
        <label className="row t-small">Speaker ID<input className="field" style={{ width: 100, height: 44 }} value={speaker} onChange={(e) => setSpeaker(e.target.value.toUpperCase())} /></label>
        <label className="row t-small"><input type="checkbox" checked={onlyTodo} onChange={(e) => { setOnlyTodo(e.target.checked); setIdx(0); }} />Only not yet recorded</label>
        <button className="btn btn--secondary btn--sm" disabled={!saved.length} onClick={downloadAll}><Icon name="download" size={18} />Download {saved.length} WAV{saved.length === 1 ? '' : 's'}</button>
      </div>
      <div className="banner banner--info">Quiet room, same microphone, about a hand's width away. Say each item naturally for "normal", then carefully and clearly for "slow". Keys: R or Space to record and stop, 1–3 to pick a take, arrows to move.</div>

      {!item ? <div className="card"><p>Nothing left to record in this list. Lovely work.</p></div> : (
        <div className="card stack" style={{ alignItems: 'center', textAlign: 'center', padding: 32, gap: 18 }}>
          <div className="t-mono">{Math.min(idx, queue.length - 1) + 1} of {queue.length} · {item.id}</div>
          <div className="seg" style={{ width: 280 }}>
            {(['normal', 'slow'] as Speed[]).map((s) => <button key={s} aria-selected={speed === s} onClick={() => setSpeed(s)}>{s === 'normal' ? 'Normal speed' : 'Slow and clear'}</button>)}
          </div>
          <div className="berom" style={{ fontSize: 44, lineHeight: 1.5 }}>{item.spelling}</div>
          <div style={{ fontSize: 20 }}>{item.gloss[0]}</div>
          <div className="t-small">Tones: {item.tones.join(' · ')}</div>
          <button className={`rec ${recording ? 'rec--on' : ''}`} aria-label={recording ? 'Stop recording' : 'Start recording'} onClick={() => void toggle()}>
            {recording ? <span style={{ width: 28, height: 28, borderRadius: 7, background: 'currentColor' }} /> : <Icon name="mic" size={38} />}
          </button>
          {recording && <div className="bar" style={{ width: 240 }} aria-label="Input level"><span style={{ width: `${Math.round(level * 100)}%`, background: level > 0.9 ? 'var(--red)' : 'var(--grn)' }} /></div>}
          <div className="stack" style={{ width: '100%', maxWidth: 560 }}>
            {takes.map((t) => (
              <div key={t.n} className="row card card--flat" style={{ padding: 12 }}>
                <span className="t-mono" style={{ width: 52 }}>Take {t.n}</span>
                <button className="play play--soft" style={{ width: 40, height: 40 }} aria-label={`Play take ${t.n}`} onClick={() => void new Audio(t.url).play()}><Icon name="play" size={16} /></button>
                <div className="grow" style={{ overflow: 'hidden' }}><Waveform peaks={t.peaks} label={`Take ${t.n} waveform`} /></div>
                <span className="t-caption">{t.seconds.toFixed(1)}s</span>
                <button className="btn btn--primary btn--sm" onClick={() => void choose(t)}>Use take {t.n}</button>
              </div>
            ))}
          </div>
          <div className="row">
            <button className="btn btn--ghost" onClick={() => setIdx((i) => Math.max(0, i - 1))}><Icon name="left" size={18} />Previous</button>
            <button className="btn btn--ghost" onClick={() => setIdx((i) => Math.min(queue.length - 1, i + 1))}>Skip<Icon name="right" size={18} /></button>
          </div>
        </div>
      )}
    </div>
  );
}
