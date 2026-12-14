import { TONES, type LexiconEntry, type Tone } from '@/content/types';

/** Lower-case and strip tone marks/diacritics so "a" finds à, á, â and ǎ. */
export function searchKey(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** Puts the tone mark on the first vowel of a syllable (placeholder rule until the
 *  orthography is approved; replace with the council's rules). */
export function markSyllable(syl: string, tone: Tone): string {
  const i = syl.search(/[aeiouɛɔəAEIOUƐƆƏ]/);
  if (i < 0) return syl;
  return (syl.slice(0, i + 1) + TONES[tone].mark + syl.slice(i + 1)).normalize('NFC');
}

export function writtenSyllables(e: Pick<LexiconEntry, 'syllables' | 'tones'>): string[] {
  return e.syllables.map((s, i) => markSyllable(s, e.tones[i] ?? 'M'));
}

export function toneNames(tones: Tone[]): string {
  return tones.map((t) => TONES[t].name).join(', then ');
}

/** SVG path for a tone contour: one segment per syllable, heights from TONES. */
export function contourPath(tones: Tone[], seg = 56, h = 32, pad = 6): string {
  const y = (v: number) => (h - pad - v * (h - 2 * pad)).toFixed(1);
  return tones.map((t, i) => `M${i * seg + 10} ${y(TONES[t].start)} L${(i + 1) * seg - 10} ${y(TONES[t].end)}`).join(' ');
}

/** Dictionary-visible entries: words and phrases, not lesson sentences. */
export const isDictionaryEntry = (e: LexiconEntry) => e.pos !== 'sentence' && !e.restricted;

export function searchLexicon(entries: LexiconEntry[], query: string): LexiconEntry[] {
  entries = entries.filter(isDictionaryEntry);
  const q = searchKey(query);
  if (!q) return [];
  const score = (e: LexiconEntry) => {
    const g = e.gloss.map(searchKey);
    if (g.some((x) => x === q) || searchKey(e.spelling) === q) return 0;
    if (g.some((x) => x.startsWith(q)) || searchKey(e.spelling).startsWith(q)) return 1;
    if (g.some((x) => x.includes(q)) || searchKey(e.spelling).includes(q) || searchKey(e.category).includes(q)) return 2;
    return 9;
  };
  return entries.map((e) => [score(e), e] as const).filter(([s]) => s < 9).sort((a, b) => a[0] - b[0]).map(([, e]) => e);
}
