import { Link } from 'react-router-dom';
import { useContent } from '@/content/ContentProvider';
import { summary, useProgress } from '@/lib/progress';
import { PlayButton } from '@/components/Audio';
import { Icon } from '@/components/Icon';
import { OfflineBanner, Ring, UnitArt } from '@/components/ui';

/** A calm to-do list with one clear first step. */
export function Today() {
  const { bundle } = useContent();
  const p = useProgress();
  const s = summary(p);
  const next = bundle.lessons.find((l) => l.items.length > 0 && !p.completedLessons.includes(l.id));
  const unit = next && bundle.units.find((u) => u.id === next.unitId);
  const unitDone = unit ? unit.lessonIds.filter((id) => p.completedLessons.includes(id)).length : 0;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="page page--wide">
      <OfflineBanner />
      <div className="cols">
        <div className="cols__main">
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className="row">
              <PlayButton label="Hear the greeting" tones={['H', 'M', 'L']} variant="soft" size={48} />
              <div><div className="berom berom--inline">[Berom: {greeting.toLowerCase()}]</div><div className="muted">{greeting}</div></div>
            </div>
            <div className="chip chip--sunk" style={{ height: 36 }} aria-label={`${s.streak} day streak, ${s.freezes} freezes ready`}>
              <span style={{ color: 'var(--lat)' }}><Icon name="flame" size={18} filled /></span>{s.streak}
              <span style={{ width: 1, height: 16, background: 'var(--line2)' }} />
              <span style={{ color: 'var(--ind)' }}><Icon name="freeze" size={16} /></span><span className="muted" style={{ fontWeight: 500 }}>{s.freezes} freeze</span>
            </div>
          </div>

          {s.due > 0 ? (
            <section className="card stack" aria-label="Review">
              <div><h2 className="t-h2">Review</h2><div className="t-small">{s.due} card{s.due === 1 ? '' : 's'} due · about {Math.max(1, Math.round(s.due / 4))} min</div></div>
              <Link to="/review" className="btn btn--primary btn--block-mobile" style={{ alignSelf: 'flex-start' }}>Review now</Link>
            </section>
          ) : (
            <section className="card row" aria-label="Review">
              <span className="play" style={{ width: 44, height: 44, background: 'var(--grnBg)', color: 'var(--grnTx)' }}><Icon name="check" size={22} stroke={3} /></span>
              <div><h2 className="t-h2" style={{ fontSize: 19 }}>{Object.keys(p.cards).length ? 'Review done for today' : 'No reviews yet'}</h2><div className="t-small">{Object.keys(p.cards).length ? 'Next cards are due tomorrow.' : 'Words from your lessons come back here to practise.'}</div></div>
            </section>
          )}

          {next && unit && (
            <Link to={`/lesson/${next.id}`} className="card row" style={{ textDecoration: 'none', color: 'var(--tx)', padding: 16 }}>
              <UnitArt />
              <div className="grow">
                <div className="t-small">Continue · Unit {unit.order} · {unit.title}</div>
                <div style={{ font: '600 17px/1.35 var(--sans)' }}>{next.title}</div>
                <div className="t-caption">Lesson {next.order} of {unit.lessonIds.length} · about {next.minutes} min</div>
              </div>
              <Ring value={unitDone / unit.lessonIds.length} label="Unit progress">{unitDone}/{unit.lessonIds.length}</Ring>
            </Link>
          )}

          <section className="card row" style={{ padding: '18px 20px' }}>
            <div className="grow"><div className="t-small">Words you've met</div><div style={{ font: '600 32px var(--serif)' }}>{s.wordsLearning}</div></div>
            <div className="t-small" style={{ textAlign: 'right' }}>{s.wordsKnown} known well</div>
          </section>
        </div>

        <aside className="cols__side" aria-label="Your day">
          <div className="card row">
            <Ring value={s.minutesToday / p.goalMin} size={84} stroke={8} color="var(--gold)" label="Daily goal progress"><span style={{ fontSize: 14 }}>{s.minutesToday}/{p.goalMin}</span></Ring>
            <div><div className="t-label">Daily goal</div><div style={{ font: '600 19px var(--serif)' }}>{s.minutesToday} of {p.goalMin} min</div><div className="t-caption">{s.goalMet ? 'Goal met. Lovely work.' : 'One lesson will get you there.'}</div></div>
          </div>
          <div className="card stack">
            <div className="row" style={{ gap: 8 }}><span style={{ color: 'var(--lat)' }}><Icon name="flame" size={22} filled /></span><span style={{ font: '600 22px var(--serif)' }}>{s.streak} day{s.streak === 1 ? '' : 's'}</span></div>
            <div className="t-small">{s.freezes} freeze{s.freezes === 1 ? '' : 's'} ready. A missed day won't break your streak.</div>
          </div>
        </aside>
      </div>
    </div>
  );
}
