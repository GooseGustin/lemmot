import { useEffect, useMemo, useRef, useState } from 'react';
import type { ExerciseItem, LexiconEntry, Tone } from '@/content/types';
import { useContent } from '@/content/ContentProvider';
import type { Answer } from '@/lib/exercises';
import { EXERCISE_TITLES } from '@/lib/exercises';
import { contourPath, toneNames } from '@/lib/text';
import { play } from '@/lib/audio';
import { PlayButton, SlowButton, Waveform, tonePeaks } from '@/components/Audio';
import { Picture } from '@/components/Picture';
import { Icon } from '@/components/Icon';
import { RecordPanel } from './RecordPanel';

export interface ExerciseProps<T extends ExerciseItem['type']> {
  item: Extract<ExerciseItem, { type: T }>;
  /** null while the answer is incomplete; the Check button enables when set. */
  onAnswer: (a: Answer | null) => void;
  /** After checking: options lock and show right/wrong. */
  checked: boolean;
}

/** Stable, content-independent shuffle so the right answer isn't always first. */
function order<T>(xs: T[], seed: string): number[] {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return xs.map((_, i) => i).sort((a, b) => ((a * 7 + h) % 11) - ((b * 7 + h) % 11));
}

const Title = ({ type }: { type: ExerciseItem['type'] }) => <h1 className="t-h1" style={{ fontSize: 24 }}>{EXERCISE_TITLES[type]}</h1>;

