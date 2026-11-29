-- ============================================================================
-- FreeTree database schema
-- Run this file in the Supabase SQL editor before your first deploy.
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Profiles: exactly one per auth user. `username` is the public URL slug.
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade not null unique,
  username text unique not null check (username ~ '^[a-z0-9-]{3,30}$'),
  display_name text not null default '',
  bio text default '',
  avatar_url text,
  theme jsonb not null default '{"bg":"#ffffff","button":"#000000","buttonText":"#ffffff","style":"solid"}'::jsonb,
  created_at timestamptz not null default timezone('utc'::text, now())
);

-- ---------------------------------------------------------------------------
-- Links: ordered list shown on the public profile.
-- ---------------------------------------------------------------------------
create table if not exists public.links (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles (id) on delete cascade not null,
  title text not null,
  subtitle text,
  url text not null check (url ~* '^https?://'),
  icon text,
  position integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc'::text, now())
);

-- ---------------------------------------------------------------------------
-- Anonymous profile views. No IP addresses or user agents are stored.
-- ---------------------------------------------------------------------------
create table if not exists public.profile_views (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles (id) on delete cascade not null,
  country text,
  created_at timestamptz not null default timezone('utc'::text, now())
);

-- ---------------------------------------------------------------------------
-- Anonymous per-link clicks. No IP addresses or user agents are stored.
-- ---------------------------------------------------------------------------
create table if not exists public.link_clicks (
  id uuid primary key default gen_random_uuid(),
  link_id uuid references public.links (id) on delete cascade not null,
  profile_id uuid references public.profiles (id) on delete cascade not null,
  country text,
  created_at timestamptz not null default timezone('utc'::text, now())
);

-- ---------------------------------------------------------------------------
-- Indexes for dashboard queries and analytics aggregation.
-- ---------------------------------------------------------------------------
create index if not exists profiles_username_idx on public.profiles (username);
create index if not exists links_profile_position_idx on public.links (profile_id, position);
create index if not exists profile_views_profile_created_idx on public.profile_views (profile_id, created_at desc);
create index if not exists link_clicks_profile_created_idx on public.link_clicks (profile_id, created_at desc);
create index if not exists link_clicks_link_idx on public.link_clicks (link_id);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.links enable row level security;
alter table public.profile_views enable row level security;
alter table public.link_clicks enable row level security;

-- Profiles: owners can read/write their own row; anyone can read public data.
drop policy if exists "Owners manage their profile" on public.profiles;
create policy "Owners manage their profile"
  on public.profiles for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Public can read profiles" on public.profiles;
create policy "Public can read profiles"
  on public.profiles for select
  using (true);

-- Links: owners manage their links through profile ownership; the public can
-- only read links that are marked active.
drop policy if exists "Owners manage their links" on public.links;
create policy "Owners manage their links"
  on public.links for all
  using (
    exists (
      select 1
      from public.profiles
      where profiles.id = links.profile_id
        and profiles.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.profiles
      where profiles.id = links.profile_id
        and profiles.user_id = auth.uid()
    )
  );

drop policy if exists "Public can read active links" on public.links;
create policy "Public can read active links"
  on public.links for select
  using (is_active = true);

-- Profile views: owners can read analytics for their own profile. There is no
-- insert policy on purpose: anonymous tracking goes through the service-role
-- key in /api/track, which bypasses RLS. This also prevents fake inserts.
drop policy if exists "Owners read their views" on public.profile_views;
create policy "Owners read their views"
  on public.profile_views for select
  using (
    exists (
      select 1
      from public.profiles
      where profiles.id = profile_views.profile_id
        and profiles.user_id = auth.uid()
    )
  );

-- Link clicks: same as above.
drop policy if exists "Owners read their clicks" on public.link_clicks;
create policy "Owners read their clicks"
  on public.link_clicks for select
  using (
    exists (
      select 1
      from public.profiles
      where profiles.id = link_clicks.profile_id
        and profiles.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- Aggregation helpers for the dashboard. `security invoker` means RLS on the
-- underlying tables still applies, so users only ever see their own numbers.
-- ---------------------------------------------------------------------------
create or replace function public.get_daily_views(
  profile_uuid uuid,
  since_date timestamptz
)
returns table (day date, views bigint)
language sql
stable
security invoker
set search_path = public
as $$
  select (pv.created_at at time zone 'UTC')::date as day, count(*)::bigint as views
  from public.profile_views pv
  where pv.profile_id = profile_uuid
    and pv.created_at >= since_date
  group by 1
  order by 1;
$$;

create or replace function public.get_link_click_counts(profile_uuid uuid)
returns table (link_id uuid, clicks bigint)
language sql
stable
security invoker
set search_path = public
as $$
  select lc.link_id, count(*)::bigint as clicks
  from public.link_clicks lc
  where lc.profile_id = profile_uuid
  group by lc.link_id;
$$;

-- ---------------------------------------------------------------------------
-- Privileges. Supabase grants these by default, but restating keeps the schema
-- portable if you run it against a fresh database.
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant select on public.links to anon, authenticated;
grant select on public.profile_views to authenticated;
grant select on public.link_clicks to authenticated;
grant insert, update, delete on public.profiles to authenticated;
grant insert, update, delete on public.links to authenticated;
revoke all on function public.get_daily_views(uuid, timestamptz) from public, anon;
revoke all on function public.get_link_click_counts(uuid) from public, anon;
grant execute on function public.get_daily_views(uuid, timestamptz) to authenticated;
grant execute on function public.get_link_click_counts(uuid) to authenticated;
