import type { ExerciseItem } from '@/content/types';

/** Pure answer checking, one function per exercise type. UI state stays in components. */
export type Answer =
  | { type: 'picture'; choice: string }
  | { type: 'match'; pairs: Record<string, string> }
  | { type: 'build'; order: string[] }
  | { type: 'tone'; choice: number }
  | { type: 'choose'; choice: number }
  | { type: 'repeat'; recorded: boolean };

export function isCorrect(item: ExerciseItem, a: Answer): boolean {
  switch (item.type) {
    case 'picture':
      return a.type === 'picture' && a.choice === item.target;
    case 'match':
      return a.type === 'match' && item.pairs.every((p) => a.pairs[p.entryId] === p.entryId);
    case 'build': {
      if (a.type !== 'build') return false;
      const ok = [item.tiles, ...(item.accepted ?? [])];
      return ok.some((o) => o.length === a.order.length && o.every((t, i) => t === a.order[i]));
    }
    case 'tone':
      return a.type === 'tone' && a.choice === item.correct;
    case 'choose':
      return a.type === 'choose' && a.choice === item.correct;
    case 'repeat':
      // Pronunciation is coached, not graded pass/fail (see lib/pitch.ts for feedback).
      return a.type === 'repeat' && a.recorded;
  }
}

export const EXERCISE_TITLES: Record<ExerciseItem['type'], string> = {
  picture: 'Tap the picture you hear',
  match: 'Match the pairs',
  build: 'Build the sentence',
  tone: 'Which tone pattern did you hear?',
  choose: 'What did you hear?',
  repeat: 'Say this out loud'
};
