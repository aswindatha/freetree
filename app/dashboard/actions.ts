"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/rate-limit";
import type { LinkMutationResult, Profile, ProfileLink } from "@/lib/types";
import { validateLinkInput } from "@/lib/validation";

/** Log unexpected server errors with context; expected user-facing errors use return values. */
function logError(action: string, err: unknown) {
  console.error(`[FreeTree action:${action}]`, err instanceof Error ? err.message : err, err);
}

/**
 * Server-side link mutations. The browser previously wrote straight to Supabase
 * (RLS-scoped, but with no content validation). Routing writes through these
 * actions adds defense in depth: RLS still enforces ownership, and every field
 * is re-validated and sanitized here before it reaches the database.
 */

const MAX_POSITION = 1000;
// Production limit: generous enough for any legitimate creator, tight enough
// to prevent abuse (e.g. a script creating thousands of rows per profile).
const MAX_LINKS_PER_PROFILE = 100;

type AuthedContext =
  | { ok: true; supabase: ReturnType<typeof createClient>; profile: Profile }
  | { ok: false; error: string };

/** Resolve the signed-in user and their profile, or a friendly error. */
async function requireProfile(): Promise<AuthedContext> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Your session expired. Please log in again." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!profile) {
    return { ok: false, error: "Create your profile before editing links." };
  }

  return { ok: true, supabase, profile: profile as Profile };
}

function revalidateLinks(username?: string) {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/analytics");
  if (username) revalidatePath(`/${username}`);
}

export async function createLink(
  profileId: string,
  input: { title: unknown; url: unknown; subtitle?: unknown; icon?: unknown },
): Promise<LinkMutationResult> {
  try {
  const ctx = await requireProfile();
  if (!ctx.ok) return { error: ctx.error };
  if (!isUuid(profileId) || profileId !== ctx.profile.id) {
    return { error: "This link does not belong to your profile." };
  }

  const validated = validateLinkInput(input);
  if (!validated.value) return { error: validated.error };

  // Enforce per-profile link cap before writing.
  const { count } = await ctx.supabase
    .from("links")
    .select("id", { count: "exact", head: true })
    .eq("profile_id", profileId);

  if ((count ?? 0) >= MAX_LINKS_PER_PROFILE) {
    return {
      error: `You have reached the limit of ${MAX_LINKS_PER_PROFILE} links. Delete an existing link to add a new one.`,
    };
  }

  const { data: existing } = await ctx.supabase
    .from("links")
    .select("position")
    .eq("profile_id", profileId)
    .order("position", { ascending: false })
    .limit(1);

  const highest = existing?.[0]?.position ?? -1;
  const position = Math.min(highest + 1, MAX_POSITION);

  const { data, error } = await ctx.supabase
    .from("links")
    .insert({
      profile_id: profileId,
      title: validated.value.title,
      url: validated.value.url,
      subtitle: validated.value.subtitle || null,
      icon: validated.value.icon || null,
      position,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message || "Could not add the link." };
  }

  revalidateLinks(ctx.profile.username);
  return { success: true, link: data as ProfileLink };
  } catch (err) {
    logError("createLink", err);
    return { error: "Something went wrong. Please try again." };
  }
}

export async function updateLink(
  linkId: string,
  input: { title: unknown; url: unknown; subtitle?: unknown; icon?: unknown },
): Promise<LinkMutationResult> {
  try {
  const ctx = await requireProfile();
  if (!ctx.ok) return { error: ctx.error };
  if (!isUuid(linkId)) return { error: "Invalid link." };

  const validated = validateLinkInput(input);
  if (!validated.value) return { error: validated.error };

  const { data, error } = await ctx.supabase
    .from("links")
    .update({
      title: validated.value.title,
      url: validated.value.url,
      subtitle: validated.value.subtitle || null,
      icon: validated.value.icon || null,
    })
    .eq("id", linkId)
    .select()
    .single();

  // `.single()` yields no row (and PGRST116) when RLS hid the link because it
  // belongs to someone else.
  if (error || !data) {
    return { error: error?.message || "Could not update the link." };
  }

  revalidateLinks(ctx.profile.username);
  return { success: true, link: data as ProfileLink };
  } catch (err) {
    logError("updateLink", err);
    return { error: "Something went wrong. Please try again." };
  }
}

export async function setLinkActive(
  linkId: string,
  active: boolean,
): Promise<LinkMutationResult> {
  try {
  const ctx = await requireProfile();
  if (!ctx.ok) return { error: ctx.error };
  if (!isUuid(linkId)) return { error: "Invalid link." };

  const { data, error } = await ctx.supabase
    .from("links")
    .update({ is_active: active })
    .eq("id", linkId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return { error: "Could not update the link visibility." };
  }

  revalidateLinks(ctx.profile.username);
  return { success: true };
  } catch (err) {
    logError("setLinkActive", err);
    return { error: "Something went wrong. Please try again." };
  }
}

export async function deleteLink(linkId: string): Promise<LinkMutationResult> {
  try {
  const ctx = await requireProfile();
  if (!ctx.ok) return { error: ctx.error };
  if (!isUuid(linkId)) return { error: "Invalid link." };

  const { data, error } = await ctx.supabase
    .from("links")
    .delete()
    .eq("id", linkId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return { error: "Could not delete the link." };
  }

  revalidateLinks(ctx.profile.username);
  return { success: true };
  } catch (err) {
    logError("deleteLink", err);
    return { error: "Something went wrong. Please try again." };
  }
}

/** Persist a new ordering. Positions are rewritten only for owned links. */
export async function reorderLinks(
  orderedIds: string[],
): Promise<LinkMutationResult> {
  try {
  const ctx = await requireProfile();
  if (!ctx.ok) return { error: ctx.error };

  if (
    !Array.isArray(orderedIds) ||
    orderedIds.length === 0 ||
    orderedIds.length > MAX_POSITION ||
    !orderedIds.every((id) => isUuid(id))
  ) {
    return { error: "Invalid reorder request." };
  }

  // Only touch rows the caller owns; RLS silently filters the rest, so the
  // count check below catches any attempt to reorder someone else's links.
  const { count } = await ctx.supabase
    .from("links")
    .select("id", { count: "exact", head: true })
    .eq("profile_id", ctx.profile.id)
    .in("id", orderedIds);

  if (count !== orderedIds.length) {
    return { error: "Could not save the new order. Please try again." };
  }

  const results = await Promise.all(
    orderedIds.map((id, index) =>
      ctx.supabase.from("links").update({ position: index }).eq("id", id),
    ),
  );

  if (results.some((result) => result.error)) {
    return { error: "Could not save the new order. Please try again." };
  }

  revalidateLinks(ctx.profile.username);
  return { success: true };
  } catch (err) {
    logError("reorderLinks", err);
    return { error: "Something went wrong. Please try again." };
  }
}
