import { progress, summary, useProgress, type Progress } from '@/lib/progress';
import { Icon } from '@/components/Icon';
import { Ring, Switch } from '@/components/ui';

export function Me() {
  const p = useProgress();
  const s = summary(p);
  const set = <K extends keyof Progress['settings']>(k: K) => (v: Progress['settings'][K]) => progress.setSetting(k, v);
  return (
    <div className="page">
      <div className="row">
        <span aria-hidden="true" className="play" style={{ width: 64, height: 64, background: 'var(--latBg)', gap: 4 }}><span className="diamond" /><span style={{ width: 12, height: 12, borderRadius: 6, background: 'var(--lat)' }} /></span>
        <div><h1 className="t-h1">[Your name]</h1><span className="chip chip--sunk" style={{ fontWeight: 500 }}>{p.goalMin} minutes a day</span></div>
      </div>
      <div className="grid2">
        <div className="card stack"><div className="t-label">Words you've met</div><div style={{ font: '600 40px/1.1 var(--serif)' }}>{s.wordsLearning}</div><div className="t-small">{s.wordsKnown} known well</div></div>
        <div className="card row"><Ring value={s.minutesToday / p.goalMin} size={72} stroke={7} color="var(--gold)" label="Today">{s.minutesToday}m</Ring><div><div className="t-label">Streak</div><div style={{ font: '600 22px var(--serif)' }}>{s.streak} days</div><div className="t-caption">{s.freezes} freeze ready</div></div></div>
      </div>
      <h2 className="t-h2" style={{ fontSize: 19 }}>Settings</h2>
      <div className="card" style={{ padding: '4px 16px' }}>
        <div className="setting"><Icon name="flame" size={22} /><div className="grow"><div>Daily goal</div><div className="t-caption">Missing a day is fine</div></div>
          <select className="field" style={{ width: 120, height: 44 }} value={p.goalMin} onChange={(e) => progress.setGoal(Number(e.target.value) as Progress['goalMin'])} aria-label="Daily goal">
            <option value={5}>5 min</option><option value={10}>10 min</option><option value={15}>15 min</option>
          </select></div>
        <div className="setting"><Icon name="star" size={22} /><div className="grow"><div>Dark mode</div><div className="t-caption">Easier on the eyes at night</div></div><Switch checked={p.settings.dark} onChange={set('dark')} label="Dark mode" /></div>
        <div className="setting"><Icon name="download" size={22} /><div className="grow"><div>Data saver</div><div className="t-caption">Posters first, tap to play clips</div></div><Switch checked={p.settings.dataSaver} onChange={set('dataSaver')} label="Data saver" /></div>
        <div className="setting"><Icon name="watch" size={22} /><div className="grow"><div>Reduce motion</div><div className="t-caption">Fades instead of movement</div></div><Switch checked={p.settings.reduceMotion} onChange={set('reduceMotion')} label="Reduce motion" /></div>
      </div>
      <button className="btn btn--ghost" style={{ alignSelf: 'flex-start', color: 'var(--redTx)' }} onClick={() => { if (confirm('Reset all progress on this device?')) progress.reset(); }}>Reset progress on this device</button>
    </div>
  );
}
