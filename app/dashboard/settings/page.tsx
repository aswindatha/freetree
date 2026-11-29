import { redirect } from "next/navigation";

import { SettingsForm } from "@/components/dashboard/SettingsForm";
import { getSessionProfile } from "@/lib/profile";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Settings",
};

export default async function SettingsPage() {
  const { user, profile } = await getSessionProfile();

  if (!user) {
    redirect("/login");
  }

  if (!profile) {
    redirect("/dashboard/setup");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your name, your handle, and the keys to the door.
        </p>
      </div>
      <SettingsForm profile={profile} email={user.email ?? ""} />
    </div>
  );
}
