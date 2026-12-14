# Environments setup

Lemmot has two hosted pieces: the web app on **Cloudflare Pages** and the backend on **Supabase**.
Until both are configured, CI still passes: the deploy and migrate steps print a notice and skip,
and the app runs on bundled sample content.

| Environment | Web app | Database | Deployed from |
|---|---|---|---|
| Preview | a branch alias like `https://chore-m0-foundations.lemmot.pages.dev` (lowercased, `/` → `-`; the exact URL is in the CI run summary) | staging | every same-repo pull request |
| Production | `https://lemmot.pages.dev` (custom domain later) | staging for now; a production project before launch | `main` |

Staging holds placeholder content only (`supabase/seed.sql`). Never load the seed into production.

**Until the production Supabase project exists, the production URL is for the team only.** Don't
announce it or invite learners or speakers: their sign-ups, consent records and recordings would land in
staging next to placeholder data.

## 1. Supabase staging project

1. Create a Supabase account owned by the project (not a personal account that may leave).
2. New project: name `lemmot-staging`, region closest to Nigeria (Frankfurt, `eu-central-1`, or
   whichever is closest at the time), a strong database password stored in your password manager.
3. Note the **project ref** (in the URL: `supabase.com/dashboard/project/<ref>`), the **Project URL**
   and the client key (Project Settings → API Keys): the **publishable** key, or the legacy **anon
   public** key on older dashboards. Never use the secret / `service_role` key in the app.
4. Create an **access token**: Account → Access Tokens.
5. Apply the schema and the placeholder seed once, from this repo:
   ```sh
   npx supabase@3.6.0 login
   npx supabase@3.6.0 init            # only if supabase/config.toml does not exist
   ```
   In the new `supabase/config.toml`, set `[db] major_version` to the staging project's Postgres
   major version (Project Settings → Infrastructure), and commit the file in a PR. CI then validates
   against the same version instead of the CLI default.
   ```sh
   npx supabase@3.6.0 link --project-ref <ref>
   npx supabase@3.6.0 db push --include-seed
   ```
   After this, CI applies new migrations to staging on every merge to `main`.
6. Make yourself an admin so the studio can write:
   sign in to the app once, then in the SQL editor run
   `update profiles set role = 'admin' where id = '<your auth user id>';`

## 2. Cloudflare Pages project

1. Create the Pages project (direct upload, production branch `main`):
   ```sh
   npx wrangler@4.173.1 login
   npx wrangler@4.173.1 pages project create lemmot --production-branch=main
   ```
2. Create an **API token**: Cloudflare dashboard → My Profile → API Tokens → Create Token →
   template "Edit Cloudflare Workers", or a custom token with **Account · Cloudflare Pages · Edit**.
3. Note your **Account ID** (dashboard sidebar, or `npx wrangler@4.173.1 whoami`).

## 3. GitHub settings

Repository → Settings → Secrets and variables → Actions.

**Secrets**
| Name | Value |
|---|---|
| `CLOUDFLARE_API_TOKEN` | token from 2.2 |
| `CLOUDFLARE_ACCOUNT_ID` | account ID from 2.3 |

**Variables** (public values; the anon key is safe to expose because row-level security protects data)
| Name | Value |
|---|---|
| `VITE_SUPABASE_URL` | Project URL from 1.3 |
| `VITE_SUPABASE_ANON_KEY` | anon key from 1.3 |

**Environment `staging`** (Settings → Environments → New environment), with these secrets and variable:
| Kind | Name | Value |
|---|---|---|
| secret | `SUPABASE_ACCESS_TOKEN` | token from 1.4 |
| secret | `SUPABASE_DB_PASSWORD` | database password from 1.2 |
| variable | `SUPABASE_PROJECT_REF` | ref from 1.3 |

Then re-run the latest CI run on `main`: it deploys to `https://lemmot.pages.dev`.

## 4. Local development against staging

Copy `.env.example` to `.env.local` and fill in the two `VITE_SUPABASE_*` values. Without them the
app uses sample content, which is fine for most work.

## Notes
- Deploy and migrations run as separate workflows on `main`, with no ordering. When a change needs a new
  migration, merge the migration in its own PR first, then the code that uses it.
- SPA routing: Cloudflare Pages serves `index.html` for unknown paths because the build has no
  `404.html`. Don't add one.
- Cache headers live in `public/_headers`. `sw.js` and `index.html` must stay `no-cache`, or learners
  get stuck on an old version.
- The seed is generated: edit `src/content/sample.ts`, then `npm run seed:gen`. CI fails if
  `supabase/seed.sql` is out of date.
