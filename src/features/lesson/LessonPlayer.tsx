import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { ExerciseItem } from '@/content/types';
import { useContent } from '@/content/ContentProvider';
import { isCorrect, type Answer } from '@/lib/exercises';
import { buildReview, itemWordIds } from '@/lib/review';
import { progress, summary, useProgress } from '@/lib/progress';
import { PlayButton } from '@/components/Audio';
import { Icon } from '@/components/Icon';
import { ProgressBar, toast } from '@/components/ui';
import { BuildSentence, ListenChoose, ListenRepeat, MatchPairs, PickPicture, TonePick } from './exercises';

const OK_LINES = ['Nice!', 'Lovely.', 'That’s it.', 'Well heard.', 'Beautiful.'];

export function LessonRoute() {
  const { id } = useParams();
  const { lesson } = useContent();
  const l = id ? lesson(id) : undefined;
  if (!l || l.items.length === 0) return <NotReady />;
  return <Player key={l.id} title={`${l.title}`} items={l.items} onFinish={(r, min) => { progress.completeLesson(l.id, l.newWords, min); return r; }} newWords={l.newWords.length} />;
}

export function ReviewRoute() {
  const { bundle } = useContent();
  const p = useProgress();
  const items = useMemo(() => buildReview(summary(p).dueIds, bundle.lexicon), []); // eslint-disable-line react-hooks/exhaustive-deps
  if (items.length === 0) return <NotReady text="Nothing to review right now. New cards arrive as you finish lessons." />;
  return <Player title="Review" items={items} newWords={0} onFinish={(r, min) => { progress.reviewed(r, min); return r; }} />;
}

function NotReady({ text = 'This lesson isn’t ready yet. It unlocks when its recordings are approved.' }: { text?: string }) {
  const nav = useNavigate();
  return (
    <div className="page center" style={{ alignItems: 'center', paddingTop: 80 }}>
      <p className="t-h2">{text}</p>
      <button className="btn btn--primary" onClick={() => nav('/')}>Back to Today</button>
    </div>
  );
}

type Result = { id: string; correct: boolean };

function Player({ title, items, newWords, onFinish }: { title: string; items: ExerciseItem[]; newWords: number; onFinish: (r: Result[], minutes: number) => Result[] }) {
  const nav = useNavigate();
  const { entry } = useContent();
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [checked, setChecked] = useState<null | boolean>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [done, setDone] = useState(false);
  const started = useRef(Date.now());
  const item = items[i];

  const check = () => {
    if (!answer || checked !== null) return;
    const ok = isCorrect(item, answer);
    setChecked(ok);
    setResults((r) => [...r, ...itemWordIds(item).map((id) => ({ id, correct: ok }))]);
  };
  const next = () => {
    if (i + 1 < items.length) { setI(i + 1); setAnswer(null); setChecked(null); return; }
    setDone(true);
  };

  // Enter checks, then continues.
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || (e.target as HTMLElement)?.closest('button, input, textarea')) return;
      if (checked === null) check(); else next();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  if (done) {
    const minutes = Math.max(1, Math.round((Date.now() - started.current) / 60000));
    const acc = items.length ? Math.round((results.filter((r) => r.correct).length / Math.max(1, results.length)) * 100) : 100;
    return <Complete title={title} accuracy={acc} newWords={newWords} minutes={minutes} onContinue={() => { onFinish(results, minutes); toast('Lesson saved. See you tomorrow.'); nav('/'); }} />;
  }

  const answerEntry = entry(itemWordIds(item)[0]);
  const props = { onAnswer: setAnswer, checked: checked !== null };
  return (
    <div className="lesson">
      <div className="lesson__top">
        <button className="icon-btn" aria-label="Close lesson" onClick={() => nav(-1)}><Icon name="close" size={24} stroke={2.2} /></button>
        <ProgressBar value={(i + (checked !== null ? 1 : 0)) / items.length} label="Lesson progress" />
        <span className="t-mono" style={{ whiteSpace: 'nowrap' }}>{title} · {i + 1} of {items.length}</span>
      </div>
      <div className="lesson__body" key={item.id}>
        {item.type === 'picture' && <PickPicture item={item} {...props} />}
        {item.type === 'match' && <MatchPairs item={item} {...props} />}
        {item.type === 'build' && <BuildSentence item={item} {...props} />}
        {item.type === 'tone' && <TonePick item={item} {...props} />}
        {item.type === 'choose' && <ListenChoose item={item} {...props} />}
        {item.type === 'repeat' && <ListenRepeat item={item} {...props} />}
      </div>
      {checked === null ? (
        <div className="lesson__foot">
          <div className="lesson__foot-inner">
            <button className="btn btn--secondary btn--block-mobile" onClick={() => { setResults((r) => [...r, ...itemWordIds(item).map((id) => ({ id, correct: false }))]); next(); }}>Skip</button>
            <button className="btn btn--primary btn--block-mobile" style={{ minWidth: 220 }} disabled={!answer} onClick={check}>Check</button>
          </div>
        </div>
      ) : (
        <div className={`feedback feedback--${checked ? 'ok' : 'no'}`} role="status">
          <div className="lesson__foot-inner">
            {checked ? (
              <div className="row">
                <span className="play play--green" style={{ width: 40, height: 40, boxShadow: 'none' }}><Icon name="check" size={22} stroke={3} /></span>
                <div><div className="t-h2" style={{ color: 'var(--grnTx)' }}>{OK_LINES[i % OK_LINES.length]}</div><div>{item.type === 'repeat' ? 'You said that beautifully.' : 'You heard that right.'}</div></div>
              </div>
            ) : (
              <div className="stack" style={{ gap: 10 }}>
                <div className="row">
                  <span className="play" style={{ width: 40, height: 40, background: 'var(--redBtn)', color: 'var(--onRed)' }}><Icon name="redo" size={20} stroke={3} /></span>
                  <div className="t-h2" style={{ color: 'var(--redTx)', fontSize: 21 }}>Almost. Here's how it sounds.</div>
                </div>
                {answerEntry && (
                  <div className="row card" style={{ padding: 12, borderRadius: 16, boxShadow: 'none' }}>
                    <PlayButton audio={answerEntry.audio} tones={answerEntry.tones} label="Play the correct answer" size={44} variant="soft" />
                    <div><div className="berom" style={{ fontSize: 20 }}>{answerEntry.spelling}</div><div className="t-small">{correctText(item, answerEntry.gloss[0])}</div></div>
                  </div>
                )}
              </div>
            )}
            <button className={`btn ${checked ? 'btn--green' : 'btn--red'} btn--block-mobile`} style={{ minWidth: 220 }} onClick={next} autoFocus>Continue</button>
          </div>
        </div>
      )}
    </div>
  );
}

