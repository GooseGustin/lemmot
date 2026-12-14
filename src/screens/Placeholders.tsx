import { progress, useProgress } from '@/lib/progress';
import { Icon } from '@/components/Icon';
import { Switch } from '@/components/ui';

/** Watch is the next build slice. The data model (Clip, ClipWord) is ready. */
export function Watch() {
  return (
    <div className="page" style={{ maxWidth: 560 }}>
      <h1 className="t-h1">Watch</h1>
      <div className="card stack">
        <p>Short clips from Berom speakers, with tap-a-word subtitles, arrive in the next build.</p>
        <p className="t-small">Ready now: the clip data model with word-timed subtitles (src/content/types.ts) and the database tables. Needed: the video player, the feed and the first clips with subtitles.</p>
      </div>
    </div>
  );
}

/** Speak contribution flow is next; consent controls are live now. */
export function Speak() {
  const p = useProgress();
  return (
    <div className="page" style={{ maxWidth: 640 }}>
      <h1 className="t-h1">Help Berom speak</h1>
      <p className="muted">Record short sentences in your own voice. They help keep Berom alive and teach computers to understand it. You choose how they're used.</p>
      <section className="card stack" aria-label="How your voice is used">
        <div className="row"><span style={{ color: 'var(--grnTx)' }}><Icon name="shield" size={22} /></span><h2 className="t-h2" style={{ fontSize: 19 }}>How your voice is used</h2></div>
        <div className="setting"><div className="grow"><div style={{ fontWeight: 600 }}>Use for learning in the app</div><div className="t-caption">Other learners may hear it in lessons.</div></div><Switch checked={p.consent.learning} onChange={(v) => progress.setConsent({ learning: v })} label="Use for learning in the app" /></div>
        <div className="setting"><div className="grow"><div style={{ fontWeight: 600 }}>Use to train Berom speech technology</div><div className="t-caption">Helps build tools that hear and speak Berom.</div></div><Switch checked={p.consent.training} onChange={(v) => progress.setConsent({ training: v })} label="Use to train Berom speech technology" /></div>
        <p className="t-caption">You can change these at any time. Turning one off stops new use straight away.</p>
      </section>
      <div className="card"><p className="t-small">Daily prompts, recording and Your voice arrive in the next build. The recorder and the Studio's recording station already work.</p></div>
    </div>
  );
}
