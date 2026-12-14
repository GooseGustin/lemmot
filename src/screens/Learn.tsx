import { Link, NavLink } from 'react-router-dom';
import { useContent } from '@/content/ContentProvider';
import { summary, useProgress } from '@/lib/progress';
import { Icon } from '@/components/Icon';
import { OfflineBanner, UnitArt } from '@/components/ui';

export function LearnTabs() {
  return (
    <nav className="seg" aria-label="Learn">
      <NavLink to="/learn" end><Icon name="map" size={18} />Path</NavLink>
      <NavLink to="/learn/words"><Icon name="book" size={18} />Words</NavLink>
    </nav>
  );
}

const ZIG = [0, 56, 80, 56, 0, -56, -80, -56];

export function Learn() {
  const { bundle } = useContent();
  const p = useProgress();
  const due = new Set(summary(p).dueIds);
  const playable = bundle.lessons.filter((l) => l.items.length > 0);
  const current = playable.find((l) => !p.completedLessons.includes(l.id));
  const currentUnit = bundle.units.find((u) => u.id === current?.unitId);
  let z = 0;

  return (
    <div className="page">
      <OfflineBanner />
      <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <div><div className="t-mono">YOU ARE HERE</div><h1 className="t-h1">{currentUnit ? `Unit ${currentUnit.order} · ${currentUnit.title}` : 'All caught up'}</h1></div>
      </div>
      <LearnTabs />
      {bundle.units.map((u) => {
        const lessons = u.lessonIds.map((id) => bundle.lessons.find((l) => l.id === id)!).filter(Boolean);
        const doneCount = lessons.filter((l) => p.completedLessons.includes(l.id)).length;
        const unitLocked = lessons.every((l) => l.items.length === 0);
        return (
          <section key={u.id} className="stack" aria-label={`Unit ${u.order}: ${u.title}`} style={{ alignItems: 'center' }}>
            <div className="unit-banner" style={{ background: unitLocked ? 'var(--sunk)' : doneCount === lessons.length ? 'var(--grnBg)' : 'var(--latBg)' }}>
              <div className="grow stack" style={{ gap: 4 }}>
                <div className="t-mono">UNIT {u.order}</div>
                <h2 className="t-h2" style={{ color: unitLocked ? 'var(--tx2)' : undefined }}>{u.title}</h2>
                <div className="t-small">{unitLocked ? 'Coming soon' : `${doneCount} of ${lessons.length} lessons · ${u.description}`}</div>
              </div>
              {unitLocked ? <span className="play" style={{ width: 64, height: 64, borderRadius: 16, background: 'var(--bg)', color: 'var(--tx2)' }}><Icon name="lock" size={24} /></span> : <UnitArt size={64} />}
            </div>
            {!unitLocked && (
              <div className="path">
                {lessons.map((l) => {
                  const dx = ZIG[z++ % ZIG.length];
                  const done = p.completedLessons.includes(l.id);
                  const isCurrent = current?.id === l.id;
                  const needsReview = done && l.newWords.some((w) => due.has(w));
                  const locked = !done && !isCurrent;
                  const label = `Lesson ${l.order}, ${l.title}, ${done ? 'complete' : isCurrent ? 'start' : 'locked'}${needsReview ? ', review needed' : ''}`;
                  return (
                    <div key={l.id} className="stack" style={{ alignItems: 'center', gap: 10, transform: `translateX(${dx}px)` }}>
                      {isCurrent && <div className="chip" style={{ background: 'var(--surf)', boxShadow: 'var(--shadow)', color: 'var(--latTx)' }}>Start · {l.title}</div>}
                      {locked ? (
                        <span className="node node--locked" role="img" aria-label={label}><Icon name="lock" size={26} /></span>
                      ) : (
                        <Link to={`/lesson/${l.id}`} className={`node ${done ? 'node--done' : 'node--current'}`} aria-label={label}>
                          <Icon name={done ? 'check' : 'star'} size={30} stroke={done ? 3 : 1.5} filled={!done} />
                          {needsReview && <span className="node__dot" />}
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
