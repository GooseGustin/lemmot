import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ContentBundle, LexiconEntry, Lesson, Unit } from './types';
import { contentSource, localSource } from './repo';

interface ContentApi {
  bundle: ContentBundle;
  entry(id: string): LexiconEntry | undefined;
  lesson(id: string): Lesson | undefined;
  unit(id: string): Unit | undefined;
}

const Ctx = createContext<ContentApi | null>(null);

export function ContentProvider({ children }: { children: ReactNode }) {
  const [bundle, setBundle] = useState<ContentBundle | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    contentSource
      .load()
      .catch(async (e) => {
        // Fall back to bundled content so the app still works offline or misconfigured.
        console.warn('Content source failed, using sample content', e);
        setError('Showing sample content');
        return localSource.load();
      })
      .then(setBundle);
  }, []);

  const api = useMemo<ContentApi | null>(() => {
    if (!bundle) return null;
    const byId = new Map(bundle.lexicon.map((e) => [e.id, e]));
    const lessons = new Map(bundle.lessons.map((l) => [l.id, l]));
    const units = new Map(bundle.units.map((u) => [u.id, u]));
    return { bundle, entry: (id) => byId.get(id), lesson: (id) => lessons.get(id), unit: (id) => units.get(id) };
  }, [bundle]);

  if (!api) {
    return (
      <div className="boot" aria-busy="true">
        <div className="skel skel--title" />
        <div className="skel skel--card" />
        <div className="skel skel--card" />
      </div>
    );
  }
  return (
    <Ctx.Provider value={api}>
      {error && <span className="sr-only" role="status">{error}</span>}
      {children}
    </Ctx.Provider>
  );
}

export function useContent(): ContentApi {
  const c = useContext(Ctx);
  if (!c) throw new Error('useContent outside ContentProvider');
  return c;
}
