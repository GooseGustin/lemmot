/**
 * Sample content for development. Every Berom form is a clearly marked placeholder:
 * real words, spellings and recordings come from fluent speakers and the community
 * council. Do not replace placeholders with guessed Berom.
 *
 * Placeholder syllables are written as "a" so tone marks have a vowel to sit on.
 */
import { toneChoices } from '@/lib/review';
import type { Category, ContentBundle, ExerciseItem, Lesson, LexiconEntry, PartOfSpeech, Tone, Unit } from './types';

const entry = (
  id: string,
  gloss: string[],
  pos: PartOfSpeech,
  category: Category,
  tones: Tone[],
  extra: Partial<LexiconEntry> = {}
): LexiconEntry => ({
  id,
  spelling: `[Berom: ${gloss[0]}]`,
  syllables: tones.map(() => 'a'),
  tones,
  gloss,
  pos,
  category,
  examples: [
    { berom: '[Berom sentence]', english: `Good morning, ${gloss[0]}.`, source: { kind: 'lesson', lessonId: 'u2l1' } }
  ],
  related: [],
  restricted: false,
  status: 'draft',
  ...extra
});

const lexicon: LexiconEntry[] = [
  // Greetings
  entry('good-morning', ['good morning'], 'greeting', 'Greetings', ['H', 'M', 'L']),
  entry('good-evening', ['good evening'], 'greeting', 'Greetings', ['L', 'H', 'L']),
  entry('thank-you', ['thank you', 'thanks'], 'phrase', 'Greetings', ['L', 'F']),
  entry('goodbye', ['goodbye', 'farewell'], 'greeting', 'Greetings', ['M', 'H']),
  entry('welcome', ['welcome', 'you are welcome'], 'greeting', 'Greetings', ['H', 'L']),
  entry('how-are-you', ['how are you?'], 'phrase', 'Greetings', ['L', 'M', 'H']),
  // Family
  entry('mother', ['mother', 'mum'], 'noun', 'Family', ['H', 'L'], { picture: 'person-a' }),
  entry('father', ['father', 'dad'], 'noun', 'Family', ['L', 'H'], { picture: 'person-b' }),
  entry('child', ['child', 'kid'], 'noun', 'Family', ['L', 'L'], { picture: 'person-c' }),
  entry('grandmother', ['grandmother', 'granny'], 'noun', 'Family', ['H', 'L', 'M'], { picture: 'person-d' }),
  entry('sibling', ['brother or sister', 'sibling'], 'noun', 'Family', ['M', 'M']),
  // Everyday
  entry('water', ['water'], 'noun', 'Everyday', ['H', 'H'], { picture: 'drop' }),
  entry('house', ['house', 'home'], 'noun', 'Everyday', ['M', 'L'], { picture: 'house' }),
  entry('sun', ['sun'], 'noun', 'Everyday', ['R'], { picture: 'sun' }),
  entry('tree', ['tree'], 'noun', 'Everyday', ['L', 'R'], { picture: 'tree' }),
  // Counting / Market / Farming
  entry('one', ['one'], 'number', 'Counting', ['R']),
  entry('two', ['two'], 'number', 'Counting', ['H']),
  entry('three', ['three'], 'number', 'Counting', ['L', 'H']),
  entry('market', ['market'], 'noun', 'Market', ['M', 'R']),
  entry('millet', ['millet'], 'noun', 'Farming', ['M', 'H']),
  // Sentences
  entry('s-good-morning-mother', ['Good morning, mother'], 'sentence', 'Family', ['H', 'M', 'L', 'H', 'L']),
  entry('s-where-market', ['Where is the market?'], 'sentence', 'Market', ['L', 'M', 'R', 'H'])
];

const rel: Record<string, string[]> = {
  mother: ['father', 'grandmother', 'child'],
  father: ['mother', 'child'],
  child: ['mother', 'father', 'sibling'],
  grandmother: ['mother'],
  'good-morning': ['good-evening', 'how-are-you'],
  'good-evening': ['good-morning']
};
lexicon.forEach((e) => (e.related = rel[e.id] ?? []));

const unitDefs: [string, string, string, string[]][] = [
  ['u1', 'Greetings', 'Hello, thank you and goodbye', ['First greetings', 'Morning and evening', 'Thanking', 'Saying goodbye', 'Putting it together']],
  ['u2', 'Family', 'Greeting relatives, asking after family', ['Mother and father', 'Children', 'Grandparents', 'Greeting relatives', 'Asking after family']],
  ['u3', 'Counting', 'Numbers you will hear every day', ['One to three', 'Four to six', 'Seven to ten', 'How many?', 'Counting money']],
  ['u4', 'Market', 'Prices, buying and selling', ['At the market', 'How much?', 'Buying', 'Selling', 'Bargaining']],
  ['u5', 'Farming', 'Seasons, crops and tools', ['Crops', 'Tools', 'Seasons', 'Planting', 'Harvest']],
  ['u6', 'Festivals', 'Songs and celebrations', ['Celebrations', 'Songs', 'Dress', 'Food', 'Gathering']]
];

