import Link from "next/link";
import { ArrowLeft, TreePine } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="absolute inset-0 -z-10 grid-pattern" aria-hidden="true" />
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
        <TreePine className="h-7 w-7" />
      </span>
      <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-primary">
        404
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">
        This page has wandered off
      </h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        The link may be mistyped, or the username is still available. Maybe it
        should be yours?
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Button asChild>
          <Link href="/signup">Claim a username</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            Back home
          </Link>
        </Button>
      </div>
    </div>
  );
}
