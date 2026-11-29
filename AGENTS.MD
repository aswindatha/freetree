You are an expert full-stack engineer. Build a complete, production-ready, open-source link-in-bio page builder (a Linktree alternative). The app must be deployable for free on Vercel using Supabase for the database and authentication. It should give each user a public profile page at their chosen username, a dashboard to manage links, and privacy-friendly click analytics.

work this in linktree_dope folder

## 1. Project Overview
- Name: "FreeTree" (or another clean, open-source-sounding name).
- Core value: Users claim a username, build a mobile-first page of links, customize the theme, and share one URL. Each link click is counted anonymously. No ads, no branding watermarks, no paywalls.
- Target: Creators, freelancers, and small businesses who want a free, open-source, self-hostable alternative to Linktree.
- License: MIT (include a LICENSE file).

## 2. Tech Stack (Non-Negotiable)
- Framework: Next.js 14/15 with App Router.
- Language: TypeScript.
- Styling: Tailwind CSS + shadcn/ui (Button, Card, Input, Textarea, Dialog, Switch, Tabs, Badge, Avatar).
- Database & Auth: Supabase (PostgreSQL + Supabase Auth). Use `@supabase/ssr` for server-side auth helpers.
- Drag-and-drop: `@dnd-kit/core` and `@dnd-kit/sortable` for reordering links.
- Public page rendering: Use the **Edge Runtime** for the public `/[username]` route (`export const runtime = 'edge'`) so pages load fast globally. Cache the profile with `revalidate = 60` or an in-memory edge cache.
- Icons: `lucide-react`.
- Deployment: Vercel (free Hobby tier). Rely on Vercel’s auto-detection for Next.js.

## 3. Core Features (MVP — Must Build All)
1. **Public Profile Page (`/[username]`)**
   - Mobile-first, centered layout with a max width of ~480px.
   - Avatar image (uploaded or default initials avatar).
   - Display name and bio (max 160 characters).
   - A vertical list of link buttons. Each button shows an optional icon/emoji, a title, and a subtitle (optional). Clicking opens the destination URL in a new tab.
   - Each link click is logged anonymously to the `link_clicks` table (fire-and-forget, do not block navigation).
   - Footer: a subtle "Made with FreeTree" link to the homepage.
   - Proper SEO: `<title>`, `<meta description>`, and Open Graph tags generated from the profile data.
   - If the username does not exist, render a 404 page.

2. **Authentication**
   - Supabase Auth with email/password (magic link optional).
   - `/login` and `/signup` pages.
   - Protect all `/dashboard` routes; redirect unauthenticated users to `/login`.

3. **Onboarding / Username Claim**
   - After signup, if the user has no profile yet, redirect to `/dashboard/setup`.
   - A form to choose a username (3–30 chars, lowercase alphanumeric + hyphens, validated against a reserved list), display name, and optional bio.
   - The username must be unique (enforced by a database unique constraint and a friendly error message).
   - Reserved usernames to block: `dashboard`, `login`, `signup`, `api`, `admin`, `settings`, `about`, `privacy`, `terms`, `pricing`, `blog`, `help`, `support`.

4. **Dashboard (`/dashboard`)**
   - Tabs or sections: **Links**, **Appearance**, **Analytics**, **Settings**.
   - **Links tab:**
     - A sortable list of the user’s links (drag-and-drop via `@dnd-kit`).
     - Each link row shows title, subtitle, URL, and an enabled/disabled toggle.
     - "Add Link" button opens a dialog with fields: Title (required), URL (required, validated), Subtitle (optional), Icon/emoji (optional).
     - Edit and Delete actions per link.
   - **Appearance tab:**
     - Theme options: background color (preset palette + custom hex), button color, button text color, and button style (solid, outline, soft shadow).
     - Live preview of the public page rendered in an iframe or a styled preview component.
     - Avatar upload (Supabase Storage, max 2 MB, image types only).
   - **Analytics tab:**
     - Summary cards: Total Profile Views, Total Link Clicks.
     - A bar chart (Recharts) of profile views over the last 7 days.
     - A table of link titles with their click counts, sorted descending.
   - **Settings tab:**
     - Edit username, display name, bio.
     - "Delete my account" button with a confirmation dialog (cascades to profile, links, and clicks).

5. **Profile View Tracking**
   - On each public page load, fire-and-forget an insert into `profile_views` with the profile_id, country (from hosting headers), and timestamp. Do not store IP addresses.
   - Do not count views from the profile owner (optional: compare the session user id).

## 4. Non-Goals (Do NOT Build These)
- No custom domains in the MVP (use the Vercel-provided `*.vercel.app` domain).
- No team or multi-profile accounts (one profile per user).
- No email capture, newsletter, or tip jar features.
- No social icons library beyond emoji/text (a simple emoji picker is enough).
- No A/B testing, no scheduled links, no link expiry.
- No billing, subscriptions, or premium tiers.
- No server-side cron jobs.

## 5. Database Schema (Supabase SQL)
Generate a `supabase/schema.sql` file with the following tables, constraints, and Row Level Security (RLS) policies:

