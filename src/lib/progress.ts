import { useSyncExternalStore } from 'react';
import { addDays, dueCards, grade, newCard, type Card } from './srs';
import { applyFreezes, dayKey, recordPractice, streakLength, type StreakState } from './streak';

/**
 * Learner progress, kept on the device so everything works offline.
 * When accounts are connected, sync this state to Supabase (`progress` table);
 * the shape is the same.
 */
export interface Progress {
  version: 1;
  onboarded: boolean;
  why: string | null;
  goalMin: 5 | 10 | 15;
  consent: { learning: boolean; training: boolean; decidedAt: string | null };
  settings: { dark: boolean; reduceMotion: boolean; dataSaver: boolean };
  completedLessons: string[];
  cards: Record<string, Card>;
  streak: StreakState;
  minutesByDay: Record<string, number>;
}

const KEY = 'lemmot.progress.v1';

export const initialProgress = (): Progress => ({
  version: 1,
  onboarded: false,
  why: null,
  goalMin: 10,
  consent: { learning: false, training: false, decidedAt: null },
  settings: { dark: false, reduceMotion: false, dataSaver: false },
  completedLessons: [],
  cards: {},
  streak: { practised: [], frozen: [], freezes: 1 },
  minutesByDay: {}
});

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...initialProgress(), ...JSON.parse(raw) };
  } catch { /* storage unavailable or corrupt: start fresh */ }
  return initialProgress();
}

let state: Progress = typeof localStorage === 'undefined' ? initialProgress() : load();
state = { ...state, streak: applyFreezes(state.streak, dayKey()) };
const listeners = new Set<() => void>();

function set(next: Progress) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: keep in memory */ }
  listeners.forEach((l) => l());
}

export const progress = {
  get: () => state,
  subscribe(l: () => void) { listeners.add(l); return () => listeners.delete(l); },
  reset() { set(initialProgress()); },

  finishOnboarding(why: string | null, goalMin: Progress['goalMin']) {
    set({ ...state, onboarded: true, why, goalMin });
  },
  setConsent(c: Partial<Pick<Progress['consent'], 'learning' | 'training'>>) {
    set({ ...state, consent: { ...state.consent, ...c, decidedAt: new Date().toISOString() } });
  },
  setSetting<K extends keyof Progress['settings']>(k: K, v: Progress['settings'][K]) {
    set({ ...state, settings: { ...state.settings, [k]: v } });
  },
  setGoal(goalMin: Progress['goalMin']) { set({ ...state, goalMin }); },

  /** Lesson finished: new words become review cards, practice counts for the streak. */
  completeLesson(lessonId: string, newWords: string[], minutes: number) {
    const today = dayKey();
    const cards = { ...state.cards };
    // New words come back tomorrow, not straight after the lesson.
    for (const id of newWords) cards[id] ??= newCard(id, addDays(today, 1));
    set({
      ...state,
      completedLessons: state.completedLessons.includes(lessonId) ? state.completedLessons : [...state.completedLessons, lessonId],
      cards,
      streak: recordPractice(state.streak, today),
      minutesByDay: { ...state.minutesByDay, [today]: (state.minutesByDay[today] ?? 0) + minutes }
    });
  },
  reviewed(results: { id: string; correct: boolean }[], minutes: number) {
    const today = dayKey();
    const cards = { ...state.cards };
    for (const r of results) if (cards[r.id]) cards[r.id] = grade(cards[r.id], r.correct, today);
    set({ ...state, cards, streak: recordPractice(state.streak, today), minutesByDay: { ...state.minutesByDay, [today]: (state.minutesByDay[today] ?? 0) + minutes } });
  },
  toggleReview(id: string) {
    const cards = { ...state.cards };
    if (cards[id]) delete cards[id];
    else cards[id] = newCard(id, dayKey());
    set({ ...state, cards });
  }
};

export function useProgress(): Progress {
  return useSyncExternalStore(progress.subscribe, progress.get, progress.get);
}

/** Derived numbers for Today, Learn and Me. */
export function summary(p: Progress, today = dayKey()) {
  const due = dueCards(Object.values(p.cards), today);
  const minutes = p.minutesByDay[today] ?? 0;
  return {
    streak: streakLength(p.streak, today),
    freezes: p.streak.freezes,
    due: due.length,
    dueIds: due.map((c) => c.id),
    minutesToday: minutes,
    goalMet: minutes >= p.goalMin,
    wordsKnown: Object.values(p.cards).filter((c) => c.reps >= 2).length,
    wordsLearning: Object.keys(p.cards).length
  };
}
