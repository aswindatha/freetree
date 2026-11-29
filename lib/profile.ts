import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

/**
 * Load the signed-in user and their profile. Returns `null` for the user when
 * there is no valid session; the caller decides how to redirect.
 */
export async function getSessionProfile() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { supabase, user: null, profile: null as Profile | null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  return {
    supabase,
    user,
    profile: (profile as Profile | null) ?? null,
  };
}
