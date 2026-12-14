# Lemmot: notes for Claude Code

Lemmot is an audio-first web app (installable PWA) for learning, hearing and sharing the
Berom language of Plateau State, Nigeria. Desktop-first web app now, mobile later.

## Commands
- `npm run dev`: dev server. Works with no backend on bundled sample content; Supabase needs
  `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` in `.env.local` (copy `.env.example`).
- `npm test`: unit tests (Vitest, config lives in `vite.config.ts`). Keep them green.
  Single test: `npx vitest run -t "streaks"`. Lib tests sit in `src/lib/lib.test.ts`; component tests next to the
  component (`src/features/lesson/LessonPlayer.test.tsx` shows how to mock `@/lib/audio` and force sample content).
- `npm run typecheck` / `npm run build` (build runs `tsc --noEmit` first). `noUnusedLocals`/`noUnusedParameters`
  are on, so an unused variable fails the build.
- `npm run lint`: oxlint (`.oxlintrc.json`, includes jsx-a11y and React hooks). ESLint/typescript-eslint is not
  used because it does not support TypeScript 7. Errors fail CI; warnings (React Compiler rules) are known debt.
  No formatter is configured.
- `npm run check:bundle`: learner budget (125 KiB gz JS loaded up front; fails if a studio chunk loads up front).
  Raise the budget only on purpose, in the PR that needs it.
- `npm run verify`: lint, test, build, bundle. CI (`.github/workflows/ci.yml`) runs the same on PRs and main,
  then deploys to Cloudflare Pages (PR previews, `main` to production). Setup steps: `docs/setup.md`.
- `npm run seed:gen`: regenerates `supabase/seed.sql` from `src/content/sample.ts`. Run it after changing sample
  content; CI fails if the seed is stale. New schema changes go in a new `supabase/migrations/NNNN_*.sql`
  (never edit an applied migration); `.github/workflows/db.yml` validates them and applies them to staging.

## Workflow
- `main` is protected: every change goes through a PR with green CI, squash-merged. Branch as `type/short-name`.
- Pre-commit hook (`.githooks/`, installed by `npm install`) blocks commits on main and runs lint, typecheck,
  tests. Never bypass it with `--no-verify`; fix the cause.
- Logic in `src/lib`: write the failing test first. New interaction: add a component test.
- Before calling work done: `/verify`. Before a PR: the `code-reviewer` subagent. `/ship` does the whole path.
  Use the `test-writer` subagent when a change lacks tests.
- Commits: Conventional Commits (`feat(lesson): …`), body says why.
- An edit hook runs oxlint on each file Claude changes; fix its errors before moving on.

## Where things are
- `src/content/types.ts`: the content model. One master lexicon feeds lessons, review and the dictionary.
- `src/content/sample.ts`: placeholder content. `src/content/repo.ts`: loads from Supabase when `.env.local` has keys, else the sample.
  Supabase loads only `status='approved'` and `restricted=false` rows. `ContentProvider.tsx` falls back to sample on load failure.
- `src/lib/supabase.ts`: `supabase` client (null without keys) and `hasBackend`. Import alias `@/` maps to `src/`.
- `src/lib/`: pure logic with tests: `srs.ts` (review timing), `streak.ts` (forgiving streaks), `exercises.ts` (answer checking), `review.ts` (review sessions), `text.ts` (tone-mark-insensitive search, tone contours), `pitch.ts` (tone feedback), `recorder.ts` (mic, WAV), `audio.ts` (playback, placeholder tone hum), `progress.ts` (learner state, local-first).
- `src/features/lesson/`: lesson player and the six v1 exercise types.
- `src/screens/`: onboarding, Today, Learn (path), Words (dictionary), Entry, Me. `Placeholders.tsx`: Watch and Speak (next slices).
- `src/studio/`: content tools at `/studio` (word list editor, recording station). Learner code reaches it only
  through the `React.lazy` imports in `src/studioRoutes.ts`; lint (`no-restricted-imports`) blocks any other import.
  Studio chunks are named `studio-*` and left out of the offline precache. No client auth gate yet. Without
  Supabase it saves drafts to localStorage.
- `supabase/migrations/`: database schema with row-level security.
- `docs/content-inventory.md`: everything the content team must produce, and in what order.

## Dependencies
Versions are exact pins (no `^`): TypeScript 7, Vite 8, Vitest 5, React 19, react-router-dom 7. Keep them exact.

## Design source
The approved designs and clickable prototypes live on the Claude design canvas "Lemmot Foundations"
(pages: v1 · launch, Full vision, Screens, Foundations). Match them. Tokens are in
`src/styles/tokens.css`; every text/background pair there meets WCAG AA.

## Rules that matter
- **Never invent Berom.** All Berom text in sample data is a marked placeholder like `[Berom: mother]`.
  Real words, spellings and recordings come from fluent speakers and the community council.
- **Tone marks must render.** Use the bundled Berom font subsets (`public/fonts`, see `scripts/fonts.md`);
  stock web-font subsets drop U+0302 and U+030C. Berom text line-height ≥ 1.5.
- **Audio first.** Every Berom word or phrase gets a play button. Missing audio falls back to a tone hum.
- **Restricted speech** (`restricted: true`) never reaches learners, lessons, search or training data.
- **Consent is explicit and reversible.** Two separate switches (learning, training); withdrawal must work.
  Child profiles never record or reply (enforced in RLS too).
- **Calm, not addictive.** No leaderboards, currency or guilt. Celebrate effort. One gentle reminder max.
- **Accessibility:** real buttons and links, 48px targets, screen-reader labels on icon buttons,
  never colour alone for right/wrong, respect reduce-motion, layouts hold at 200% text.
- **Low-end phones, costly data:** keep the learner bundle small (studio is lazy-loaded), cache content offline.
- Copy voice: warm, brief, "you". Never shame missed days.

## v1 scope (agreed)
Onboarding (Welcome → Why → Daily goal → Consent) · Today · Learn path · exercises: pick the picture,
match pairs, build the sentence, tone pick, listen and choose, listen and repeat · review · Watch
(one "For you" feed, no replies, tap-a-word, Learn button, desktop grid) · full dictionary (one speaker
per word) · Speak (prompts, consent, Your voice, withdraw) · Reviewer mode · sign-up after the first
lesson (phone, Google, email) · parent and child profiles · offline, loading, error, empty states.
Later: dialect and placement onboarding, fill the gap, minimal pairs, say what you see, Watch replies,
feed tabs, culture notes, more speakers per word.

## What's next (in order)
See `docs/roadmap.md`.
