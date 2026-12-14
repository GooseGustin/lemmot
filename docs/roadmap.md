# Build roadmap

## Done in this first slice
- Project setup: React + Vite + TypeScript PWA, Supabase client, design tokens, Berom font subsets.
- Data model and Supabase schema with row-level security and storage buckets.
- App shell: sidebar on desktop, tab bar on phones, dark mode, reduce motion.
- Onboarding (v1), Today, Learn path, dictionary (search without tone marks, entry with spelling
  by syllable, tone contour, "Spell it slowly", practise), Me with settings.
- Lesson player: all six v1 exercise types, feedback, completion, Enter to check/continue.
- Recording with live level, waveform comparison, simple tone coaching, hold Space to record.
- Review (spaced repetition) and forgiving streaks with freezes.
- Studio: word list editor (validate, import/export JSON and CSV) and recording station
  (3 takes, pick best, trim, 48 kHz 24-bit WAV masters, zip download or Supabase upload).
- 18 unit tests for the core logic.

## Next slices (suggested order)
1. **Accounts and sync**: Supabase auth (phone OTP, Google, email OTP), "Save your progress" after
   the first lesson, sync `progress` table, account gate on Speak.
2. **Speak**: daily prompts, noise check, upload to `contributions`, Your voice (counts, credit,
   withdraw), consent stored server-side.
3. **Reviewer mode**: queue of pending contributions, Approve / Re-record / Restricted, notes.
4. **Watch**: vertical player with HD/Saver, word-timed subtitles with tap-a-word card, Learn
   sheet, Today's clip, end-of-feed card, desktop grid.
5. **Studio, part 2**: lesson builder (pick lexicon items per exercise type), clip subtitle timing
   tool (suggest timings, correct, link words), approval queue, audio delivery (compress to Opus,
   loudness-normalise).
6. **Offline packs**: download a unit's audio and pictures for offline use.
7. **Child profiles**: parent account with child profile, child-safe content filter.
8. **Tone feedback calibration**: use annotated reference recordings (syllable times, pitch) once
   recorded; replace the even-split heuristic in `src/lib/pitch.ts`.

## Known gaps in this slice
- Learner progress is stored on the device only (sync comes with accounts).
- Voice search shows a message: it needs Berom speech recognition (content-inventory §5.3).
- Placeholder audio is a synthesised tone hum until real recordings exist.
