import Link from "next/link";
import type { Metadata } from "next";
import { TreePine } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How FreeTree handles data: privacy-first analytics, no cookies, no IP addresses, and your data living in your own Supabase project.",
  robots: { index: true, follow: true },
};

const updated = "November 2026";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <TreePine className="h-5 w-5" />
            </span>
            FreeTree
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-6 py-12">
        <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
        <p className="mt-2 text-sm text-muted-foreground">Last updated: {updated}</p>

        <div className="prose-ft mt-8 space-y-8 text-[15px] leading-relaxed text-foreground/90">
          <section className="space-y-3">
            <p>
              FreeTree is an open-source, self-hostable link-in-bio builder. This
              policy describes how a FreeTree deployment handles data. Because the
              software is designed to run inside <em>your own</em> Supabase and
              Vercel projects, the operator of a given instance is the data
              controller for that instance.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold tracking-tight">
              What we collect
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
              <li>
                <span className="font-medium text-foreground">Account data:</span>{" "}
                your email address and a password hash, stored by Supabase Auth.
              </li>
              <li>
                <span className="font-medium text-foreground">Profile data:</span>{" "}
                the username, display name, bio, theme, and avatar you choose to
                publish.
              </li>
              <li>
                <span className="font-medium text-foreground">Analytics:</span> an
                anonymous count of profile views and link clicks, optionally tagged
                with a two-letter country derived from the request.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold tracking-tight">What we never do</h2>
            <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
              <li>Store IP addresses, user agents, or fingerprints.</li>
              <li>Set tracking cookies or use third-party analytics SDKs.</li>
              <li>Sell, share, or advertise against your data.</li>
              <li>Watermark your public page with forced branding.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold tracking-tight">Your controls</h2>
            <p>
              You can edit or delete your profile at any time from the dashboard.
              Deleting your account permanently removes your profile, links,
              avatar, and all associated analytics through database-level cascade
              deletes. There is no way to recover that data afterward.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold tracking-tight">Contact</h2>
            <p className="text-muted-foreground">
              Questions about this policy or a self-hosted instance should go to the
              operator of that instance. For the upstream project, open an issue on
              the FreeTree GitHub repository.
            </p>
          </section>
        </div>

        <p className="mt-12 text-sm text-muted-foreground">
          <Link href="/terms" className="font-medium text-primary hover:underline">
            Read the Terms of Service →
          </Link>
        </p>
      </main>
    </div>
  );
}
