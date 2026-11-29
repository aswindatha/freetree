# FreeTree

A free, open-source link-in-bio page builder — a calm alternative to Linktree.

Claim a username, build a mobile-first page of links, customize the theme, and
share one URL. Clicks and views are counted anonymously: no cookies, no IP
addresses, no ads, no branding watermarks, no paywalls.

MIT licensed. Deploys for free on Vercel Hobby + Supabase free tier.

---

## Features

- **Public profile at `/[username]`** — mobile-first, max width 480px, avatar,
  display name, bio, and themed link buttons. Rendered on the **Edge Runtime**
  with a 60-second cache for fast global loads.
- **Email + password auth** with Supabase Auth, including the PKCE email
  confirmation callback.
- **Onboarding** — claim a unique username (3–30 chars, `a-z0-9-`, reserved
  names blocked), set a display name and a 160-character bio.
- **Dashboard**
  - **Links** — drag-and-drop reordering with `@dnd-kit`, add/edit/delete,
    enable/disable toggles, URL validation. All writes go through **validated
    server actions** (defense in depth on top of RLS) with optimistic UI and
    automatic rollback on failure.
  - **Appearance** — 6 presets, custom hex colors, solid/outline/soft-shadow
    buttons, avatar upload (2 MB max), and an instant live preview.
  - **Analytics** — total views, total clicks, a 7-day Recharts bar chart, and
    a per-link click leaderboard.
  - **Settings** — edit username/name/bio, copy your public URL, and delete
    your account with cascade cleanup.
- **Privacy-first tracking** — `navigator.sendBeacon` posts to `/api/track`,
  which inserts via the service role. Country comes from `x-vercel-ip-country`
  or `cf-ipcountry`. Owner views are excluded. The endpoint is **rate-limited
  per visitor**, validates payload size and UUID shape before any DB work, and
  **filters crawler/bot traffic** so analytics numbers reflect real humans.
- **SEO** — dynamic `generateMetadata` with Open Graph/Twitter tags, canonical
  URLs, a generated fallback social card at `/api/og` (cached 1 hour),
  `sitemap.xml`, `robots.txt`, and JSON-LD `ProfilePage`/`Person` structured
  data. The dashboard, auth, and API routes are excluded from indexing.
- **Security headers** — Content-Security-Policy, HSTS, `X-Content-Type-Options`,
  `X-Frame-Options`, `Referrer-Policy`, and a locked-down `Permissions-Policy`.
- **Accessibility** — semantic landmarks, a skip-to-content link, labelled
  controls, visible keyboard focus, `aria-label` on charts, and a global
  `prefers-reduced-motion` guard. Drag-and-drop has full keyboard support.
- **Password reset** — Supabase recovery email flow with dedicated
  `/forgot-password` and `/reset-password` pages (both `noindex`).
- **Account deletion** — `/api/account/delete` is rate-limited (1/30 min) and
  cleans up storage objects before removing the auth user. Cascades to profile,
  links, views, and clicks via FK constraints.
- **Analytics CSV export** — `/api/analytics/export` returns 90 days of daily
  views plus per-link click totals as a downloadable CSV file, named by username.
- **Username availability API** — `/api/username-check?username=foo` returns
  `{ available: boolean, reason? }`. Rate-limited to 30/min per IP to prevent
  enumeration. Used by the setup form for live feedback without hitting the DB
  directly from the browser.
- **Health check** — `GET /api/health` returns `{ status, version, timestamp }`.
  Set `CHECK_DB=1` to also verify Supabase connectivity (returns 503 on failure).
- **Link-count cap** — maximum 100 links per profile enforced server-side.
- **NIST password policy** — minimum 8 characters on signup and password reset.
- **Data validation** — all text fields sanitized server-side (control-char
  stripping, length caps) before any DB write. URL fields restricted to
  http/https schemes only. Unit-tested with Vitest.
- **Row Level Security** — owners can only touch their own profile/links and
  only read their own analytics.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 14 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS + shadcn/ui primitives |
