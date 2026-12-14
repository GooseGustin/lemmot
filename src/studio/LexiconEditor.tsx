import { useMemo, useState } from 'react';
import { TONES, type Category, type ContentStatus, type LexiconEntry, type PartOfSpeech, type Tone } from '@/content/types';
import { searchKey, writtenSyllables } from '@/lib/text';
import { PlayButton } from '@/components/Audio';
import { toast } from '@/components/ui';
import { studio, useStudioLexicon, validate } from './store';

const POS: PartOfSpeech[] = ['noun', 'verb', 'adjective', 'number', 'greeting', 'phrase', 'sentence', 'other'];
const CATS: Category[] = ['Greetings', 'Family', 'Counting', 'Market', 'Farming', 'Festivals', 'Everyday'];
const STATUS: ContentStatus[] = ['draft', 'recorded', 'approved'];
const blank = (): LexiconEntry => ({ id: '', spelling: '', syllables: ['a'], tones: ['M'], gloss: [''], pos: 'noun', category: 'Everyday', examples: [], related: [], restricted: false, status: 'draft' });
const list = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);

/** The master word list: one row per word, feeding lessons, review and the dictionary. */
export function LexiconEditor() {
  const all = useStudioLexicon();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<ContentStatus | 'all'>('all');
  const [edit, setEdit] = useState<LexiconEntry | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const rows = useMemo(() => all.filter((e) => (status === 'all' || e.status === status) && (!q || searchKey([e.id, e.spelling, ...e.gloss, e.category].join(' ')).includes(searchKey(q)))), [all, q, status]);

  const save = async () => {
    if (!edit) return;
    if (isNew && all.some((e) => e.id === edit.id)) return setErr('That ID is already used.');
    const e = await studio.save(edit);
    if (e) return setErr(e);
    setErr(null); setIsNew(false); toast('Saved.');
  };

  const importJson = async (f: File) => {
    try {
      const data = JSON.parse(await f.text()) as LexiconEntry[];
      const bad = data.map((d) => [d.id, validate(d, data)] as const).filter(([, m]) => m && !m.startsWith('An entry needs a recording'));
      if (bad.length) return setErr(`Import stopped: ${bad[0][0] || '(no id)'}: ${bad[0][1]}`);
      studio.replaceAll(data); toast(`Imported ${data.length} entries.`);
    } catch { setErr('That file is not a valid word-list export.'); }
  };
  const download = (name: string, text: string, type: string) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name; a.click(); URL.revokeObjectURL(a.href);
  };
  const csv = () => {
    const head = ['id', 'spelling', 'syllables', 'tones', 'gloss', 'pos', 'category', 'status', 'restricted', 'related', 'dialect_notes'];
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    return [head.join(','), ...all.map((e) => [e.id, e.spelling, e.syllables.join(' '), e.tones.join(' '), e.gloss.join('; '), e.pos, e.category, e.status, String(e.restricted), e.related.join(' '), e.dialectNotes ?? ''].map(esc).join(','))].join('\n');
  };

  return (
    <div className="studio">
      <div className="row" style={{ flexWrap: 'wrap' }}>
        <h1 className="t-h1 grow">Word list <span className="t-mono">{all.length} entries</span></h1>
        <button className="btn btn--secondary btn--sm" onClick={() => download('lemmot-lexicon.json', studio.exportJson(), 'application/json')}>Export JSON</button>
        <button className="btn btn--secondary btn--sm" onClick={() => download('lemmot-lexicon.csv', csv(), 'text/csv')}>Export CSV</button>
        <label className="btn btn--secondary btn--sm">Import JSON<input type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])} /></label>
        <button className="btn btn--primary btn--sm" onClick={() => { setEdit(blank()); setIsNew(true); setErr(null); }}>Add word</button>
      </div>
      <div className="row" style={{ flexWrap: 'wrap' }}>
        <label className="search grow" style={{ minWidth: 240 }}><span className="sr-only">Filter</span><input placeholder="Filter by id, spelling, meaning, category" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <select className="field" style={{ width: 180 }} value={status} onChange={(e) => setStatus(e.target.value as ContentStatus | 'all')} aria-label="Status">
          <option value="all">All statuses</option>{STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {err && <div className="banner" role="alert" style={{ background: 'var(--redBg)', color: 'var(--redTx)' }}>{err}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: edit ? 'minmax(0, 1.2fr) minmax(360px, 1fr)' : '1fr', gap: 20, alignItems: 'start' }}>
        <div className="card table-wrap" style={{ padding: 8 }}>
          <table className="table">
            <thead><tr><th>ID</th><th>Spelling</th><th>Tones</th><th>Meaning</th><th>Category</th><th>Status</th></tr></thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id} aria-selected={edit?.id === e.id} onClick={() => { setEdit(structuredClone(e)); setIsNew(false); setErr(null); }} style={{ cursor: 'pointer' }}>
                  <td className="t-mono">{e.id}{e.restricted && <span className="chip" style={{ marginLeft: 6, height: 20, fontSize: 11, background: 'var(--redBg)', color: 'var(--redTx)' }}>restricted</span>}</td>
                  <td className="berom" style={{ fontSize: 15 }}>{e.spelling}</td>
                  <td>{e.tones.join(' ')}</td>
                  <td>{e.gloss.join(', ')}</td>
                  <td>{e.category}</td>
                  <td><span className={`chip ${e.status === 'approved' ? 'chip--green' : e.status === 'recorded' ? 'chip--lat' : 'chip--outline'}`} style={{ height: 24 }}>{e.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <p className="t-small" style={{ padding: 16 }}>No words match.</p>}
        </div>

        {edit && (
          <form className="card stack" onSubmit={(ev) => { ev.preventDefault(); void save(); }} aria-label="Edit word">
            <div className="row"><h2 className="t-h2 grow" style={{ fontSize: 19 }}>{isNew ? 'New word' : edit.id}</h2><PlayButton audio={edit.audio} tones={edit.tones} label="Play" size={40} variant="soft" /></div>
            <div className="form-grid">
              <label>ID<input className="field" value={edit.id} disabled={!isNew} onChange={(e) => setEdit({ ...edit, id: e.target.value.toLowerCase() })} /></label>
              <label>Spelling (with tone marks)<input className="field berom" value={edit.spelling} onChange={(e) => setEdit({ ...edit, spelling: e.target.value.normalize('NFC') })} /></label>
              <label>Syllables (comma separated)<input className="field" value={edit.syllables.join(', ')} onChange={(e) => { const syllables = list(e.target.value); setEdit({ ...edit, syllables, tones: syllables.map((_, i) => edit.tones[i] ?? 'M') }); }} /></label>
              <label>English meanings (comma separated)<input className="field" value={edit.gloss.join(', ')} onChange={(e) => setEdit({ ...edit, gloss: list(e.target.value) })} /></label>
            </div>
            <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
              <legend style={{ font: '600 13px var(--sans)', marginBottom: 6 }}>Tone per syllable</legend>
              <div className="row" style={{ flexWrap: 'wrap' }}>
                {edit.syllables.map((s, i) => (
                  <label key={i} className="stack" style={{ gap: 4, alignItems: 'center' }}>
                    <span className="berom" style={{ fontSize: 22 }}>{writtenSyllables({ syllables: [s], tones: [edit.tones[i] ?? 'M'] })[0]}</span>
                    <select className="field" style={{ width: 120, height: 40 }} value={edit.tones[i]} onChange={(e) => setEdit({ ...edit, tones: edit.tones.map((t, k) => (k === i ? (e.target.value as Tone) : t)) })}>
                      {(Object.keys(TONES) as Tone[]).map((t) => <option key={t} value={t}>{TONES[t].name}</option>)}
                    </select>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="form-grid">
              <label>Part of speech<select className="field" value={edit.pos} onChange={(e) => setEdit({ ...edit, pos: e.target.value as PartOfSpeech })}>{POS.map((p) => <option key={p}>{p}</option>)}</select></label>
              <label>Category<select className="field" value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value as Category })}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
              <label>Picture (file or id)<input className="field" value={edit.picture ?? ''} onChange={(e) => setEdit({ ...edit, picture: e.target.value || undefined })} /></label>
              <label>Related word IDs<input className="field" value={edit.related.join(', ')} onChange={(e) => setEdit({ ...edit, related: list(e.target.value) })} /></label>
              <label>Status<select className="field" value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value as ContentStatus })}>{STATUS.map((s) => <option key={s}>{s}</option>)}</select></label>
              <label>Dialect notes<input className="field" value={edit.dialectNotes ?? ''} onChange={(e) => setEdit({ ...edit, dialectNotes: e.target.value || undefined })} /></label>
            </div>
            <label className="row" style={{ font: '500 15px var(--sans)' }}><input type="checkbox" checked={edit.restricted} onChange={(e) => setEdit({ ...edit, restricted: e.target.checked })} />Restricted (sacred or private: never shown, taught or used for training)</label>
            <div className="row">
              <button type="submit" className="btn btn--primary btn--sm">Save</button>
              <button type="button" className="btn btn--ghost" onClick={() => setEdit(null)}>Close</button>
              <div className="grow" />
              {!isNew && <button type="button" className="btn btn--ghost" style={{ color: 'var(--redTx)' }} onClick={async () => { if (confirm(`Delete ${edit.id}?`)) { await studio.remove(edit.id); setEdit(null); } }}>Delete</button>}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
