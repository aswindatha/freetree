import { redirect } from "next/navigation";

import { SetupForm } from "@/components/dashboard/SetupForm";
import { getSessionProfile } from "@/lib/profile";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Claim your username",
};

export default async function SetupPage() {
  const { user, profile } = await getSessionProfile();

  if (!user) {
    redirect("/login");
  }

  if (profile) {
    redirect("/dashboard");
  }

  return <SetupForm />;
}