| Database/Auth/Storage | Supabase (Postgres + Auth + Storage) |
| Drag & drop | `@dnd-kit/core`, `@dnd-kit/sortable` |
| Charts | Recharts |
| Icons | `lucide-react` |
| Toasts | Sonner |
| Deploy | Vercel (Hobby) |

---

## Project structure

```
freetree/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                     # marketing landing page
│   ├── not-found.tsx
│   ├── globals.css
│   ├── icon.svg
│   ├── login/page.tsx
│   ├── signup/page.tsx
│   ├── forgot-password/page.tsx   # password reset request
│   ├── reset-password/page.tsx    # new password form (consumes recovery session)
│   ├── privacy/page.tsx
│   ├── terms/page.tsx
│   ├── global-error.tsx             # root error boundary
│   ├── auth/callback/route.ts       # Supabase PKCE callback
│   ├── dashboard/
│   │   ├── layout.tsx               # auth-guarded shell + nav
│   │   ├── actions.ts               # validated link CRUD server actions
│   │   ├── page.tsx                 # links tab
│   │   ├── setup/page.tsx           # username claim
│   │   ├── setup/actions.ts
│   │   ├── appearance/actions.ts   # validated theme save
│   │   ├── appearance/page.tsx
│   │   ├── analytics/page.tsx       # + CSV export button
│   │   ├── settings/page.tsx
│   │   └── settings/actions.ts
│   ├── [username]/page.tsx          # public profile (Edge, cached 60s)
│   ├── sitemap.ts                   # auto-generated sitemap
│   ├── robots.ts                    # crawler rules
│   └── api/
│       ├── track/route.ts           # anonymous view/click logging (Edge)
│       ├── og/route.tsx             # fallback social card (1h cache)
│       ├── health/route.ts          # uptime check endpoint
│       ├── username-check/route.ts  # live availability check
│       ├── analytics/export/route.ts# CSV analytics export
│       └── account/delete/route.ts  # account deletion + storage cleanup
├── components/
│   ├── ui/                          # shadcn primitives
│   ├── PublicProfile.tsx
│   ├── TrackedLink.tsx              # sendBeacon view/click tracking
│   ├── LinkList.tsx                 # dnd-kit sortable list
│   ├── LinkDialog.tsx
│   ├── ThemeEditor.tsx
│   ├── ProfilePreview.tsx
│   ├── AnalyticsCharts.tsx
│   ├── Navbar.tsx
│   └── dashboard/
│       ├── SetupForm.tsx
│       └── SettingsForm.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts                # browser client
│   │   ├── server.ts                # server client (cookies)
│   │   ├── admin.ts                 # service-role client
│   │   └── middleware.ts            # session refresh + route guard
│   ├── reserved-usernames.ts
│   ├── profile.ts
│   ├── theme.ts
│   ├── types.ts
│   └── utils.ts
├── supabase/
│   ├── schema.sql
│   └── storage.sql
├── middleware.ts
├── next.config.js
├── vercel.json
├── tailwind.config.ts
├── postcss.config.js
├── package.json
├── tsconfig.json
├── LICENSE
└── README.md
```

---

## Local development

### 1. Prerequisites

