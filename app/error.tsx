"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw, TreePine } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="absolute inset-0 -z-10 grid-pattern" aria-hidden="true" />
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <TreePine className="h-7 w-7" />
      </span>
      <h1 className="mt-6 text-2xl font-bold tracking-tight">
        Something went sideways
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        {error.message?.includes("Supabase environment variables")
          ? "FreeTree is not configured yet. Add your Supabase keys to .env.local (see the README) and restart the app."
          : "An unexpected error occurred. You can try again, or head back home."}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button onClick={reset}>
          <RefreshCw className="h-4 w-4" />
          Try again
        </Button>
        <Button variant="outline" asChild>
          <Link href="/">Back home</Link>
        </Button>
      </div>
    </div>
  );
}