```sql
-- Profiles (one per user)
create table profiles (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null unique,
  username text unique not null check (username ~ '^[a-z0-9-]{3,30}$'),
  display_name text not null default '',
  bio text default '',
  avatar_url text,
  theme jsonb not null default '{"bg":"#ffffff","button":"#000000","buttonText":"#ffffff","style":"solid"}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Links belonging to a profile
create table links (
  id uuid default gen_random_uuid() primary key,
  profile_id uuid references profiles(id) on delete cascade not null,
  title text not null,
  subtitle text,
  url text not null,
  icon text,
  position integer not null default 0,
  is_active boolean not null default true,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Anonymous profile views
create table profile_views (
  id uuid default gen_random_uuid() primary key,
  profile_id uuid references profiles(id) on delete cascade not null,
  country text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Anonymous per-link clicks
create table link_clicks (
  id uuid default gen_random_uuid() primary key,
  link_id uuid references links(id) on delete cascade not null,
  profile_id uuid references profiles(id) on delete cascade not null,
  country text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- RLS: profile owners manage their own data
alter table profiles enable row level security;
create policy "Owners manage their profile" on profiles for all using (auth.uid() = user_id);
create policy "Public can read profiles" on profiles for select using (true);

alter table links enable row level security;
create policy "Owners manage their links" on links for all
  using (exists (select 1 from profiles where profiles.id = links.profile_id and profiles.user_id = auth.uid()));
create policy "Public can read active links" on links for select using (is_active = true);

alter table profile_views enable row level security;
create policy "Owners read their views" on profile_views for select
  using (exists (select 1 from profiles where profiles.id = profile_views.profile_id and profiles.user_id = auth.uid()));

alter table link_clicks enable row level security;
create policy "Owners read their clicks" on link_clicks for select
  using (exists (select 1 from profiles where profiles.id = link_clicks.profile_id and profiles.user_id = auth.uid()));
Note: Inserts into profile_views and link_clicks from the public page must use the service role key inside an Edge route handler, not the anon key, so RLS does not block anonymous logging.

6. File Structure (Generate This Exactly)
text
freetree/
├── app/
│   ├── layout.tsx
│   ├── page.tsx (marketing landing page)
│   ├── login/page.tsx
│   ├── signup/page.tsx
│   ├── dashboard/
│   │   ├── layout.tsx (auth-guarded shell + nav)
│   │   ├── page.tsx (links tab)
│   │   ├── setup/page.tsx (username claim)
│   │   ├── appearance/page.tsx
│   │   ├── analytics/page.tsx
│   │   └── settings/page.tsx
│   ├── [username]/page.tsx (public profile, Edge runtime)
│   └── api/
│       └── track/route.ts (Edge route: logs views and clicks)
├── components/
│   ├── ui/ (shadcn components)
│   ├── PublicProfile.tsx
│   ├── LinkList.tsx (dnd-kit sortable)
│   ├── LinkDialog.tsx
│   ├── ThemeEditor.tsx
│   ├── ProfilePreview.tsx
│   ├── AnalyticsCharts.tsx
│   └── Navbar.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   ├── admin.ts (service role client)
│   │   └── middleware.ts
│   ├── reserved-usernames.ts
│   └── utils.ts
├── supabase/
│   ├── schema.sql
│   └── storage.sql (avatar bucket + policies)
├── next.config.js
├── vercel.json
├── package.json
├── tsconfig.json
├── LICENSE (MIT)
└── README.md (with Supabase and Vercel setup instructions)
7. Implementation Details
Username lookup: In app/[username]/page.tsx, fetch the profile and active links in a single Supabase query. Use unstable_cache or revalidate = 60 to avoid hitting the DB on every view.

Tracking endpoint: The public page sends a POST to /api/track with { type: 'view' | 'click', id }. The route uses the service role client to insert the record and reads the country from x-vercel-ip-country or cf-ipcountry. Return 204 No Content. The client uses navigator.sendBeacon so tracking never blocks the click.

Reserved usernames: Export a Set from lib/reserved-usernames.ts and validate on both client and server.

Avatar upload: Use Supabase Storage bucket avatars (public read). Validate file type and size (max 2 MB) before upload. Store the public URL in profiles.avatar_url.

Theming: Apply the theme JSONB as inline CSS variables on the public page (--bg, --button, --button-text). Provide 6 preset palettes plus custom hex inputs.

Sorting: Use @dnd-kit/sortable. On drop, batch-update the position column for all affected rows.

OG tags: Use Next.js generateMetadata in app/[username]/page.tsx to produce title, description, and openGraph.images from the avatar.

Error handling: Toasts for duplicate username, invalid URL, upload failure, and network errors.

8. Deployment Instructions (Include in README)
Supabase: Create a free project, run supabase/schema.sql and supabase/storage.sql in the SQL editor, then copy the Project URL, anon key, and service role key into .env.local.

Vercel: Push to GitHub, import the repo into Vercel, and add env vars: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, NEXT_PUBLIC_SITE_URL (your Vercel domain).

Free tier notes: Supabase free tier gives 500 MB DB, 1 GB storage, and 50k MAU. Vercel Hobby gives 100 GB bandwidth. This is enough for thousands of profiles and tens of thousands of monthly views.

9. Quality Bar
The app must compile with zero TypeScript errors.

The public profile must render in under 1 second on a cold load.

Drag-and-drop reordering must persist after refresh.

RLS policies must be tested (users cannot edit each other’s profiles or see each other’s analytics).

The theme must apply instantly in the live preview.

The code must be clean, commented where needed, and ready to open-source under MIT.

Generate the complete codebase file by file. Start with package.json, then supabase/schema.sql, then the app directory, then components, then lib, then the README. Do not skip any file.