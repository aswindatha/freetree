"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/types";
import { validateProfileFields, validateUsername } from "@/lib/validation";

type CreateProfileInput = {
  username: string;
  displayName: string;
  bio: string;
};

/**
 * Server-side username claim. Client-side validation is only a convenience —
 * everything is re-validated here before the insert, and the database unique
 * constraint is the final source of truth.
 */
export async function createProfile(
  input: CreateProfileInput,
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

  const { data: existing } = await supabase
    .from("profiles")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    return { error: "You already have a profile." };
  }

  const { data: taken } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", username)
    .maybeSingle();

  if (taken) {
    return { error: "That username is already taken. Try another one." };
  }

  const { error } = await supabase.from("profiles").insert({
    user_id: user.id,
    username,
    display_name: displayName || username,
    bio,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "That username was just taken. Please choose another." };
    }
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  return { success: true };
  } catch (err) {
    console.error("[FreeTree action:createProfile]", err);
    return { error: "Something went wrong. Please try again." };
  }
}
