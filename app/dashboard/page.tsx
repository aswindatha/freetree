import { redirect } from "next/navigation";

import { LinkList } from "@/components/LinkList";
import { getSessionProfile } from "@/lib/profile";
import type { ProfileLink } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Links",
};

export default async function DashboardPage() {
  const { supabase, user, profile } = await getSessionProfile();

  if (!user) {
    redirect("/login");
  }

  if (!profile) {
    redirect("/dashboard/setup");
  }

  const { data: links } = await supabase
    .from("links")
    .select("*")
    .eq("profile_id", profile.id)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Your links</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Everything on your page, in the order you choose.
        </p>
      </div>
      <LinkList
        profileId={profile.id}
        initialLinks={(links as ProfileLink[] | null) ?? []}
      />
    </div>
  );
}
