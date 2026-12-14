import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Icon, type IconName } from './Icon';
import { summary, useProgress } from '@/lib/progress';

const NAV: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Today', icon: 'home' },
  { to: '/learn', label: 'Learn', icon: 'book' },
  { to: '/watch', label: 'Watch', icon: 'watch' },
  { to: '/speak', label: 'Speak', icon: 'mic' },
  { to: '/me', label: 'Me', icon: 'me' }
];

const isActive = (to: string, path: string) => (to === '/' ? path === '/' : path.startsWith(to) || (to === '/learn' && path.startsWith('/words')));

/** Sidebar on desktop, bottom tab bar on phones (same five sections). */
export function AppShell() {
  const { pathname } = useLocation();
  const p = useProgress();
  const s = summary(p);
  return (
    <div className="shell">
      <nav className="sidebar" aria-label="Main">
        <NavLink to="/" className="sidebar__brand"><span className="diamond" />Lemmot</NavLink>
        <SidebarSearch />
        {NAV.map((n) => {
          const on = isActive(n.to, pathname);
          return (
            <NavLink key={n.to} to={n.to} className="sidebar__link" aria-current={on ? 'page' : undefined}>
              <Icon name={n.icon} size={22} filled={on && n.icon !== 'watch'} />{n.label}
            </NavLink>
          );
        })}
        <div className="sidebar__foot">
          <div className="row" style={{ gap: 8, font: '600 15px var(--sans)' }}><span style={{ color: 'var(--lat)' }}><Icon name="flame" size={18} filled /></span>{s.streak} day{s.streak === 1 ? '' : 's'}</div>
          <div className="t-caption">{s.freezes} freeze{s.freezes === 1 ? '' : 's'} ready · {p.goalMin} min a day</div>
        </div>
      </nav>
      <div className="shell__main">
        <main id="main" style={{ flex: 1 }}><Outlet /></main>
        <nav className="tabbar" aria-label="Main">
          {NAV.map((n) => {
            const on = isActive(n.to, pathname);
            return (
              <NavLink key={n.to} to={n.to} className="tabbar__link" aria-current={on ? 'page' : undefined}>
                <Icon name={n.icon} size={24} filled={on && n.icon !== 'watch'} />{n.label}
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

function SidebarSearch() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  useEffect(() => setQ(params.get('q') ?? ''), [params]);
  return (
    <form role="search" style={{ padding: '0 0 12px' }} onSubmit={(e) => e.preventDefault()}>
      <label className="search" style={{ height: 44 }}>
        <Icon name="search" size={18} />
        <span className="sr-only">Search words</span>
        <input type="search" placeholder="Search words" value={q} onChange={(e) => { setQ(e.target.value); nav(`/learn/words?q=${encodeURIComponent(e.target.value)}`, { replace: true }); }} />
      </label>
    </form>
  );
}
