"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/types";
import { sanitizeTheme } from "@/lib/validation";

/**
 * Persist a profile's theme. RLS scopes the write to the owner, and the theme
 * object is fully validated here so malformed or non-hex colors never reach the
 * database (which would otherwise only be caught on read).
 */
export async function saveTheme(input: unknown): Promise<ActionResult> {
  try {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Your session expired. Please log in again." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!profile) {
    return { error: "Create your profile before changing appearance." };
  }

  const theme = sanitizeTheme(input);
  if (!theme.value) {
    return { error: theme.error };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ theme: theme.value })
    .eq("id", profile.id);

  if (error) {
    return { error: error.message || "Could not save your theme." };
  }

  revalidatePath(`/${profile.username}`);
  revalidatePath("/dashboard/appearance");
  return { success: true };
  } catch (err) {
    console.error("[FreeTree action:saveTheme]", err);
    return { error: "Something went wrong. Please try again." };
  }
}
