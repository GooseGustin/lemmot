import { describe, expect, it } from 'vitest';
import { contourPath, markSyllable, searchKey, searchLexicon, writtenSyllables } from './text';
import { addDays, dueCards, grade, newCard } from './srs';
import { applyFreezes, recordPractice, streakLength } from './streak';
import { isCorrect } from './exercises';
import { syllableShape, toneFeedback } from './pitch';
import { encodeWav, peaks } from './recorder';
import { sampleContent } from '@/content/sample';
import { withoutRestricted } from '@/content/repo';

describe('text', () => {
  it('search ignores tone marks and case', () => {
    expect(searchKey('Á À Â ǎ')).toBe('a a a a');
  });
  it('marks the first vowel of a syllable', () => {
    expect(markSyllable('ba', 'H')).toBe('bá');
    expect(markSyllable('ba', 'L')).toBe('bà');
    expect(writtenSyllables({ syllables: ['a', 'a'], tones: ['H', 'R'] })).toEqual(['á', 'ǎ']);
  });
  it('finds words by gloss without tone marks, exact first', () => {
    const r = searchLexicon(sampleContent.lexicon, 'MÓTH');
    expect(r.map((e) => e.id)).toEqual(['mother', 'grandmother']);
    expect(searchLexicon(sampleContent.lexicon, 'zebra')).toEqual([]);
  });
  it('draws one contour segment per syllable', () => {
    expect(contourPath(['H', 'L']).split('M')).toHaveLength(3);
  });
});

describe('spaced repetition', () => {
  it('schedules 1, 3, then grows; lapses come back tomorrow', () => {
    let c = newCard('w', '2026-01-01');
    c = grade(c, true, '2026-01-01'); expect(c.due).toBe('2026-01-02');
    c = grade(c, true, '2026-01-02'); expect(c.due).toBe('2026-01-05');
    c = grade(c, true, '2026-01-05'); expect(c.interval).toBeGreaterThan(3);
    c = grade(c, false, '2026-01-12'); expect(c.due).toBe('2026-01-13');
    expect(c.lapses).toBe(1);
  });
  it('only returns due cards', () => {
    const cards = [newCard('a', '2026-01-01'), { ...newCard('b', '2026-01-01'), due: '2026-02-01' }];
    expect(dueCards(cards, '2026-01-10').map((c) => c.id)).toEqual(['a']);
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01');
  });
});

describe('streaks', () => {
  it('counts consecutive practice days', () => {
    let s = { practised: [], frozen: [], freezes: 0 } as { practised: string[]; frozen: string[]; freezes: number };
    for (const d of ['2026-01-01', '2026-01-02', '2026-01-03']) s = recordPractice(s, d);
    expect(streakLength(s, '2026-01-03')).toBe(3);
    expect(streakLength(s, '2026-01-04')).toBe(3); // today not done yet: still alive
    expect(streakLength(s, '2026-01-05')).toBe(0);
  });
  it('a freeze covers a missed day instead of breaking the streak', () => {
    const s = applyFreezes({ practised: ['2026-01-01', '2026-01-02'], frozen: [], freezes: 1 }, '2026-01-04');
    expect(s.frozen).toEqual(['2026-01-03']);
    expect(s.freezes).toBe(0);
    expect(streakLength(s, '2026-01-04')).toBe(2);
  });
  it('earns a freeze every 7 days, up to 2', () => {
    let s = { practised: [] as string[], frozen: [] as string[], freezes: 2 };
    for (let i = 1; i <= 7; i++) s = recordPractice(s, `2026-01-0${i}`);
    expect(s.freezes).toBe(2);
  });
});

describe('exercise checking', () => {
  const lesson = sampleContent.lessons.find((l) => l.id === 'u2l1')!;
  it('picture: only the target is right', () => {
    const it = lesson.items.find((i) => i.type === 'picture')!;
    if (it.type !== 'picture') throw 0;
    expect(isCorrect(it, { type: 'picture', choice: it.target })).toBe(true);
    expect(isCorrect(it, { type: 'picture', choice: it.options.find((o) => o !== it.target)! })).toBe(false);
  });
  it('build: order matters, accepted alternatives pass', () => {
    const b = { type: 'build' as const, id: 'b', prompt: '', sentenceId: 's', tiles: ['a', 'b'], distractors: ['c'], accepted: [['b', 'a']] };
    expect(isCorrect(b, { type: 'build', order: ['a', 'b'] })).toBe(true);
    expect(isCorrect(b, { type: 'build', order: ['b', 'a'] })).toBe(true);
    expect(isCorrect(b, { type: 'build', order: ['a', 'c'] })).toBe(false);
  });
  it('every sample choose item has a valid answer', () => {
    for (const l of sampleContent.lessons) for (const i of l.items) if (i.type === 'choose') expect(i.correct).toBeGreaterThanOrEqual(0);
  });
  it('every lesson word and option exists in the lexicon', () => {
    const ids = new Set(sampleContent.lexicon.map((e) => e.id));
    for (const l of sampleContent.lessons) {
      l.newWords.forEach((w) => expect(ids.has(w)).toBe(true));
      for (const i of l.items) {
        if (i.type === 'picture') i.options.forEach((o) => expect(ids.has(o)).toBe(true));
        if (i.type === 'match') i.pairs.forEach((p) => expect(ids.has(p.entryId)).toBe(true));
      }
    }
  });
});

describe('content safety', () => {
  it('restricted entries never reach learners', () => {
    const b = { ...sampleContent, lexicon: [...sampleContent.lexicon, { ...sampleContent.lexicon[0], id: 'secret', restricted: true }] };
    expect(withoutRestricted(b).lexicon.some((e) => e.id === 'secret')).toBe(false);
  });
});

describe('pronunciation coaching', () => {
  it('points at the syllable that is off, in the right direction', () => {
    const track = [...Array(20).fill(200), ...Array(20).fill(200)]; // flat, expected high then low
    const shape = syllableShape(track.map((_f, i) => (i < 20 ? 150 : 250)), 2); // low then high
    expect(toneFeedback(['H', 'L'], shape)).toBe('Try a higher tone on the first syllable.');
    expect(toneFeedback(['L', 'H'], shape)).toBeNull();
  });
});

describe('audio helpers', () => {
  it('writes a valid 24-bit WAV header', async () => {
    const wav = encodeWav(new Float32Array(48000), 48000, 24);
    const v = new DataView(await wav.arrayBuffer());
    expect(String.fromCharCode(v.getUint8(0), v.getUint8(1), v.getUint8(2), v.getUint8(3))).toBe('RIFF');
    expect(v.getUint16(34, true)).toBe(24);
    expect(v.getUint32(24, true)).toBe(48000);
  });
  it('normalises waveform peaks', () => {
    expect(Math.max(...peaks(new Float32Array([0, 0.5, -1, 0.25]), 2))).toBe(1);
  });
});

import { buildReview } from './review';
describe('review sessions', () => {
  it('builds answerable, varied items from due words', () => {
    const ids = ['mother', 'father', 'water', 'good-morning', 'child', 'sun'];
    const items = buildReview(ids, sampleContent.lexicon);
    expect(items).toHaveLength(6);
    expect(new Set(items.map((i) => i.type)).size).toBeGreaterThan(1);
    for (const i of items) {
      if (i.type === 'choose') expect(i.options[i.correct]).toBeDefined();
      if (i.type === 'picture') expect(i.options).toContain(i.target);
      if (i.type === 'tone') expect(i.options[0]).toEqual(sampleContent.lexicon.find((e) => e.id === i.target)!.tones);
    }
  });
});
