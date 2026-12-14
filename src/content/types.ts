/**
 * Lemmot content model.
 *
 * One master lexicon feeds lessons, review cards, exercises and the dictionary,
 * so every word is written, recorded and approved once. See
 * docs/content-inventory.md for what each field is for and who fills it in.
 */

/** Tone of one syllable. Placeholder set until the community council approves the
 *  Berom tone inventory and orthography (see docs/content-inventory.md §1). */
export type Tone = 'H' | 'M' | 'L' | 'F' | 'R';

export const TONES: Record<Tone, { mark: string; name: string; start: number; end: number }> = {
  // start/end are relative pitch heights 0 (low) .. 1 (high), used to draw contours
  // and to synthesise placeholder audio before real recordings exist.
  H: { mark: '́', name: 'High', start: 1, end: 1 },
  M: { mark: '̄', name: 'Mid', start: 0.5, end: 0.5 },
  L: { mark: '̀', name: 'Low', start: 0, end: 0 },
  F: { mark: '̂', name: 'Falling', start: 1, end: 0 },
  R: { mark: '̌', name: 'Rising', start: 0, end: 1 }
};

export type PartOfSpeech = 'noun' | 'verb' | 'adjective' | 'number' | 'greeting' | 'phrase' | 'sentence' | 'other';
export type Category = 'Greetings' | 'Family' | 'Counting' | 'Market' | 'Farming' | 'Festivals' | 'Everyday';
export type ContentStatus = 'draft' | 'recorded' | 'approved';
export type Role = 'Elder' | 'Teacher' | 'Creator' | 'Speaker';

export interface Speaker {
  id: string;
  name: string;
  role: Role;
  dialectArea: string;
  credit: 'name' | 'anonymous';
  consentRef: string;
}

/** A recording of one lexicon item or sentence. Times are in seconds. */
export interface AudioRef {
  normal: string;
  slow?: string;
  speakerId?: string;
  /** [start, end] of each syllable in the normal-speed file, for "Spell it slowly". */
  syllableTimes?: [number, number][];
  /** Pitch contour of the reference recording, Hz sampled every 10 ms, for tone feedback. */
  pitch?: number[];
}

export interface Example {
  berom: string;
  english: string;
  audio?: AudioRef;
  source?: { kind: 'clip'; clipId: string; at: number } | { kind: 'lesson'; lessonId: string };
}

export interface LexiconEntry {
  id: string;
  /** Written form with tone marks, per the approved orthography. */
  spelling: string;
  /** Syllables in order, without tone marks. */
  syllables: string[];
  /** One tone per syllable. */
  tones: Tone[];
  /** English meanings, main one first. Extra ones help English search. */
  gloss: string[];
  pos: PartOfSpeech;
  category: Category;
  /** Path or URL of a picture, for concrete words only. */
  picture?: string;
  audio?: AudioRef;
  examples: Example[];
  related: string[];
  dialectNotes?: string;
  /** Sacred or private speech: never shown, taught or used for training. */
  restricted: boolean;
  status: ContentStatus;
}

// ---------- Course structure ----------

export interface Unit {
  id: string;
  order: number;
  title: string;
  description: string;
  banner?: string;
  lessonIds: string[];
}

export interface Lesson {
  id: string;
  unitId: string;
  order: number;
  title: string;
  minutes: number;
  /** Lexicon ids introduced in this lesson. They become review cards on completion. */
  newWords: string[];
  items: ExerciseItem[];
}

/** Each exercise type has exactly the data it needs. Correct answers are explicit. */
export type ExerciseItem =
  | { type: 'picture'; id: string; target: string; options: string[] }
  | { type: 'match'; id: string; pairs: { entryId: string; show: 'english' | 'picture' }[] }
  | { type: 'build'; id: string; prompt: string; sentenceId: string; tiles: string[]; distractors: string[]; accepted?: string[][] }
  | { type: 'tone'; id: string; target: string; options: Tone[][]; correct: number }
  | { type: 'choose'; id: string; phraseId: string; options: string[]; correct: number }
  | { type: 'repeat'; id: string; phraseId: string; tip?: string };

export type ExerciseType = ExerciseItem['type'];

// ---------- Watch and Speak ----------

export interface ClipWord {
  entryId?: string;
  text: string;
  start: number;
  end: number;
}

export interface Clip {
  id: string;
  title: string;
  caption: string;
  creatorId: string;
  dialectArea: string;
  video: { hd: string; saver: string; poster: string };
  lengthSec: number;
  lines: { english: string; words: ClipWord[] }[];
  newWords: string[];
  forChildren: boolean;
  status: ContentStatus;
}

export interface Prompt {
  id: string;
  berom: string;
  english: string;
  audio?: AudioRef;
  category: Category;
}

export interface ContentBundle {
  speakers: Speaker[];
  lexicon: LexiconEntry[];
  units: Unit[];
  lessons: Lesson[];
  clips: Clip[];
  prompts: Prompt[];
}