export function PickPicture({ item, onAnswer, checked }: ExerciseProps<'picture'>) {
  const { entry } = useContent();
  const target = entry(item.target)!;
  const [choice, setChoice] = useState<string | null>(null);
  return (
    <>
      <Title type="picture" />
      <div className="row" style={{ justifyContent: 'center', gap: 16 }}>
        <PlayButton audio={target.audio} tones={target.tones} label="Play the word" size={88} />
        <SlowButton audio={target.audio} tones={target.tones} />
      </div>
      <div className="grid2">
        {item.options.map((id, i) => {
          const e = entry(id);
          const state = checked ? (id === item.target ? 'right' : id === choice ? 'wrong' : undefined) : undefined;
          return (
            <button key={id} className="opt" aria-pressed={choice === id} data-state={state} disabled={checked}
              aria-label={`Picture ${i + 1}`} style={{ height: 148, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              onClick={() => { setChoice(id); onAnswer({ type: 'picture', choice: id }); }}>
              <Picture id={e?.picture} />
              {checked && <span>{e?.gloss[0]}</span>}
            </button>
          );
        })}
      </div>
      <p className="t-caption center" style={{ textAlign: 'center' }}>Pictures only. Names appear after you check.</p>
    </>
  );
}

export function MatchPairs({ item, onAnswer, checked }: ExerciseProps<'match'>) {
  const { entry } = useContent();
  const left = item.pairs.map((p) => entry(p.entryId)!);
  const rightOrder = useMemo(() => order(item.pairs, item.id).map((i) => item.pairs[i].entryId), [item]);
  const [sel, setSel] = useState<string | null>(null);
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [wrong, setWrong] = useState<{ l: string; r: string } | null>(null);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  const done = Object.keys(pairs).length;

  const pickRight = (r: string) => {
    if (!sel) return;
    if (sel === r) {
      const next = { ...pairs, [sel]: r };
      setPairs(next); setSel(null);
      onAnswer(Object.keys(next).length === item.pairs.length ? { type: 'match', pairs: next } : null);
    } else {
      setWrong({ l: sel, r }); setSel(null);
      clearTimeout(t.current); t.current = setTimeout(() => setWrong(null), 700);
    }
  };
  const state = (id: string, side: 'l' | 'r') =>
    (side === 'l' ? pairs[id] : Object.values(pairs).includes(id)) ? 'done' : wrong?.[side] === id ? 'wrong' : undefined;

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'baseline' }}><Title type="match" /><span className="t-mono">{done} of {item.pairs.length}</span></div>
      <p className="t-small">Tap a sound, then its meaning.</p>
      <div className="grid2">
        <div className="stack">
          {left.map((e, i) => (
            <button key={e.id} className="opt" disabled={checked || !!pairs[e.id]} data-state={state(e.id, 'l')} aria-pressed={sel === e.id}
              aria-label={`Berom word ${i + 1}, plays audio`} style={{ minHeight: 64, padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 10 }}
              onClick={() => { setSel(e.id); play(e.audio, { tones: e.tones }); }}>
              <span className="play play--soft" style={{ width: 32, height: 32 }}><Icon name="play" size={14} /></span>
              <span className="berom" style={{ fontSize: 16 }}>{e.spelling}</span>
            </button>
          ))}
        </div>
        <div className="stack">
          {rightOrder.map((id) => (
            <button key={id} className="opt" disabled={checked || Object.values(pairs).includes(id)} data-state={state(id, 'r')} style={{ minHeight: 64, padding: '10px 12px' }} onClick={() => pickRight(id)}>
              {item.pairs.find((p) => p.entryId === id)?.show === 'picture' ? <Picture id={entry(id)?.picture} size={40} /> : entry(id)?.gloss[0]}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

export function BuildSentence({ item, onAnswer, checked }: ExerciseProps<'build'>) {
  const { entry } = useContent();
  const sentence = entry(item.sentenceId);
  const bank = useMemo(() => {
    const all = [...item.tiles, ...item.distractors];
    return order(all, item.id).map((i) => all[i]);
  }, [item]);
  const [placed, setPlaced] = useState<number[]>([]);
  const update = (next: number[]) => { setPlaced(next); onAnswer(next.length ? { type: 'build', order: next.map((i) => bank[i]) } : null); };
  const tile = (id: string) => entry(id)!;
  return (
    <>
      <Title type="build" />
      <div className="row">
        <PlayButton audio={sentence?.audio} tones={sentence?.tones} label="Play the sentence" size={52} variant="soft" />
        <div><div style={{ font: '600 19px/1.4 var(--sans)' }}>{item.prompt}</div><div className="t-caption">Tap the words in order. Each one plays.</div></div>
      </div>
      <div className="answer-line" aria-label="Your sentence">
        {placed.length === 0 && <span className="t-small">Your sentence appears here</span>}
        {placed.map((bi, k) => (
          <button key={k} className="tile tile--placed" disabled={checked} aria-label={`Remove ${tile(bank[bi]).gloss[0]}`} onClick={() => update(placed.filter((_, kk) => kk !== k))}>
            <span className="berom" style={{ fontSize: 17 }}>{tile(bank[bi]).spelling}</span>
          </button>
        ))}
      </div>
      <div className="tiles" style={{ justifyContent: 'center' }}>
        {bank.map((id, bi) => {
          const used = placed.includes(bi);
          return (
            <button key={bi} className={`tile ${used ? 'tile--used' : ''}`} disabled={used || checked} aria-label={`Add word: ${tile(id).gloss[0]}`}
              onClick={() => { play(tile(id).audio, { tones: tile(id).tones }); update([...placed, bi]); }}>
              <span className="berom" style={{ fontSize: 17 }}>{tile(id).spelling}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

function Contour({ tones, color = 'currentColor' }: { tones: Tone[]; color?: string }) {
  const w = tones.length * 56;
  return <svg aria-hidden="true" width={Math.min(w, 120)} height="32" viewBox={`0 0 ${w} 32`} fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round"><path d={contourPath(tones)} /></svg>;
}

export function TonePick({ item, onAnswer, checked }: ExerciseProps<'tone'>) {
  const { entry } = useContent();
  const e = entry(item.target)!;
  const shown = useMemo(() => order(item.options, item.id), [item]);
  const [choice, setChoice] = useState<number | null>(null);
  return (
    <>
      <Title type="tone" />
      <div className="card row">
        <PlayButton audio={e.audio} tones={e.tones} label="Play the word" />
        <div><div className="berom" style={{ fontSize: 28 }}>{e.spelling}</div><div className="t-small">{e.gloss[0]}</div></div>
      </div>
      <div className="grid2">
        {shown.map((oi) => {
          const state = checked ? (oi === item.correct ? 'right' : oi === choice ? 'wrong' : undefined) : undefined;
          return (
            <button key={oi} className="opt" aria-pressed={choice === oi} data-state={state} disabled={checked}
              style={{ height: 88, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, font: '500 13px var(--sans)' }}
              onClick={() => { setChoice(oi); onAnswer({ type: 'tone', choice: oi }); }}>
              <Contour tones={item.options[oi]} />
              <span>{toneNames(item.options[oi])}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

export function ListenChoose({ item, onAnswer, checked }: ExerciseProps<'choose'>) {
  const { entry } = useContent();
  const e = entry(item.phraseId)!;
  const [choice, setChoice] = useState<number | null>(null);
  return (
    <>
      <Title type="choose" />
      <div className="row" style={{ justifyContent: 'center', gap: 16 }}>
        <PlayButton audio={e.audio} tones={e.tones} label="Play the phrase" size={88} />
        <SlowButton audio={e.audio} tones={e.tones} />
      </div>
      <div className="grid2">
        {item.options.map((o, i) => {
          const state = checked ? (i === item.correct ? 'right' : i === choice ? 'wrong' : undefined) : undefined;
          return (
            <button key={o} className="opt" aria-pressed={choice === i} data-state={state} disabled={checked} style={{ minHeight: 72, padding: '14px 16px' }}
              onClick={() => { setChoice(i); onAnswer({ type: 'choose', choice: i }); }}>{o}</button>
          );
        })}
      </div>
    </>
  );
}

export function ListenRepeat({ item, onAnswer, checked }: ExerciseProps<'repeat'>) {
  const { entry } = useContent();
  const e: LexiconEntry = entry(item.phraseId)!;
  return (
    <>
      <Title type="repeat" />
      <div className="card stack">
        <div className="row">
          <PlayButton audio={e.audio} tones={e.tones} label="Play the speaker" />
          <div className="grow"><div className="berom berom--inline">{e.spelling}</div><div className="muted">{e.gloss[0]}</div></div>
        </div>
        <Waveform peaks={tonePeaks(e.tones)} label="Speaker waveform" />
      </div>
      <RecordPanel tones={e.tones} reference={tonePeaks(e.tones)} disabled={checked} onDone={(ok) => onAnswer(ok ? { type: 'repeat', recorded: true } : null)} />
    </>
  );
}
