import type { ExerciseItem, LexiconEntry, Tone } from '@/content/types';

/**
 * Builds a review session from due card ids. Rotates exercise types so review stays
 * varied: picture (if the word has one), listen and choose, then tone pick.
 */
export function buildReview(dueIds: string[], lexicon: LexiconEntry[], max = 12): ExerciseItem[] {
  const byId = new Map(lexicon.map((e) => [e.id, e]));
  const words = lexicon.filter((e) => e.pos !== 'sentence' && !e.restricted);
  const items: ExerciseItem[] = [];
  dueIds.slice(0, max).forEach((id, i) => {
    const e = byId.get(id);
    if (!e) return;
    const kind = i % 3;
    if (kind === 0 && e.picture) {
      const others = words.filter((w) => w.picture && w.id !== id).slice(i % 3, (i % 3) + 3).map((w) => w.id);
      if (others.length === 3) { items.push({ type: 'picture', id: `r${i}`, target: id, options: [id, ...others].sort() }); return; }
    }
    if (kind === 2 && e.tones.length > 0) {
      items.push({ type: 'tone', id: `r${i}`, target: id, options: toneChoices(e.tones), correct: 0 });
      return;
    }
    const distract = words.filter((w) => w.id !== id && w.category === e.category).concat(words.filter((w) => w.category !== e.category)).slice(0, 3).map((w) => w.gloss[0]);
    const options = [e.gloss[0], ...distract].sort();
    items.push({ type: 'choose', id: `r${i}`, phraseId: id, options, correct: options.indexOf(e.gloss[0]) });
  });
  return items;
}

export function toneChoices(t: Tone[]): Tone[][] {
  const flip: Record<Tone, Tone> = { H: 'L', L: 'H', M: 'H', F: 'R', R: 'F' };
  const all: Tone[][] = [t, t.map((x) => flip[x]), t.map(() => 'M' as Tone), [...t].reverse(), t.map(() => 'H' as Tone)];
  const seen = new Set<string>();
  return all.filter((o) => !seen.has(o.join()) && seen.add(o.join())).slice(0, 4);
}

/** Every item a review produces must be answerable. */
export function itemWordIds(item: ExerciseItem): string[] {
  switch (item.type) {
    case 'picture': return [item.target];
    case 'match': return item.pairs.map((p) => p.entryId);
    case 'build': return item.tiles;
    case 'tone': return [item.target];
    case 'choose': return [item.phraseId];
    case 'repeat': return [item.phraseId];
  }
}
