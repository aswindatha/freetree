import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/**
 * Permanently deletes the signed-in user. Auth deletion cascades to the
 * profile, links, views and clicks through foreign key constraints. Storage
 * objects are outside the relational tree, so they are removed explicitly.
 */
export async function POST() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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

  return NextResponse.json({ success: true });
}
