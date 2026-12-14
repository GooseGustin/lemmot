import { addDays } from './srs';

/** Calendar day in the learner's time zone (defaults to West Africa Time). */
export function dayKey(date = new Date(), timeZone = 'Africa/Lagos'): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

export const STREAK = { maxFreezes: 2, earnFreezeEvery: 7 };

export interface StreakState {
  practised: string[]; // days with practice
  frozen: string[]; // days covered by a freeze
  freezes: number; // freezes ready
}

/**
 * Forgiving streaks: when the app opens after missed days, ready freezes cover them
 * (most recent first) instead of breaking the streak. Never shames, never nags.
 */
export function applyFreezes(s: StreakState, today: string): StreakState {
  const last = [...s.practised, ...s.frozen].sort().pop();
  if (!last) return s;
  let freezes = s.freezes;
  const frozen = [...s.frozen];
  const missed: string[] = [];
  for (let d = addDays(last, 1); d < today; d = addDays(d, 1)) missed.push(d);
  if (missed.length === 0 || missed.length > freezes) return s; // nothing to cover, or not enough freezes
  for (const d of missed) { frozen.push(d); freezes--; }
  return { ...s, frozen, freezes };
}

export function streakLength(s: StreakState, today: string): number {
  const covered = new Set([...s.practised, ...s.frozen]);
  let d = covered.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (covered.has(d)) { if (s.practised.includes(d)) n++; d = addDays(d, -1); }
  return n;
}

export function recordPractice(s: StreakState, today: string): StreakState {
  if (s.practised.includes(today)) return s;
  const practised = [...s.practised, today];
  const len = streakLength({ ...s, practised }, today);
  const earned = len > 0 && len % STREAK.earnFreezeEvery === 0 ? 1 : 0;
  return { ...s, practised, freezes: Math.min(STREAK.maxFreezes, s.freezes + earned) };
}
