import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/rate-limit";

/**
 * Permanently deletes the signed-in user. Auth deletion cascades to the
 * profile, links, views and clicks through foreign key constraints. Storage
 * objects are outside the relational tree, so they are removed explicitly.
 *
 * Rate limited to 1 request per user per 30 minutes to prevent abuse (e.g.
 * stolen token scripts mass-deleting accounts) while allowing a legitimate
 * user who changes their mind within the cooldown window to retry manually.
 */
export async function POST() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 1 deletion every 30 minutes per account — enough for a genuine user, tight
  // enough to stop a compromised token from wiping multiple accounts quickly.
  const { ok, retryAfter } = rateLimit(`account-delete:${user.id}`, 1, 30 * 60 * 1000);
  if (!ok) {
    return NextResponse.json(
      { error: `Please wait ${retryAfter}s before trying again.` },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  const admin = createAdminClient();

  // Best-effort avatar cleanup before the user row disappears.
  try {
    const { data: files } = await admin.storage.from("avatars").list(user.id, {
      limit: 100,
    });
    if (files && files.length > 0) {
      await admin.storage
        .from("avatars")
        .remove(files.map((file) => `${user.id}/${file.name}`));
    }
  } catch {
    // Never block account deletion on storage cleanup.
  }

  const { error } = await admin.auth.admin.deleteUser(user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Admin deletion invalidates all refresh tokens immediately. The browser
  // will receive a 401 on its next authenticated call, at which point the
  // middleware and client-side error handling will redirect to /login.
  return NextResponse.json({ success: true });
}
