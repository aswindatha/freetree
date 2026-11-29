import { redirect } from "next/navigation";

import { ThemeEditor } from "@/components/ThemeEditor";
import { getSessionProfile } from "@/lib/profile";
import type { ProfileLink } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Appearance",
};

export default async function AppearancePage() {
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
    .order("position", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Appearance</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Make it yours. Changes show in the preview immediately.
        </p>
      </div>
      <ThemeEditor
        profile={profile}
        links={(links as ProfileLink[] | null) ?? []}
      />
    </div>
  );
}