const units: Unit[] = unitDefs.map(([id, title, description, ls], i) => ({
  id,
  order: i + 1,
  title,
  description,
  lessonIds: ls.map((_, j) => `${id}l${j + 1}`)
}));

let n = 0;
const nid = () => `x${++n}`;

/** A representative v1 lesson mix built from a word list. Real lessons are authored. */
function lessonItems(words: string[], sentence?: string): ExerciseItem[] {
  const pictured = words.filter((w) => lexicon.find((e) => e.id === w)?.picture);
  const items: ExerciseItem[] = [];
  const pool = ['water', 'house', 'sun', 'tree', 'mother', 'father', 'child', 'grandmother'];
  for (const target of pictured.slice(0, 2)) {
    const others = pool.filter((p) => p !== target).slice(0, 3);
    items.push({ type: 'picture', id: nid(), target, options: [target, ...others].sort() });
  }
  items.push({ type: 'choose', id: nid(), phraseId: words[0], options: shuffleFixed([gloss(words[0]), ...['goodbye', 'water', 'thank you'].filter((g) => g !== gloss(words[0])).slice(0, 3)]), correct: -1 });
  if (words.length >= 4) items.push({ type: 'match', id: nid(), pairs: words.slice(0, 4).map((entryId) => ({ entryId, show: 'english' as const })) });
  items.push({ type: 'tone', id: nid(), target: words[1] ?? words[0], options: toneOptions(words[1] ?? words[0]), correct: 0 });
  if (sentence) {
    items.push({ type: 'build', id: nid(), prompt: gloss(sentence), sentenceId: sentence, tiles: ['good-morning', 'mother'], distractors: ['water'] });
  }
  items.push({ type: 'repeat', id: nid(), phraseId: words[0], tip: 'Try a higher tone on the first syllable.' });
  // resolve "correct" for choose items
  return items.map((it) => (it.type === 'choose' ? { ...it, correct: it.options.indexOf(gloss(it.phraseId)) } : it));
}

function gloss(id: string) {
  return lexicon.find((e) => e.id === id)?.gloss[0] ?? id;
}
function shuffleFixed<T>(xs: T[]): T[] {
  // deterministic order so sample content is stable between runs
  return [...xs].sort((a, b) => String(a).localeCompare(String(b)));
}
function toneOptions(id: string): Tone[][] {
  return toneChoices(lexicon.find((e) => e.id === id)!.tones);
}

const lessonWords: Record<string, { words: string[]; sentence?: string }> = {
  u1l1: { words: ['good-morning', 'thank-you', 'goodbye', 'welcome'] },
  u1l2: { words: ['good-evening', 'good-morning', 'how-are-you', 'thank-you'] },
  u1l3: { words: ['thank-you', 'welcome', 'water', 'sun'] },
  u1l4: { words: ['goodbye', 'good-evening', 'house', 'tree'] },
  u1l5: { words: ['how-are-you', 'good-morning', 'thank-you', 'goodbye'] },
  u2l1: { words: ['mother', 'father', 'child', 'grandmother'], sentence: 's-good-morning-mother' },
  u2l2: { words: ['child', 'sibling', 'mother', 'father'], sentence: 's-good-morning-mother' },
  u2l3: { words: ['grandmother', 'mother', 'water', 'house'], sentence: 's-good-morning-mother' }
};

const lessons: Lesson[] = units.flatMap((u) =>
  u.lessonIds.map((id, i) => {
    const def = lessonWords[id];
    return {
      id,
      unitId: u.id,
      order: i + 1,
      title: unitDefs.find((d) => d[0] === u.id)![3][i],
      minutes: 5,
      newWords: def?.words ?? [],
      items: def ? lessonItems(def.words, def.sentence) : []
    };
  })
);

export const sampleContent: ContentBundle = {
  speakers: [{ id: 'S01', name: '[Speaker name]', role: 'Elder', dialectArea: '[Dialect area A]', credit: 'name', consentRef: 'pending' }],
  lexicon,
  units,
  lessons,
  clips: [
    {
      id: 'c1',
      title: 'Greetings at dawn',
      caption: 'How we greet in the morning',
      creatorId: 'S01',
      dialectArea: '[Dialect area A]',
      video: { hd: '', saver: '', poster: '' },
      lengthSec: 42,
      lines: [{ english: 'Good morning, my children', words: [{ entryId: 'good-morning', text: '[Berom', start: 1, end: 1.6 }, { entryId: 'child', text: 'phrase]', start: 1.6, end: 2.4 }] }],
      newWords: ['good-morning', 'child'],
      forChildren: true,
      status: 'draft'
    }
  ],
  prompts: [
    { id: 'p1', berom: '[Berom sentence]', english: 'Please pass me the water.', category: 'Everyday' },
    { id: 'p2', berom: '[Berom sentence]', english: 'We are going to the farm today.', category: 'Farming' },
    { id: 'p3', berom: '[Berom sentence]', english: 'Where is the market?', category: 'Market' },
    { id: 'p4', berom: '[Berom sentence]', english: 'My grandmother tells stories at night.', category: 'Family' },
    { id: 'p5', berom: '[Berom sentence]', english: 'Thank you for coming.', category: 'Greetings' }
  ]
};
