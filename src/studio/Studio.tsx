import { useEffect } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useContent } from '@/content/ContentProvider';
import { hasBackend } from '@/lib/supabase';
import { Icon } from '@/components/Icon';
import { studio, useStudioLexicon } from './store';

/** Content tools for the language team: lexicon editing and recording. */
export function Studio() {
  const { bundle } = useContent();
  useEffect(() => { void studio.init(bundle.lexicon); }, [bundle]);
  return (
    <div>
      <header style={{ background: 'var(--surf)', borderBottom: '1px solid var(--line)' }}>
        <div className="studio" style={{ padding: '14px 24px', flexDirection: 'row', alignItems: 'center', gap: 20 }}>
          <Link to="/studio" className="row" style={{ textDecoration: 'none', color: 'var(--tx)', font: '600 20px var(--serif)', gap: 10 }}><span className="diamond" />Lemmot Studio</Link>
          <nav className="seg" style={{ width: 380 }} aria-label="Studio">
            <NavLink to="/studio/lexicon">Word list</NavLink>
            <NavLink to="/studio/record">Recording station</NavLink>
          </nav>
          <div className="grow" />
          <span className={`chip ${hasBackend ? 'chip--green' : 'chip--gold'}`}>{hasBackend ? 'Saving to Supabase' : 'Saving in this browser only'}</span>
          <Link to="/" className="link-btn">Open app <Icon name="right" size={16} /></Link>
        </div>
      </header>
      <Outlet />
    </div>
  );
}

export function StudioHome() {
  const all = useStudioLexicon();
  const count = (s: string) => all.filter((e) => e.status === s).length;
  return (
    <div className="studio">
      <h1 className="t-h1">Content progress</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
        {[['Words and phrases', all.length, 'about 150 for launch'], ['Draft', count('draft'), 'written, not recorded'], ['Recorded', count('recorded'), 'waiting for approval'], ['Approved', count('approved'), 'live in the app']].map(([l, n, sub]) => (
          <div key={l} className="card stack" style={{ gap: 4 }}><div className="t-label">{l}</div><div style={{ font: '600 40px var(--serif)' }}>{n}</div><div className="t-caption">{sub}</div></div>
        ))}
      </div>
      <div className="grid2">
        <Link to="/studio/lexicon" className="card stack" style={{ textDecoration: 'none', color: 'var(--tx)' }}><h2 className="t-h2">Word list</h2><p className="t-small">Add and edit words: spelling, syllables, tone per syllable, meanings, category. Every lesson and dictionary entry draws from here.</p></Link>
        <Link to="/studio/record" className="card stack" style={{ textDecoration: 'none', color: 'var(--tx)' }}><h2 className="t-h2">Recording station</h2><p className="t-small">A speaker works through the list: three takes each, pick the best. Files are trimmed, named and saved as archive-quality WAV.</p></Link>
      </div>
      {!hasBackend && <div className="banner banner--gold">No database connected yet. Work is kept in this browser; use Export on the word list to back it up. Add Supabase keys to .env.local to share work across the team.</div>}
    </div>
  );
}
