/**
 * Spaced repetition: a small, predictable SM-2 variant. Tunable in one place
 * (docs/content-inventory.md §12). Days are calendar days in the learner's time zone.
 */
export interface Card {
  id: string; // lexicon id
  ease: number; // 1.3 .. 2.8
  interval: number; // days
  reps: number;
  lapses: number;
  due: string; // YYYY-MM-DD
}

export const SRS = { startEase: 2.3, minEase: 1.3, maxEase: 2.8, firstIntervals: [1, 3], maxPerDay: 30 };

export function newCard(id: string, today: string): Card {
  return { id, ease: SRS.startEase, interval: 0, reps: 0, lapses: 0, due: today };
}

export function grade(card: Card, correct: boolean, today: string): Card {
  if (!correct) {
    return { ...card, reps: 0, lapses: card.lapses + 1, interval: 1, ease: Math.max(SRS.minEase, card.ease - 0.2), due: addDays(today, 1) };
  }
  const reps = card.reps + 1;
  const interval = reps <= SRS.firstIntervals.length ? SRS.firstIntervals[reps - 1] : Math.round(card.interval * card.ease);
  return { ...card, reps, interval, ease: Math.min(SRS.maxEase, card.ease + 0.05), due: addDays(today, interval) };
}

export function dueCards(cards: Card[], today: string): Card[] {
  return cards.filter((c) => c.due <= today).sort((a, b) => a.due.localeCompare(b.due)).slice(0, SRS.maxPerDay);
}

export function addDays(day: string, n: number): string {
  const d = new Date(day + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
