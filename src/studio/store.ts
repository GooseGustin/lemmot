import { useSyncExternalStore } from 'react';
import type { LexiconEntry } from '@/content/types';
import { fromRow, toRow } from '@/content/repo';
import { supabase } from '@/lib/supabase';

/**
 * The Studio's working copy of the lexicon. With Supabase configured it reads and
 * writes the `lexicon_entries` table (all statuses); without it, it keeps a local
 * draft in this browser that can be exported as JSON.
 */
const KEY = 'lemmot.studio.lexicon.v1';
let entries: LexiconEntry[] = [];
let loaded = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach((s) => s());

export const studio = {
  get: () => entries,
  subscribe(f: () => void) { subs.add(f); return () => subs.delete(f); },

  async init(seed: LexiconEntry[]) {
    if (loaded) return;
    loaded = true;
    if (supabase) {
      const { data, error } = await supabase.from('lexicon_entries').select('*').order('id');
      if (!error && data) { entries = data.map(fromRow); emit(); return; }
    }
    try { const raw = localStorage.getItem(KEY); entries = raw ? JSON.parse(raw) : structuredClone(seed); }
    catch { entries = structuredClone(seed); }
    emit();
  },

  async save(e: LexiconEntry): Promise<string | null> {
    const err = validate(e, entries);
    if (err) return err;
    if (supabase) {
      const { error } = await supabase.from('lexicon_entries').upsert(toRow(e));
      if (error) return error.message;
    }
    const i = entries.findIndex((x) => x.id === e.id);
    entries = i >= 0 ? entries.map((x) => (x.id === e.id ? e : x)) : [...entries, e];
    persist();
    return null;
  },

  async remove(id: string) {
    if (supabase) await supabase.from('lexicon_entries').delete().eq('id', id);
    entries = entries.filter((e) => e.id !== id);
    persist();
  },

  replaceAll(next: LexiconEntry[]) { entries = next; persist(); },
  exportJson: () => JSON.stringify(entries, null, 2)
};

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(entries)); } catch { /* quota */ }
  emit();
}

export function validate(e: LexiconEntry, all: LexiconEntry[]): string | null {
  if (!/^[a-z0-9-]+$/.test(e.id)) return 'ID: use lower-case letters, numbers and dashes only.';
  if (!e.gloss.length || !e.gloss[0].trim()) return 'Add at least one English meaning.';
  if (!e.spelling.trim()) return 'Add the spelling.';
  if (e.syllables.length === 0) return 'Add at least one syllable.';
  if (e.tones.length !== e.syllables.length) return `Each syllable needs a tone (${e.syllables.length} syllables, ${e.tones.length} tones).`;
  const missing = e.related.filter((r) => !all.some((x) => x.id === r));
  if (missing.length) return `Related word not found: ${missing.join(', ')}`;
  if (e.status === 'approved' && !e.audio?.normal) return 'An entry needs a recording before it can be approved.';
  return null;
}

export function useStudioLexicon() {
  return useSyncExternalStore(studio.subscribe, studio.get, studio.get);
}
