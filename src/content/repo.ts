import type { ContentBundle, LexiconEntry } from './types';
import { sampleContent } from './sample';
import { supabase } from '@/lib/supabase';

/**
 * Where content comes from. The app only talks to this interface, so the content
 * team can move from the bundled sample to Supabase without UI changes.
 */
export interface ContentSource {
  load(): Promise<ContentBundle>;
}

export const localSource: ContentSource = {
  async load() {
    return withoutRestricted(sampleContent);
  }
};

/** Reads approved content from Supabase (schema: supabase/migrations/0001_init.sql). */
export const supabaseSource: ContentSource = {
  async load() {
    if (!supabase) throw new Error('Supabase is not configured');
    const [lex, units, lessons, clips, prompts, speakers] = await Promise.all([
      supabase.from('lexicon_entries').select('*').eq('status', 'approved').eq('restricted', false),
      supabase.from('units').select('*').order('order'),
      supabase.from('lessons').select('*').order('order'),
      supabase.from('clips').select('*').eq('status', 'approved'),
      supabase.from('prompts').select('*'),
      supabase.from('speakers').select('*')
    ]);
    for (const r of [lex, units, lessons, clips, prompts, speakers]) if (r.error) throw r.error;
    return {
      lexicon: (lex.data ?? []).map(fromRow),
      units: (units.data ?? []).map((u) => ({ id: u.id, order: u.order, title: u.title, description: u.description, banner: u.banner ?? undefined, lessonIds: u.lesson_ids })),
      lessons: (lessons.data ?? []).map((l) => ({ id: l.id, unitId: l.unit_id, order: l.order, title: l.title, minutes: l.minutes, newWords: l.new_words, items: l.items })),
      clips: (clips.data ?? []).map((c) => ({ id: c.id, title: c.title, caption: c.caption, creatorId: c.creator_id, dialectArea: c.dialect_area, video: c.video, lengthSec: c.length_sec, lines: c.lines, newWords: c.new_words, forChildren: c.for_children, status: c.status })),
      prompts: (prompts.data ?? []).map((p) => ({ id: p.id, berom: p.berom, english: p.english, audio: p.audio ?? undefined, category: p.category })),
      speakers: (speakers.data ?? []).map((s) => ({ id: s.id, name: s.name, role: s.role, dialectArea: s.dialect_area, credit: s.credit, consentRef: s.consent_ref }))
    };
  }
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function fromRow(r: any): LexiconEntry {
  return {
    id: r.id, spelling: r.spelling, syllables: r.syllables, tones: r.tones, gloss: r.gloss, pos: r.pos, category: r.category,
    picture: r.picture ?? undefined, audio: r.audio ?? undefined, examples: r.examples ?? [], related: r.related ?? [],
    dialectNotes: r.dialect_notes ?? undefined, restricted: r.restricted, status: r.status
  };
}

export function toRow(e: LexiconEntry) {
  return {
    id: e.id, spelling: e.spelling, syllables: e.syllables, tones: e.tones, gloss: e.gloss, pos: e.pos, category: e.category,
    picture: e.picture ?? null, audio: e.audio ?? null, examples: e.examples, related: e.related,
    dialect_notes: e.dialectNotes ?? null, restricted: e.restricted, status: e.status
  };
}

/** Restricted speech never reaches learners, whatever the source. */
export function withoutRestricted(b: ContentBundle): ContentBundle {
  const hidden = new Set(b.lexicon.filter((e) => e.restricted).map((e) => e.id));
  return { ...b, lexicon: b.lexicon.filter((e) => !hidden.has(e.id)) };
}

export const contentSource: ContentSource = supabase ? supabaseSource : localSource;
