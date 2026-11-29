"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import type { ActionResult, Profile } from "@/lib/types";
import { validateProfileFields, validateUsername } from "@/lib/validation";

type UpdateProfileInput = {
  username: string;
  displayName: string;
  bio: string;
};

export async function updateProfileSettings(
  input: UpdateProfileInput,
): Promise<ActionResult> {
  try {
  const usernameResult = validateUsername(input.username);
  if (!usernameResult.value) {
    return { error: usernameResult.error };
  }
  const username = usernameResult.value;
  const { displayName, bio } = validateProfileFields(input);

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Your session expired. Please log in again." };
  }

  const { data: profileData } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  const profile = profileData as Profile | null;
  if (!profile) {
    return { error: "Create your profile before changing settings." };
  }

  if (username !== profile.username) {
    const { data: taken } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", username)
      .neq("id", profile.id)
      .maybeSingle();

    if (taken) {
      return { error: "That username is already taken. Try another one." };
    }
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      username,
      display_name: displayName || username,
      bio,
    })
    .eq("id", profile.id);

  if (error) {
    if (error.code === "23505") {
      return { error: "That username was just taken. Please choose another." };
    }
    return { error: error.message };
  }

  // Invalidate both the old and new public routes so the 60s cache refreshes
  // promptly after a rename.
  revalidatePath(`/${profile.username}`);
  revalidatePath(`/${username}`);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/settings");
  return { success: true };
  } catch (err) {
    console.error("[FreeTree action:updateProfileSettings]", err);
    return { error: "Something went wrong. Please try again." };
  }
}
