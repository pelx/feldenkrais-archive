-- ============================================================
-- Feldenkrais Archive — Supabase Schema
-- Run in: Supabase Dashboard → SQL Editor
-- ============================================================

-- ── Extensions ───────────────────────────────────────────────
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";   -- fuzzy search

-- ============================================================
-- AUTH LAYER
-- auth.users is managed by Supabase — we extend it only
-- ============================================================

create table public.profile (
  id            uuid primary key references auth.users(id) on delete cascade,
  display_name  text,
  avatar_url    text,
  role          text not null default 'viewer'
                  check (role in ('admin','editor','viewer')),
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profile (id, display_name)
  values (new.id, new.raw_user_meta_data->>'display_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Expose role in JWT so client can read without a DB call
create or replace function public.custom_access_token_hook(event jsonb)
returns jsonb language plpgsql stable security definer as $$
declare
  claims  jsonb;
  user_role text;
begin
  select role into user_role from public.profile where id = (event->>'user_id')::uuid;
  claims := event->'claims';
  claims := jsonb_set(claims, '{user_role}', to_jsonb(user_role));
  return jsonb_set(event, '{claims}', claims);
end;
$$;

-- ============================================================
-- AMHERST LAYER  (read-only reference data, seeded once)
-- ============================================================

create table public.amherst_volume (
  id             int primary key,
  volume_number  int not null unique,
  title          text not null,
  storage_path   text,           -- e.g. 'amherst/volume-01.pdf'
  total_pages    int,
  imported_at    timestamptz default now()
);

create table public.amherst_session (
  id              int primary key,   -- matches Session ID from xlsx
  volume_id       int references public.amherst_volume(id),
  volume_title    text,
  session_date    date,
  session_part    text,              -- Morning / Afternoon
  type            text,              -- ATM / Talk / FI
  title           text not null,
  key_content     text,
  search_vector   tsvector generated always as (
    to_tsvector('english', coalesce(title,'') || ' ' || coalesce(key_content,''))
  ) stored
);

create index idx_amherst_session_search on public.amherst_session using gin(search_vector);
create index idx_amherst_session_volume on public.amherst_session(volume_id);
create index idx_amherst_session_date   on public.amherst_session(session_date);
create index idx_amherst_session_type   on public.amherst_session(type);

create table public.atm_lesson (
  id             int primary key,
  session_id     int not null references public.amherst_session(id),
  volume_id      int references public.amherst_volume(id),
  atm_number     int,
  title          text not null,
  position       text,
  key_movements  text,
  themes         text,
  search_vector  tsvector generated always as (
    to_tsvector('english',
      coalesce(title,'') || ' ' || coalesce(key_movements,'') || ' ' || coalesce(themes,''))
  ) stored
);

create index idx_atm_session   on public.atm_lesson(session_id);
create index idx_atm_search    on public.atm_lesson using gin(search_vector);

create table public.talk (
  id              int primary key,
  session_id      int not null references public.amherst_session(id),
  volume_id       int references public.amherst_volume(id),
  talk_date       date,
  title           text not null,
  core_idea       text,
  notable_quotes  text,
  search_vector   tsvector generated always as (
    to_tsvector('english',
      coalesce(title,'') || ' ' || coalesce(core_idea,'') || ' ' || coalesce(notable_quotes,''))
  ) stored
);

create index idx_talk_session on public.talk(session_id);
create index idx_talk_search  on public.talk using gin(search_vector);

create table public.toc_entry (
  id            int primary key,
  session_id    int references public.amherst_session(id),
  volume_id     text,
  volume        text,
  record_date   date,
  title         text,
  notes         text,
  csv_topic_id  int
);

create index idx_toc_session on public.toc_entry(session_id);

-- Transcript: one row per session, immutable after import
create table public.amherst_transcript (
  id            int primary key,
  session_id    int not null unique references public.amherst_session(id),
  volume_id     int references public.amherst_volume(id),
  page_start    int,
  page_end      int,
  content       text not null,
  content_search tsvector generated always as (
    to_tsvector('english', content)
  ) stored,
  imported_at   timestamptz default now()
);

create index idx_transcript_session on public.amherst_transcript(session_id);
create index idx_transcript_search  on public.amherst_transcript using gin(content_search);

-- ============================================================
-- SUSSEX LAYER
-- ============================================================

create table public.sussex_lesson (
  name                text primary key,   -- S9-001 … S9-567
  year                int,
  segment             int,
  teacher             text,
  type                text,
  tag                 text,
  topic               text,
  duration            text,
  storage_path        text,               -- Supabase Storage path to recording
  amherst_session_id  int references public.amherst_session(id),
  search_vector       tsvector generated always as (
    to_tsvector('english',
      coalesce(name,'') || ' ' || coalesce(teacher,'') || ' ' || coalesce(topic,''))
  ) stored
);

create index idx_sussex_amherst on public.sussex_lesson(amherst_session_id);
create index idx_sussex_search  on public.sussex_lesson using gin(search_vector);
create index idx_sussex_year    on public.sussex_lesson(year, segment);

create table public.ah_sussex_atm (
  id                  int primary key,
  sussex_name         text not null references public.sussex_lesson(name),
  amherst_session_id  int references public.amherst_session(id),
  ah_title            text,
  ah_date             date
);

create index idx_ah_sussex_name    on public.ah_sussex_atm(sussex_name);
create index idx_ah_sussex_session on public.ah_sussex_atm(amherst_session_id);

create table public.ay_source (
  id         text primary key,   -- 'AY 001'
  source     text not null,
  atm_title  text not null,
  search_vector tsvector generated always as (
    to_tsvector('english', coalesce(atm_title,''))
  ) stored
);

create index idx_ay_search on public.ay_source using gin(search_vector);

create table public.ay_sussex_atm (
  id             int primary key,
  sussex_name    text not null references public.sussex_lesson(name),
  ay_source_id   text references public.ay_source(id),
  sussex_title   text,
  ay_title       text,
  year           int,
  segment        int
);

create index idx_ay_sussex_name   on public.ay_sussex_atm(sussex_name);
create index idx_ay_sussex_source on public.ay_sussex_atm(ay_source_id);

-- User-authored transcripts for Sussex lessons (many per lesson)
create table public.sussex_transcript (
  id           uuid primary key default uuid_generate_v4(),
  sussex_name  text not null references public.sussex_lesson(name),
  user_id      uuid not null references public.profile(id),
  title        text,
  content      text not null,
  is_public    boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index idx_sussex_transcript_lesson on public.sussex_transcript(sussex_name);
create index idx_sussex_transcript_user   on public.sussex_transcript(user_id);

-- ============================================================
-- USER CONTENT  (notes, bookmarks)
-- ============================================================

-- entity_type: 'amherst_session' | 'atm_lesson' | 'talk' | 'sussex_lesson'
create table public.note (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references public.profile(id),
  entity_type  text not null,
  entity_id    text not null,   -- text to accommodate 'S9-001' style keys
  content      text not null,
  is_public    boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index idx_note_user   on public.note(user_id);
create index idx_note_entity on public.note(entity_type, entity_id);

create table public.bookmark (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references public.profile(id),
  entity_type  text not null,
  entity_id    text not null,
  label        text,
  created_at   timestamptz not null default now(),
  unique(user_id, entity_type, entity_id)
);

create index idx_bookmark_user   on public.bookmark(user_id);
create index idx_bookmark_entity on public.bookmark(entity_type, entity_id);

-- ============================================================
-- UPDATED_AT TRIGGERS
-- ============================================================

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_updated_at before update on public.profile
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.sussex_transcript
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.note
  for each row execute function public.set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

-- Amherst reference tables: readable by all authenticated users
alter table public.amherst_volume     enable row level security;
alter table public.amherst_session    enable row level security;
alter table public.atm_lesson         enable row level security;
alter table public.talk               enable row level security;
alter table public.toc_entry          enable row level security;
alter table public.amherst_transcript enable row level security;
alter table public.sussex_lesson      enable row level security;
alter table public.ah_sussex_atm      enable row level security;
alter table public.ay_source          enable row level security;
alter table public.ay_sussex_atm      enable row level security;

-- Read-only for authenticated users
create policy "authenticated read" on public.amherst_volume     for select using (auth.role() = 'authenticated');
create policy "authenticated read" on public.amherst_session    for select using (auth.role() = 'authenticated');
create policy "authenticated read" on public.atm_lesson         for select using (auth.role() = 'authenticated');
create policy "authenticated read" on public.talk               for select using (auth.role() = 'authenticated');
create policy "authenticated read" on public.toc_entry          for select using (auth.role() = 'authenticated');
create policy "authenticated read" on public.amherst_transcript for select using (auth.role() = 'authenticated');
create policy "authenticated read" on public.sussex_lesson      for select using (auth.role() = 'authenticated');
create policy "authenticated read" on public.ah_sussex_atm      for select using (auth.role() = 'authenticated');
create policy "authenticated read" on public.ay_source          for select using (auth.role() = 'authenticated');
create policy "authenticated read" on public.ay_sussex_atm      for select using (auth.role() = 'authenticated');

-- Admin write on reference data (use service_role key for seeding)
create policy "admin write" on public.amherst_volume     for all using ((auth.jwt()->>'user_role') = 'admin');
create policy "admin write" on public.amherst_session    for all using ((auth.jwt()->>'user_role') = 'admin');
create policy "admin write" on public.atm_lesson         for all using ((auth.jwt()->>'user_role') = 'admin');
create policy "admin write" on public.talk               for all using ((auth.jwt()->>'user_role') = 'admin');
create policy "admin write" on public.toc_entry          for all using ((auth.jwt()->>'user_role') = 'admin');
create policy "admin write" on public.amherst_transcript for all using ((auth.jwt()->>'user_role') = 'admin');
create policy "admin write" on public.sussex_lesson      for all using ((auth.jwt()->>'user_role') = 'admin');
create policy "admin write" on public.ah_sussex_atm      for all using ((auth.jwt()->>'user_role') = 'admin');
create policy "admin write" on public.ay_source          for all using ((auth.jwt()->>'user_role') = 'admin');
create policy "admin write" on public.ay_sussex_atm      for all using ((auth.jwt()->>'user_role') = 'admin');

-- Sussex transcripts: own + public
alter table public.sussex_transcript enable row level security;
create policy "read own or public" on public.sussex_transcript
  for select using (auth.uid() = user_id or is_public = true);
create policy "insert own" on public.sussex_transcript
  for insert with check (auth.uid() = user_id);
create policy "update own" on public.sussex_transcript
  for update using (auth.uid() = user_id);
create policy "delete own" on public.sussex_transcript
  for delete using (auth.uid() = user_id);

-- Notes: own + public
alter table public.note enable row level security;
create policy "read own or public" on public.note
  for select using (auth.uid() = user_id or is_public = true);
create policy "insert own" on public.note
  for insert with check (auth.uid() = user_id);
create policy "update own" on public.note
  for update using (auth.uid() = user_id);
create policy "delete own" on public.note
  for delete using (auth.uid() = user_id);

-- Bookmarks: own only
alter table public.bookmark enable row level security;
create policy "own only" on public.bookmark
  for all using (auth.uid() = user_id);

-- Profile: own + public read
alter table public.profile enable row level security;
create policy "public read" on public.profile   for select using (true);
create policy "update own"  on public.profile   for update using (auth.uid() = id);
