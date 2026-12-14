# Build roadmap

## v1 goal
The v1 scope in `CLAUDE.md`, live with real, approved content: the launch checklist in
`docs/content-inventory.md` §13 (about 150 words, 15 lessons and 180 exercise items, 450 recordings,
60 pictures, 90 clips, 300 Speak prompts, 3+ reviewers, all consent texts with audio).

**Content is the critical path.** Governance decisions and recordings take calendar time that code
can't shorten. Engineering builds what unblocks the content team first, then learner features.

## Done
- **Slice 1:** React + Vite + TypeScript PWA, Supabase schema with row-level security, app shell,
  onboarding, Today, Learn path, dictionary, Me, lesson player with all six exercise types,
  recording with tone coaching, review and forgiving streaks, studio word list editor and
  recording station.
- **Dev workflow:** lint (oxlint with a11y), unit and component tests, CI with bundle budget,
  pre-commit hook, protected `main`, review and test subagents, `/verify` and `/ship`.

## Milestones (in order)
0. **Foundations** *(in progress)*: Cloudflare Pages deploys with PR previews, Supabase staging
   with migrations applied by CI, migrations and seed validated on every PR, seed generated from
   the sample content. Remaining: the account and secret setup in `docs/setup.md`.
1. **Accounts and sync**: Supabase auth (phone OTP, Google, email OTP), "Save your progress" after
   the first lesson, sync the `progress` table, account gate on Speak, profile row on sign-up.
2. **Studio, part 2** *(moved up: unblocks content authoring)*: lesson builder (pick lexicon items
   per exercise type), approval queue, audio delivery (Opus, loudness-normalised), staff-only
   access to `/studio`. Clip subtitle timing tool can follow in milestone 5.
3. **Reviewer mode**: queue of pending contributions and content, Approve / Re-record / Restricted,
   notes.
4. **Speak**: daily prompts, noise check, upload to `contributions`, Your voice (counts, credit,
   withdraw), consent stored server-side.
5. **Watch**: vertical player with HD/Saver, word-timed subtitles with tap-a-word card, Learn
   sheet, Today's clip, end-of-feed card, desktop grid. Clip subtitle timing tool in the studio.
6. **Offline packs**: download a unit's audio and pictures for offline use (`src/lib/offline.ts`).
7. **Parent and child profiles**: parent account with child profile, child-safe content filter.
8. **Tone feedback calibration**: use annotated reference recordings (syllable times, pitch);
   replace the even-split heuristic in `src/lib/pitch.ts`.
9. **Launch hardening**: every loading, error, empty and offline state; accessibility audit;
   low-end phone performance test; privacy and terms pages; production Supabase project and
   custom domain; clear the lint warnings.

## Content track (outside the code, start now)
Per `docs/content-inventory.md` "order of work": governance decisions (spelling standard, dialects,
restricted speech, consent, credit, approval workflow), then speaker roster and a recording test.

## Known gaps
- Learner progress is stored on the device only (sync comes with accounts).
- Voice search shows a message: it needs Berom speech recognition (content-inventory §5.3).
- Placeholder audio is a synthesised tone hum until real recordings exist.
- `/studio` has no client-side auth gate yet (RLS still blocks writes without a staff role).
