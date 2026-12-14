-- Lemmot initial schema.
-- Content tables mirror src/content/types.ts. Learners read approved content;
-- only content-team members (profiles.role in editor/reviewer/admin) can write it.
-- Learner data (progress, consent, contributions) is private to each account.

create extension if not exists pgcrypto;

-- ---------- people ----------
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text,
  role text not null default 'learner' check (role in ('learner', 'editor', 'reviewer', 'admin')),
  dialect_area text,
  credit text not null default 'name' check (credit in ('name', 'anonymous')),
  parent_id uuid references public.profiles(id),        -- set for child profiles
  is_child boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.is_staff() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('editor', 'reviewer', 'admin'));
$$;

create table public.speakers (
  id text primary key,                 -- e.g. S01
  name text not null,
  role text not null check (role in ('Elder', 'Teacher', 'Creator', 'Speaker')),
  dialect_area text not null,
  credit text not null default 'name' check (credit in ('name', 'anonymous')),
  consent_ref text not null,           -- signed release form reference
  bio_audio text
);

-- ---------- master lexicon ----------
create table public.lexicon_entries (
  id text primary key,
  spelling text not null,
  syllables text[] not null,
  tones text[] not null,
  gloss text[] not null,
  pos text not null,
  category text not null,
  picture text,
  audio jsonb,                         -- AudioRef: normal, slow, speakerId, syllableTimes, pitch
  examples jsonb not null default '[]',
  related text[] not null default '{}',
  dialect_notes text,
  restricted boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'recorded', 'approved')),
  approved_by uuid references public.profiles(id),
  updated_at timestamptz not null default now(),
  constraint tones_match_syllables check (cardinality(tones) = cardinality(syllables))
);
create index on public.lexicon_entries (status);
create index on public.lexicon_entries (category);

create table public.recordings (
  id uuid primary key default gen_random_uuid(),
  entry_id text references public.lexicon_entries(id) on delete cascade,
  speed text not null check (speed in ('normal', 'slow')),
  speaker_id text references public.speakers(id),
  take int not null,
  path text not null,                  -- storage path of the WAV master
  delivery_path text,                  -- compressed file served to the app
  seconds real,
  created_at timestamptz not null default now()
);

-- ---------- course ----------
create table public.units (
  id text primary key,
  "order" int not null,
  title text not null,
  description text not null,
  banner text,
  lesson_ids text[] not null default '{}'
);

create table public.lessons (
  id text primary key,
  unit_id text not null references public.units(id),
  "order" int not null,
  title text not null,
  minutes int not null default 5,
  new_words text[] not null default '{}',
  items jsonb not null default '[]',   -- ExerciseItem[]
  status text not null default 'draft' check (status in ('draft', 'approved'))
);

-- ---------- watch ----------
create table public.clips (
  id text primary key,
  title text not null,
  caption text,
  creator_id text references public.speakers(id),
  dialect_area text,
  video jsonb not null,                -- { hd, saver, poster }
  length_sec int,
  lines jsonb not null default '[]',   -- word-timed subtitles
  new_words text[] not null default '{}',
  for_children boolean not null default false,
  publish_on date,
  status text not null default 'draft' check (status in ('draft', 'recorded', 'approved'))
);

-- ---------- speak ----------
create table public.prompts (
  id text primary key,
  berom text not null,
  english text not null,
  audio jsonb,
  category text not null
);

create table public.consents (
  user_id uuid primary key references auth.users on delete cascade,
  use_for_learning boolean not null default false,
  use_for_training boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.contributions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  prompt_id text references public.prompts(id),
  path text not null,
  noise_level real,
  consent_learning boolean not null,   -- consent at the time of recording
  consent_training boolean not null,
  review text not null default 'pending' check (review in ('pending', 'approved', 're-record', 'restricted')),
  reviewer_id uuid references public.profiles(id),
  review_note text,
  withdrawn_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.word_requests (
  id uuid primary key default gen_random_uuid(),
  query text not null,
  user_id uuid references auth.users on delete set null,
  created_at timestamptz not null default now()
);

-- ---------- learner progress (same shape as src/lib/progress.ts) ----------
create table public.progress (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------- row-level security ----------
alter table public.profiles enable row level security;
alter table public.speakers enable row level security;
alter table public.lexicon_entries enable row level security;
alter table public.recordings enable row level security;
alter table public.units enable row level security;
alter table public.lessons enable row level security;
alter table public.clips enable row level security;
alter table public.prompts enable row level security;
alter table public.consents enable row level security;
alter table public.contributions enable row level security;
alter table public.word_requests enable row level security;
alter table public.progress enable row level security;

-- Public content: everyone reads approved, unrestricted items; staff read and write all.
create policy "read approved words" on public.lexicon_entries for select using ((status = 'approved' and not restricted) or public.is_staff());
create policy "staff write words" on public.lexicon_entries for all using (public.is_staff()) with check (public.is_staff());
create policy "read units" on public.units for select using (true);
create policy "staff write units" on public.units for all using (public.is_staff()) with check (public.is_staff());
create policy "read approved lessons" on public.lessons for select using (status = 'approved' or public.is_staff());
create policy "staff write lessons" on public.lessons for all using (public.is_staff()) with check (public.is_staff());
create policy "read approved clips" on public.clips for select using ((status = 'approved' and (publish_on is null or publish_on <= current_date)) or public.is_staff());
create policy "staff write clips" on public.clips for all using (public.is_staff()) with check (public.is_staff());
create policy "read prompts" on public.prompts for select using (true);
create policy "staff write prompts" on public.prompts for all using (public.is_staff()) with check (public.is_staff());
create policy "read speakers" on public.speakers for select using (true);
create policy "staff write speakers" on public.speakers for all using (public.is_staff()) with check (public.is_staff());
create policy "staff recordings" on public.recordings for all using (public.is_staff()) with check (public.is_staff());

-- Private learner data: only the owner (and parents for child profiles).
create policy "own profile" on public.profiles for select using (id = auth.uid() or parent_id = auth.uid() or public.is_staff());
create policy "update own profile" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));
create policy "own consent" on public.consents for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own progress" on public.progress for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own contributions" on public.contributions for select using (user_id = auth.uid() or public.is_staff());
create policy "add contributions (adults only)" on public.contributions for insert with check (
  user_id = auth.uid() and not exists (select 1 from public.profiles where id = auth.uid() and is_child)
);
create policy "withdraw own" on public.contributions for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "reviewers review" on public.contributions for update using (public.is_staff()) with check (public.is_staff());
create policy "anyone can ask for a word" on public.word_requests for insert with check (true);
create policy "staff read requests" on public.word_requests for select using (public.is_staff());

-- New account → profile row.
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name) values (new.id, coalesce(new.raw_user_meta_data->>'name', ''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- ---------- storage ----------
-- recordings: WAV masters and delivery files (staff upload; app reads delivery files)
-- contributions: learner voice recordings (private to owner and reviewers)
insert into storage.buckets (id, name, public) values ('recordings', 'recordings', true) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('contributions', 'contributions', false) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict do nothing;

create policy "staff upload recordings" on storage.objects for insert with check (bucket_id in ('recordings', 'media') and public.is_staff());
create policy "staff manage recordings" on storage.objects for update using (bucket_id in ('recordings', 'media') and public.is_staff());
create policy "owner uploads contribution" on storage.objects for insert with check (bucket_id = 'contributions' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "owner and reviewers read contribution" on storage.objects for select using (bucket_id = 'contributions' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_staff()));
create policy "owner deletes contribution" on storage.objects for delete using (bucket_id = 'contributions' and (storage.foldername(name))[1] = auth.uid()::text);