- Node.js 18.17+ (20 recommended)
- A free [Supabase](https://supabase.com) project
- A [Vercel](https://vercel.com) account for deployment

### 2. Create the Supabase project

1. Go to **supabase.com → New project**. Pick a region close to your users.
2. Open **SQL Editor** and run the contents of:
   - [`supabase/schema.sql`](supabase/schema.sql)
   - [`supabase/storage.sql`](supabase/storage.sql)
3. Open **Authentication → Providers → Email** and decide whether email
   confirmations are enabled. If they are, the app handles the confirmation
   link through `/auth/callback`.
4. Under **Authentication → URL Configuration**, set:
   - **Site URL**: `http://localhost:3000` for local dev (change to your Vercel
     domain after deploying).
   - **Redirect URLs**: add
     `http://localhost:3000/auth/callback` and
     `https://your-domain.vercel.app/auth/callback`.
5. Open **Project Settings → API** and copy:
   - Project URL
   - `anon` public key
   - `service_role` secret key _(server only — never expose this)_

### 3. Configure the app

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Run it:

```bash
npm run dev
```

Open <http://localhost:3000>, sign up, claim a username, and add links.

### 4. Useful scripts

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # next lint
npm run build       # production build
npm test            # vitest run (22 unit tests)
npm run test:watch  # vitest in watch mode
```

---

## Deploy to Vercel (free)

1. Push the repo to GitHub.
2. In Vercel, **Add New → Project → Import** the repo. Vercel auto-detects
   Next.js; no build settings are needed.
3. Add these **Environment Variables** (Production, Preview, and Development):

   | Variable | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
   | `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server only) |
   | `NEXT_PUBLIC_SITE_URL` | `https://your-app.vercel.app` |

4. Deploy.
5. Back in Supabase **Authentication → URL Configuration**, update the Site URL
   to your Vercel domain and add
   `https://your-app.vercel.app/auth/callback` to the redirect allow list.
6. Redeploy once after adding env vars if the first build ran before they
   existed.

### Custom domain

The MVP intentionally targets the Vercel-provided `*.vercel.app` domain. To use
a custom domain, add it in Vercel and update `NEXT_PUBLIC_SITE_URL` and the
Supabase redirect URLs. No code changes are required.

---

## Free-tier notes

- **Supabase free tier**: 500 MB database, 1 GB storage, ~50k monthly active
  users. Enough for thousands of profiles and tens of thousands of monthly
  views. Analytics rows are tiny (a UUID, an optional 2-letter country, and a
  timestamp), so cleanup/cron jobs are unnecessary for a long time.
- **Vercel Hobby**: 100 GB bandwidth. Public pages are edge-rendered and cached
  for 60 seconds, so the database is hit at most once per minute per username.
- No server-side cron jobs, queues, or paid services are required.

---

## How tracking stays private

1. The public page calls `navigator.sendBeacon('/api/track', ...)` on load
   (view) and on each link click. Navigation is never blocked.
2. `/api/track` runs on the Edge Runtime, reads only `x-vercel-ip-country` /
   `cf-ipcountry`, and inserts a row with the profile/link id, country, and
   timestamp using the service-role key. The service role bypasses RLS, so
   anonymous inserts never need a public insert policy.
3. If the visitor is signed in, the route compares their user id with the
   profile owner and skips the view. No IP addresses or user agents are stored.
4. The dashboard reads aggregates through two `security invoker` SQL functions,
   so RLS still restricts every query to the owner.

---

## Verifying security (RLS)

Create two accounts (e.g. `alice` and `bob`) and confirm:

- Logged in as Alice, the browser console request
  `PATCH /rest/v1/profiles?id=eq.<bob_profile_id>` with `{ "bio": "hacked" }`
  returns `204`/no rows updated, and Bob's bio is unchanged.
- Bob's `profile_views` / `link_clicks` rows are not visible to Alice:
  `select * from profile_views` in the dashboard only returns her own rows.
- Anonymous visitors (`anon` key) can read `profiles` and only **active**
  `links`; they cannot insert/update/delete.
- `storage.objects` uploads to `avatars/<someone-else-id>/...` are rejected.

RLS is enabled in `supabase/schema.sql` with these policies:

| Table | Policy | Scope |
| --- | --- | --- |
| `profiles` | Owners manage their profile | `auth.uid() = user_id` |
| `profiles` | Public can read profiles | `select` |
| `links` | Owners manage their links | via profile ownership |
| `links` | Public can read active links | `is_active = true` |
| `profile_views` | Owners read their views | via profile ownership |
| `link_clicks` | Owners read their clicks | via profile ownership |

---

## Contributing

1. Fork the repo and create a branch.
2. `npm install`
3. Make your change, then run `npm run typecheck && npm run lint && npm run build`.
4. Open a pull request with a short description and screenshots for UI changes.

Please keep the project dependency-light and privacy-preserving. No trackers,
no analytics SDKs, no third-party fonts.

---

## License

[MIT](LICENSE) © 2026 FreeTree contributors

FreeTree is an independent open-source project and is not affiliated with
Linktree.
