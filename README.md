# Lemmot

Hear it. Speak it. Keep it alive. An audio-first app for learning, hearing and sharing the
Berom language of Plateau State, Nigeria.

## Run it
```sh
npm install
npm run dev        # http://localhost:5173 — works offline on sample content
npm test
```

Content tools for the language team: http://localhost:5173/studio

## Connect Supabase (optional)
1. Create a Supabase project.
2. Run `supabase/migrations/0001_init.sql` (SQL editor, or `supabase db push`).
3. Copy `.env.example` to `.env.local` and fill in the project URL and anon key.
4. Give content-team accounts a role: `update profiles set role = 'editor' where id = '…';`

Without keys the app uses bundled placeholder content and keeps progress in the browser.

## Docs
- `CLAUDE.md`: project rules and structure (also read by Claude Code)
- `docs/roadmap.md`: what's built and what's next
- `docs/content-inventory.md`: every piece of content v1 needs, and where to start
- `scripts/fonts.md`: why the app ships its own Berom font subsets

Fonts: Noto Sans and Noto Serif, SIL Open Font License (`public/fonts/OFL.txt`).
