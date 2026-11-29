"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Copy,
  ExternalLink,
  Link2,
  LogOut,
  Palette,
  Settings,
  TreePine,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn, siteUrl } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

const tabs = [
  { href: "/dashboard", label: "Links", icon: Link2 },
  { href: "/dashboard/appearance", label: "Appearance", icon: Palette },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

type NavbarProps = {
  email: string;
  username: string | null;
};

export function Navbar({ email, username }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const publicUrl = username ? `${siteUrl()}/${username}` : null;

  async function handleCopy() {
    if (!publicUrl) return;
    try {
      await navigator.clipboard.writeText(publicUrl);
      toast.success("Profile link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  }

  async function handleSignOut() {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/dashboard" className="flex shrink-0 items-center gap-2 font-semibold">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <TreePine className="h-4 w-4" />
            </span>
            <span className="hidden sm:inline">FreeTree</span>
          </Link>

          {publicUrl && (
            <div className="hidden min-w-0 items-center gap-1 rounded-full border bg-secondary/50 py-1 pl-3 pr-1 md:flex">
              <span className="max-w-[240px] truncate text-xs text-muted-foreground">
                {publicUrl.replace(/^https?:\/\//, "")}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
                aria-label="Copy profile link"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {publicUrl && (
            <Button variant="outline" size="sm" asChild>
              <a href={publicUrl} target="_blank" rel="noreferrer noopener">
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">View page</span>
              </a>
            </Button>
          )}
          <span className="hidden max-w-[180px] truncate text-xs text-muted-foreground lg:inline">
            {email}
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleSignOut}
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {username && (
        <div className="mx-auto w-full max-w-5xl px-2 sm:px-6">
          <nav
            className="no-scrollbar -mb-px flex items-center gap-1 overflow-x-auto"
            aria-label="Dashboard sections"
          >
            {tabs.map((tab) => {
              const active =
                tab.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(tab.href);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
