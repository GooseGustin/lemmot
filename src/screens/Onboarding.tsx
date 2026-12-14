import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { progress, type Progress } from '@/lib/progress';
import { PlayButton } from '@/components/Audio';
import { Icon } from '@/components/Icon';

const WHY = ['Reconnect with family', 'Learn from scratch', "I understand but can't speak", 'Teach my children', "I'm a fluent speaker who wants to help"];
const GOALS: [Progress['goalMin'], string, string][] = [[5, 'Casual', 'A few words a day'], [10, 'Regular', 'A short lesson and review'], [15, 'Serious', 'A lesson, review and a clip']];

/** v1 onboarding: Welcome → Why → Daily goal → Consent → Today. */
export function Onboarding() {
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [why, setWhy] = useState<number | null>(null);
  const [goal, setGoal] = useState<Progress['goalMin']>(10);
  const finish = () => { progress.finishOnboarding(why === null ? null : WHY[why], goal); nav('/', { replace: true }); };

  return (
    <div className="ob">
      <div className="ob__art" aria-hidden="true">
        <svg width="100%" height="100%" viewBox="0 0 720 900" preserveAspectRatio="xMidYMax slice">
          <rect width="720" height="900" fill="var(--goldBg)" />
          <circle cx="520" cy="250" r="64" fill="var(--gold)" />
          <path d="M0 560 L130 380 L245 500 L375 320 L530 520 L720 410 V900 H0z" fill="var(--lat)" opacity="0.9" />
          <path d="M0 700 L160 580 L330 680 L500 560 L720 660 V900 H0z" fill="var(--grn)" />
        </svg>
      </div>
      <div className="ob__panel">
        <div className="ob__inner">
          {step > 0 && (
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <button className="link-btn" style={{ color: 'var(--tx2)' }} onClick={() => setStep(step - 1)}><Icon name="left" size={20} />Back</button>
              <div className="row" style={{ gap: 6 }} aria-label={`Step ${step} of 3`}>
                {[1, 2, 3].map((d) => <span key={d} style={{ width: d === step ? 24 : 8, height: 8, borderRadius: 999, background: d <= step ? 'var(--lat)' : 'var(--line2)' }} />)}
              </div>
            </div>
          )}

          {step === 0 && (
            <>
              <h1 style={{ font: '600 48px/1.1 var(--serif)' }}>Lemmot</h1>
              <div className="row">
                <PlayButton label="Hear the greeting" tones={['H', 'M', 'L']} variant="soft" size={48} />
                <div><div className="berom" style={{ fontSize: 20 }}>[Berom: welcome]</div><div className="t-small">Welcome. You are among family.</div></div>
              </div>
              <p style={{ fontSize: 20 }}>Hear it. Speak it. Keep it alive.</p>
              <button className="btn btn--primary btn--block-mobile" onClick={() => setStep(1)}>Get started</button>
            </>
          )}

          {step === 1 && (
            <>
              <h1 className="t-h1">Why are you here?</h1>
              <p className="muted">This shapes your first lessons. Pick the one that fits best.</p>
              <div className="stack">
                {WHY.map((w, i) => (
                  <button key={w} className="opt" aria-pressed={why === i} style={{ minHeight: 64, padding: '14px 16px', display: 'flex', gap: 14, alignItems: 'center' }} onClick={() => setWhy(i)}>
                    <span style={{ width: 24, height: 24, borderRadius: '50%', border: why === i ? 'none' : '2px solid var(--line2)', background: why === i ? 'var(--lat)' : 'transparent', color: 'var(--onLat)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{why === i && <Icon name="check" size={14} stroke={3} />}</span>
                    {w}
                  </button>
                ))}
              </div>
              <button className="btn btn--primary btn--block-mobile" disabled={why === null} onClick={() => setStep(2)}>Continue</button>
            </>
          )}

          {step === 2 && (
            <>
              <h1 className="t-h1">Pick a daily goal</h1>
              <p className="muted">You can change it any time. Missing a day is fine: a streak freeze covers you.</p>
              <div className="stack">
                {GOALS.map(([m, t, d]) => (
                  <button key={m} className="opt" aria-pressed={goal === m} style={{ padding: '16px 18px', display: 'flex', gap: 14, alignItems: 'center' }} onClick={() => setGoal(m)}>
                    <span style={{ font: '600 26px var(--serif)', width: 92 }}>{m} min</span>
                    <span className="grow"><span style={{ display: 'block' }}>{t}</span><span className="t-small">{d}</span></span>
                  </button>
                ))}
              </div>
              <button className="btn btn--primary btn--block-mobile" onClick={() => setStep(3)}>Continue</button>
            </>
          )}

          {step === 3 && (
            <>
              <span style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--grnBg)', color: 'var(--grnTx)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="mic" size={32} /></span>
              <h1 className="t-h1">One thing before you start</h1>
              <div className="row"><PlayButton label="Listen to this" variant="soft" size={44} /><span className="t-small">Listen instead of reading</span></div>
              <div className="card stack">
                {['Lemmot may ask to record your voice in lessons and in Speak.', 'Sharing is always optional. Nothing leaves your device unless you say yes.', 'You can change your mind and withdraw recordings at any time.'].map((t) => (
                  <div key={t} className="row" style={{ alignItems: 'flex-start' }}><span style={{ color: 'var(--grnTx)' }}><Icon name="check" size={20} stroke={2.6} /></span><span>{t}</span></div>
                ))}
              </div>
              <button className="btn btn--primary btn--block-mobile" onClick={finish}>Sounds good, start learning</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
