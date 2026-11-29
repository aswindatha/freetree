import Link from "next/link";
import type { Metadata } from "next";
import { TreePine } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The terms that govern use of FreeTree, an open-source, MIT-licensed link-in-bio page builder.",
  robots: { index: true, follow: true },
};

const updated = "November 2026";

export default function TermsPage() {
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
        <h1 className="text-3xl font-bold tracking-tight">Terms of Service</h1>
        <p className="mt-2 text-sm text-muted-foreground">Last updated: {updated}</p>

        <div className="mt-8 space-y-8 text-[15px] leading-relaxed text-foreground/90">
          <section className="space-y-3">
            <h2 className="text-xl font-semibold tracking-tight">Acceptance</h2>
            <p>
              By creating an account or publishing a page on a FreeTree instance, you
              agree to these terms. If you operate your own instance, you agree to
              comply with the MIT license and with applicable law in your
              jurisdiction.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold tracking-tight">Your content</h2>
            <p>
              You keep all rights to the profile, links, and avatar you add. You are
              responsible for making sure you have the right to publish the URLs and
              material on your page. FreeTree does not claim ownership of your
              content.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold tracking-tight">Acceptable use</h2>
            <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
              <li>Do not use a page to distribute malware or phishing links.</li>
              <li>Do not use the service for unlawful, harmful, or infringing content.</li>
              <li>Do not attempt to abuse, overload, or compromise the platform.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold tracking-tight">Availability</h2>
            <p className="text-muted-foreground">
              FreeTree is provided “as is” and “as available,” without warranties of
              any kind. It is open-source software meant to be self-hosted; we do not
              guarantee uninterrupted uptime of any hosted instance.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold tracking-tight">Termination</h2>
            <p className="text-muted-foreground">
              You may delete your account at any time, which permanently removes your
              data. Operators may suspend accounts that violate these terms.
            </p>
          </section>
        </div>

        <p className="mt-12 text-sm text-muted-foreground">
          <Link href="/privacy" className="font-medium text-primary hover:underline">
            ← Read the Privacy Policy
          </Link>
        </p>
      </main>
    </div>
  );
}
