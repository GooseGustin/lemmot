import { Link, useSearchParams } from 'react-router-dom';
import type { LexiconEntry } from '@/content/types';
import { useContent } from '@/content/ContentProvider';
import { isDictionaryEntry, searchLexicon } from '@/lib/text';
import { summary, useProgress } from '@/lib/progress';
import { PlayButton } from '@/components/Audio';
import { Icon } from '@/components/Icon';
import { toast } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { LearnTabs } from './Learn';

export function wordStatus(id: string, p: ReturnType<typeof useProgress>, due: Set<string>) {
  const c = p.cards[id];
  if (!c) return { label: 'New', cls: 'chip--outline' };
  if (due.has(id)) return { label: 'Due for review', cls: 'chip--gold' };
  return c.reps >= 2 ? { label: 'Known', cls: 'chip--green' } : { label: 'Learning', cls: 'chip--lat' };
}

function Row({ e, due }: { e: LexiconEntry; due: Set<string> }) {
  const p = useProgress();
  const st = wordStatus(e.id, p, due);
  return (
    <div className="word-row">
      <PlayButton audio={e.audio} tones={e.tones} label={`Play ${e.gloss[0]}`} size={40} variant="soft" />
      <Link to={`/words/${e.id}`} className="word-row__open">
        <span className="grow"><span className="berom" style={{ fontSize: 18, display: 'block' }}>{e.spelling}</span><span className="t-small">{e.gloss[0]} · {e.pos}</span></span>
        <span className={`chip ${st.cls}`} style={{ height: 26, fontSize: 12 }}>{st.label}</span>
        <span className="muted"><Icon name="right" size={18} /></span>
      </Link>
    </div>
  );
}

export function Words() {
  const { bundle } = useContent();
  const p = useProgress();
  const due = new Set(summary(p).dueIds);
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const words = bundle.lexicon.filter(isDictionaryEntry);
  const mine = words.filter((e) => p.cards[e.id]);
  const results = q ? searchLexicon(bundle.lexicon, q) : [];

  const ask = async () => {
    if (supabase) await supabase.from('word_requests').insert({ query: q });
    toast('Request sent. A fluent speaker will add it.');
  };

  return (
    <div className="page">
      <h1 className="t-h1">Words</h1>
      <LearnTabs />
      <label className="search">
        <Icon name="search" size={20} />
        <span className="sr-only">Search the dictionary</span>
        <input type="search" autoComplete="off" placeholder="Search in English or Berom" value={q} onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })} />
        {/* Voice search needs Berom speech recognition (content-inventory §5.3). */}
        <button className="play play--soft" style={{ width: 40, height: 40, borderRadius: 12 }} aria-label="Search by voice" onClick={() => toast('Voice search arrives once Berom speech recognition is trained.')}><Icon name="mic" size={20} /></button>
      </label>

      {!q && (
        <>
          <p className="t-caption">No need for tone marks: typing <strong>a</strong> also finds à, á and â.</p>
          <div className="row" style={{ justifyContent: 'space-between' }}><h2 className="t-h2" style={{ fontSize: 19 }}>Your words</h2><span className="t-mono">{mine.length}</span></div>
          <div className="card" style={{ padding: '2px 16px' }}>{mine.length ? mine.map((e) => <Row key={e.id} e={e} due={due} />) : <p className="t-small" style={{ padding: '14px 0' }}>Words from your lessons appear here.</p>}</div>
          <div className="row" style={{ justifyContent: 'space-between' }}><h2 className="t-h2" style={{ fontSize: 19 }}>All words</h2><span className="t-mono">{words.length} so far</span></div>
          <div className="card" style={{ padding: '2px 16px' }}>{words.map((e) => <Row key={e.id} e={e} due={due} />)}</div>
        </>
      )}
      {q && results.length > 0 && (
        <>
          <p className="t-mono">{results.length} word{results.length === 1 ? '' : 's'} for “{q}”</p>
          <div className="card" style={{ padding: '2px 16px' }}>{results.map((e) => <Row key={e.id} e={e} due={due} />)}</div>
        </>
      )}
      {q && results.length === 0 && (
        <div className="card stack" style={{ alignItems: 'center', textAlign: 'center', padding: 24 }}>
          <span className="play" style={{ width: 72, height: 72, background: 'var(--goldBg)', color: 'var(--tx)' }}><Icon name="book" size={32} /></span>
          <h2 className="t-h2" style={{ fontSize: 20 }}>No word for “{q}” yet</h2>
          <p className="t-small" style={{ maxWidth: 320 }}>The dictionary grows as speakers add words. Ask, and a fluent speaker will record it.</p>
          <button className="btn btn--primary" onClick={ask}>Ask a speaker to add it</button>
        </div>
      )}
    </div>
  );
}
