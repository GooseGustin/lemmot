import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { TONES } from '@/content/types';
import { useContent } from '@/content/ContentProvider';
import { contourPath, toneNames, writtenSyllables } from '@/lib/text';
import { play } from '@/lib/audio';
import { progress, summary, useProgress } from '@/lib/progress';
import { PlayButton, SlowButton, tonePeaks } from '@/components/Audio';
import { Icon } from '@/components/Icon';
import { Picture } from '@/components/Picture';
import { BackLink, toast } from '@/components/ui';
import { RecordPanel } from '@/features/lesson/RecordPanel';
import { wordStatus } from './Words';

/** Dictionary entry: audio first, then spelling with tone, speaker, examples, practice. */
export function Entry() {
  const { id } = useParams();
  const nav = useNavigate();
  const { entry, bundle } = useContent();
  const p = useProgress();
  const e = id ? entry(id) : undefined;
  const [syl, setSyl] = useState<number | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  if (!e || e.restricted) return <div className="page"><BackLink onClick={() => nav(-1)} label="Back" /><p>This word isn't in the dictionary yet.</p></div>;

  const st = wordStatus(e.id, p, new Set(summary(p).dueIds));
  const written = writtenSyllables(e);
  const speaker = bundle.speakers.find((s) => s.id === e.audio?.speakerId) ?? bundle.speakers[0];
  const inReview = !!p.cards[e.id];

  const spell = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    e.tones.forEach((_, k) => timers.current.push(setTimeout(() => { setSyl(k); play(e.audio, { tones: e.tones, syllable: k }); }, k * 700)));
    timers.current.push(setTimeout(() => setSyl(null), e.tones.length * 700 + 400));
  };

  return (
    <div className="page page--wide">
      <BackLink onClick={() => nav(-1)} label="Back" />
      <div className="cols" style={{ flexWrap: 'wrap' }}>
        <div className="cols__main" style={{ flex: '3 1 440px' }}>
          <div className="row">
            <PlayButton audio={e.audio} tones={e.tones} label="Play the word" size={64} />
            <div className="grow"><div className="berom entry-word" style={{ fontSize: 36, lineHeight: 1.5 }}>{e.spelling}</div><div style={{ font: '500 19px var(--sans)' }}>{e.gloss.join(', ')}</div></div>
            <SlowButton audio={e.audio} tones={e.tones} />
          </div>
          <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
            <span className="chip chip--sunk" style={{ fontWeight: 500 }}>{e.pos}</span>
            <span className="chip chip--outline">{e.category}</span>
            <span className={`chip ${st.cls}`}>{st.label}</span>
          </div>
          <div>
            {inReview
              ? <button className="btn btn--secondary btn--sm" style={{ borderColor: 'var(--grn)', color: 'var(--grnTx)', background: 'var(--grnBg)', boxShadow: 'none' }} onClick={() => { progress.toggleReview(e.id); toast('Removed from review.'); }}><Icon name="check" size={18} stroke={3} />In your review</button>
              : <button className="btn btn--primary btn--sm" onClick={() => { progress.toggleReview(e.id); toast('Added to your review.'); }}><Icon name="plus" size={18} stroke={2.6} />Add to review</button>}
          </div>

          <section className="card stack" aria-label="Spelling with tone">
            <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}><h2 className="t-h2" style={{ fontSize: 19 }}>Spelling with tone</h2><span className="t-mono">{e.tones.length} syllable{e.tones.length === 1 ? '' : 's'} · {toneNames(e.tones)}</span></div>
            <div><div className="t-mono">WRITTEN</div><div className="berom" style={{ fontSize: 34 }}>{e.spelling}</div></div>
            <div className="row" style={{ flexWrap: 'wrap', gap: 10 }}>
              {written.map((w, k) => (
                <div key={k} className="syl" data-on={syl === k}>
                  <span className="t-mono" style={{ fontSize: 11 }}>Syllable {k + 1}</span>
                  <span className="berom" style={{ fontSize: 30, lineHeight: 1.5 }}>{w}</span>
                  <span style={{ font: '600 13px var(--sans)', color: 'var(--latTx)' }}>{TONES[e.tones[k]].name}</span>
                </div>
              ))}
            </div>
            <div className="row card card--flat" style={{ padding: '10px 12px' }}>
              <span className="t-mono">PITCH</span>
              <svg role="img" aria-label={`Tone contour: ${toneNames(e.tones)}`} width={e.tones.length * 56} height="32" viewBox={`0 0 ${e.tones.length * 56} 32`} fill="none" stroke="var(--lat)" strokeWidth="4" strokeLinecap="round"><path d={contourPath(e.tones)} /></svg>
            </div>
            <div className="row" style={{ flexWrap: 'wrap' }}>
              <button className="btn btn--secondary btn--sm" onClick={spell}><Icon name="play" size={16} />{syl === null ? 'Spell it slowly' : 'Spelling…'}</button>
              <span className="t-caption">Plays one syllable at a time.</span>
            </div>
            <div className="row" style={{ flexWrap: 'wrap', gap: 14, paddingTop: 10, borderTop: '1px solid var(--line)' }}>
              <span className="t-label">Tone marks</span>
              {(['H', 'M', 'L', 'F', 'R'] as const).map((t) => <span key={t} className="t-small"><span className="berom" style={{ fontSize: 18, color: 'var(--tx)' }}>{('a' + TONES[t].mark).normalize('NFC')}</span> {TONES[t].name}</span>)}
            </div>
            <p className="t-caption">Marks shown are placeholders. Final spelling follows the orthography approved by the community council.</p>
          </section>

          <section className="card stack" aria-label="Practise saying it">
            <h2 className="t-h2" style={{ fontSize: 19 }}>Practise saying it</h2>
            <RecordPanel tones={e.tones} reference={tonePeaks(e.tones)} onDone={() => {}} />
          </section>
        </div>

        <div className="stack" style={{ flex: '2 1 300px', gap: 16 }}>
          {e.picture && <div className="card row" style={{ justifyContent: 'center' }}><Picture id={e.picture} size={120} /></div>}
          <section className="card stack" aria-label="Spoken by">
            <h2 className="t-h2" style={{ fontSize: 19 }}>Spoken by</h2>
            <div className="row">
              <PlayButton audio={e.audio} tones={e.tones} label={`Play ${speaker?.role ?? 'speaker'}`} size={40} variant="soft" />
              <div className="grow"><div style={{ fontWeight: 600 }}>{speaker?.credit === 'anonymous' ? speaker.role : speaker?.name}</div><div className="t-small">{speaker?.role} · {speaker?.dialectArea}</div></div>
            </div>
          </section>
          {e.examples.length > 0 && (
            <section className="card stack" aria-label="In use">
              <h2 className="t-h2" style={{ fontSize: 19 }}>In use</h2>
              {e.examples.map((x, k) => (
                <div key={k} className="row" style={{ alignItems: 'flex-start' }}>
                  <PlayButton audio={x.audio} tones={e.tones} label="Play example" size={40} variant="soft" />
                  <div><div className="berom" style={{ fontSize: 18 }}>{x.berom}</div><div>{x.english}</div>
                    {x.source?.kind === 'lesson' && <Link to={`/lesson/${x.source.lessonId}`} className="t-small" style={{ color: 'var(--latTx)', fontWeight: 600 }}>From a lesson →</Link>}
                  </div>
                </div>
              ))}
            </section>
          )}
          {e.related.length > 0 && (
            <section className="card stack" aria-label="Related words">
              <h2 className="t-h2" style={{ fontSize: 19 }}>Related words</h2>
              <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
                {e.related.map((r) => entry(r)).filter(Boolean).map((r) => <Link key={r!.id} to={`/words/${r!.id}`} className="chip chip--outline" style={{ height: 40, color: 'var(--tx)' }}>{r!.gloss[0]}</Link>)}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
