import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  GripVertical,
  Layout,
  Link2,
  Lock,
  Palette,
  Sparkles,
  TreePine,
  Zap,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: Link2,
    title: "Unlimited links",
    description:
      "Add as many links as you need. Organize them with drag and drop, and toggle any link off without deleting it.",
  },
  {
    icon: Palette,
    title: "Theme studio",
    description:
      "Six presets or full custom colors. Pick a background, button color, and solid, outline, or soft-shadow style.",
  },
  {
    icon: BarChart3,
    title: "Private analytics",
    description:
      "See profile views and per-link clicks from the last seven days. No cookies, no IP addresses, no creepy tracking.",
  },
  {
    icon: Zap,
    title: "Edge-fast pages",
    description:
      "Public profiles render from the edge runtime and are cached for 60 seconds. Fast on every continent.",
  },
  {
    icon: Lock,
    title: "You own the data",
    description:
      "Your profile lives in your own Supabase project. Self-host the whole app with one click, forever free.",
  },
  {
    icon: Layout,
    title: "No branding tax",
    description:
      "No forced badge, no ads, no upsells. FreeTree is MIT licensed and built to stay that way.",
  },
];

const steps = [
  {
    title: "Claim your username",
    description: "Sign up with email and pick the handle you want to share.",
  },
  {
    title: "Add your links",
    description: "Drop in your portfolio, store, newsletter, or latest video.",
  },
  {
    title: "Share one URL",
    description: "Your page is live at your-app.vercel.app/yourname the moment you save.",
  },
];