function correctText(item: ExerciseItem, gloss: string) {
  if (item.type === 'tone') return `${gloss} · the pattern is highlighted above`;
  if (item.type === 'build') return item.prompt;
  return gloss;
}

function Complete({ title, accuracy, newWords, minutes, onContinue }: { title: string; accuracy: number; newWords: number; minutes: number; onContinue: () => void }) {
  const shapes = Array.from({ length: 12 }, (_, k) => {
    const a = (k / 12) * Math.PI * 2, r = 84 + (k % 3) * 12;
    return { left: 100 + r * Math.cos(a) - 7, top: 100 + r * Math.sin(a) - 7, bg: ['var(--gold)', 'var(--lat)', 'var(--grn)'][k % 3], round: k % 2 === 1, delay: k * 40 };
  });
  return (
    <div className="page center" style={{ alignItems: 'center', maxWidth: 560, paddingTop: 32 }}>
      <div className="burst" aria-hidden="true">
        {shapes.map((s, k) => <i key={k} style={{ left: s.left, top: s.top, background: s.bg, borderRadius: s.round ? '50%' : 0, transform: s.round ? undefined : 'rotate(45deg)', animationDelay: `${s.delay}ms` }} />)}
        <div style={{ position: 'absolute', left: 44, top: 44, width: 112, height: 112, borderRadius: '50%', background: 'var(--gold)', color: '#1F1B18', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 0 #B8862A' }}><Icon name="star" size={48} filled /></div>
      </div>
      <h1 className="t-display" style={{ fontSize: 32 }}>{title === 'Review' ? 'Review complete' : 'Lesson complete'}</h1>
      <p className="muted">You did the work. Keep going tomorrow.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, width: '100%' }}>
        {[[`${accuracy}%`, 'Accuracy', 'var(--grnTx)'], [String(newWords), 'New words', 'var(--latTx)'], [`${minutes} min`, 'Time', 'var(--tx)']].map(([v, l, c]) => (
          <div key={l} className="card" style={{ padding: '14px 8px' }}><div style={{ font: '600 24px var(--serif)', color: c }}>{v}</div><div className="t-caption">{l}</div></div>
        ))}
      </div>
      <button className="btn btn--primary btn--block" onClick={onContinue} autoFocus>Continue</button>
    </div>
  );
}