function PreviewLink({
  emoji,
  title,
  subtitle,
}: {
  emoji: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex w-full items-center gap-3 rounded-xl bg-zinc-950 px-4 py-3 text-left text-white shadow-sm">
      <span className="text-lg" aria-hidden="true">
        {emoji}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold leading-tight">
          {title}
        </span>
        <span className="block truncate text-xs text-white/60">{subtitle}</span>
      </span>
      <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-white/50" />
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <TreePine className="h-5 w-5" />
            </span>
            FreeTree
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <Link href="#features" className="transition-colors hover:text-foreground">
              Features
            </Link>
            <Link href="#how-it-works" className="transition-colors hover:text-foreground">
              How it works
            </Link>
            <Link href="#open-source" className="transition-colors hover:text-foreground">
              Open source
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/login">Log in</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/signup">
                Get your page
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative">
          <div className="absolute inset-0 -z-10 grid-pattern" aria-hidden="true" />
          <div
            className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.14),transparent_65%)]"
            aria-hidden="true"
          />
          <div className="mx-auto grid w-full max-w-6xl items-center gap-14 px-6 pb-20 pt-16 md:grid-cols-2 md:pb-28 md:pt-24">
            <div className="animate-fade-in-up">
              <Badge variant="secondary" className="mb-5 gap-1.5 py-1">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                Open source · MIT licensed · Free forever
              </Badge>
              <h1 className="text-balance text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                One link for
                <span className="bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
                  {" "}
                  everything you make.
                </span>
              </h1>
              <p className="mt-6 max-w-lg text-lg text-muted-foreground">
                FreeTree is the calm, privacy-friendly link-in-bio builder.
                Claim your username, style your page, and share one beautiful
                URL. No ads, no watermarks, no monthly fee.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button size="lg" asChild>
                  <Link href="/signup">
                    Claim your username
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/login">I already have a page</Link>
                </Button>
              </div>
              <p className="mt-6 text-sm text-muted-foreground">
                Free on Vercel + Supabase. Takes about two minutes.
              </p>
            </div>

            <div className="flex justify-center md:justify-end">
              <div className="relative w-full max-w-[340px] animate-fade-in-up [animation-delay:150ms]">
                <div
                  className="absolute -left-10 top-10 h-36 w-36 rounded-full bg-emerald-300/30 blur-3xl"
                  aria-hidden="true"
                />
                <div
                  className="absolute -right-8 bottom-16 h-40 w-40 rounded-full bg-teal-300/30 blur-3xl"
                  aria-hidden="true"
                />
                <div className="relative rounded-[2.6rem] border-[10px] border-zinc-900 bg-white p-5 shadow-2xl shadow-emerald-900/20">
                  <div className="mx-auto mb-5 h-1.5 w-16 rounded-full bg-zinc-200" />
                  <div className="flex flex-col items-center text-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-700 text-2xl font-bold text-white">
                      AM
                    </div>
                    <p className="mt-3 text-base font-bold text-zinc-900">Ava Morgan</p>
                    <p className="text-xs text-zinc-500">@avamorgan</p>
                    <p className="mt-2 max-w-[220px] text-xs leading-relaxed text-zinc-600">
                      Designer, writer, and plant parent. Building small things
                      on the internet.
                    </p>
                  </div>
                  <div className="mt-5 space-y-2.5">
                    <PreviewLink emoji="🎨" title="Portfolio" subtitle="Selected work, 2020–2026" />
                    <PreviewLink emoji="✍️" title="Latest essay" subtitle="Why I quit social media" />
                    <PreviewLink emoji="📮" title="Newsletter" subtitle="Sunday notes on design" />
                    <PreviewLink emoji="🎧" title="Podcast" subtitle="The Slow Web, episode 12" />
                  </div>
                  <p className="mt-5 text-center text-[10px] text-zinc-400">
                    Made with FreeTree
                  </p>
                </div>
                <div className="absolute -bottom-4 -right-3 flex items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-xs font-medium shadow-md">
                  <GripVertical className="h-3.5 w-3.5 text-primary" />
                  Drag to reorder
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="border-y bg-secondary/40 py-20">
          <div className="mx-auto w-full max-w-6xl px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-widest text-primary">
                Everything you need
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                A link page that gets out of the way
              </h2>
              <p className="mt-3 text-muted-foreground">
                Built for creators, freelancers, and small businesses who want a
                great page without another subscription.
              </p>
            </div>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-2xl border bg-background p-6 shadow-sm transition-shadow hover:shadow-md"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <feature.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-semibold">{feature.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="py-20">
          <div className="mx-auto w-full max-w-6xl px-6">
            <div className="grid gap-12 md:grid-cols-[0.9fr_1.1fr] md:items-center">
              <div>
                <p className="text-sm font-semibold uppercase tracking-widest text-primary">
                  How it works
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                  Live in three small steps
                </h2>
                <p className="mt-3 max-w-md text-muted-foreground">
                  No page builder maze. No credit card. Pick a name, paste your
                  links, and go.
                </p>
                <div className="mt-8 space-y-6">
                  {steps.map((step, index) => (
                    <div key={step.title} className="flex gap-4">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                        {index + 1}
                      </span>
                      <div>
                        <h3 className="font-semibold">{step.title}</h3>
                        <p className="text-sm text-muted-foreground">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { name: "Classic", bg: "#ffffff", button: "#111827", text: "#ffffff" },
                  { name: "Midnight", bg: "#0b0b0f", button: "#ffffff", text: "#0b0b0f" },
                  { name: "Sage", bg: "#eaf3ec", button: "#14532d", text: "#ffffff" },
                  { name: "Peach", bg: "#fff1e8", button: "#e2603b", text: "#ffffff" },
                  { name: "Ocean", bg: "#eef6ff", button: "#0b63ce", text: "#ffffff" },
                  { name: "Lavender", bg: "#f3efff", button: "#5b3cc4", text: "#ffffff" },
                ].map((preset) => (
                  <div
                    key={preset.name}
                    className="flex aspect-[3/4] flex-col items-center justify-center gap-2 rounded-xl border p-2 shadow-sm"
                    style={{ backgroundColor: preset.bg }}
                  >
                    <span
                      className="h-7 w-7 rounded-full"
                      style={{ backgroundColor: preset.button }}
                    />
                    <span className="text-[10px] font-semibold" style={{ color: preset.bg === "#0b0b0f" ? "#fff" : "#3f3f46" }}>
                      {preset.name}
                    </span>
                    <span
                      className="h-2 w-8 rounded-full opacity-70"
                      style={{ backgroundColor: preset.button }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="open-source" className="border-y bg-zinc-950 py-20 text-zinc-100">
          <div className="mx-auto grid w-full max-w-5xl gap-10 px-6 md:grid-cols-2 md:items-center">
            <div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Free as in freedom. Free as in free.
              </h2>
              <p className="mt-4 text-zinc-400">
                FreeTree is MIT licensed. Fork it, self-host it, make it yours.
                Your links, views, and clicks live in your own Supabase project —
                not on someone else&apos;s ad network.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-zinc-300">
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  No IP addresses or personal identifiers stored
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Row-level security keeps every page isolated
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Deploys free on Vercel Hobby + Supabase free tier
                </li>
              </ul>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 font-mono text-sm text-zinc-300">
              <p className="text-zinc-500"># self-host in minutes</p>
              <p className="mt-3">
                <span className="text-emerald-400">git</span> clone https://github.com/your-org/freetree
              </p>
              <p>
                <span className="text-emerald-400">cd</span> freetree
              </p>
              <p>
                <span className="text-emerald-400">npm</span> install
              </p>
              <p>
                <span className="text-emerald-400">cp</span> .env.example .env.local
              </p>
              <p>
                <span className="text-emerald-400">npm</span> run dev
              </p>
              <p className="mt-3 text-zinc-500"># run supabase/schema.sql + storage.sql</p>
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="mx-auto w-full max-w-4xl px-6">
            <div className="relative overflow-hidden rounded-3xl border bg-gradient-to-br from-primary/10 via-background to-emerald-500/10 px-8 py-14 text-center">
              <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
                Your whole internet, in one tidy place
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
                Claim the username you actually want. It&apos;s free, it&apos;s
                fast, and it will never ask for a credit card.
              </p>
              <Button size="lg" className="mt-7" asChild>
                <Link href="/signup">
                  Create my FreeTree
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-10">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-6 text-sm text-muted-foreground sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <TreePine className="h-3.5 w-3.5" />
            </span>
            <span>FreeTree · MIT licensed · {new Date().getFullYear()}</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/login" className="hover:text-foreground">
              Log in
            </Link>
            <Link href="/signup" className="hover:text-foreground">
              Sign up
            </Link>
            <Link href="/privacy" className="hover:text-foreground">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-foreground">
              Terms
            </Link>
            <Link href="#open-source" className="hover:text-foreground">
              Open source
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
