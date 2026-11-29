"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Copy, Loader2, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { updateProfileSettings } from "@/app/dashboard/settings/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types";
import { siteUrl } from "@/lib/utils";

export function SettingsForm({ profile, email }: { profile: Profile; email: string }) {
  const router = useRouter();
  const [username, setUsername] = useState(profile.username);
  const [displayName, setDisplayName] = useState(profile.display_name);
  const [bio, setBio] = useState(profile.bio ?? "");
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [deleting, setDeleting] = useState(false);

  const publicUrl = `${siteUrl()}/${username}`;
  const dirty =
    username !== profile.username ||
    displayName !== profile.display_name ||
    bio !== (profile.bio ?? "");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      toast.success("Profile link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const result = await updateProfileSettings({ username, displayName, bio });
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Settings saved");
      router.refresh();
    } catch {
      toast.error("Could not save changes. Check your connection.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    if (deleteConfirmation.trim().toLowerCase() !== profile.username) {
      toast.error("Type your username exactly to confirm.");
      return;
    }

    setDeleting(true);
    try {
      const response = await fetch("/api/account/delete", { method: "POST" });
      const payload = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        toast.error(payload.error || "Could not delete your account.");
        return;
      }

      try {
        const supabase = createClient();
        await supabase.auth.signOut();
      } catch {
        // The account is already gone; clearing cookies is best-effort.
      }

      toast.success("Your account and data have been deleted.");
      window.location.href = "/";
    } catch {
      toast.error("Could not delete your account. Check your connection.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave}>
        <Card>
          <CardHeader>
            <CardTitle>Profile details</CardTitle>
            <CardDescription>
              Your username is your public URL. Changing it makes the old link
              stop working.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="settings-username">Username</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="settings-username"
                  value={username}
                  onChange={(event) =>
                    setUsername(
                      event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                    )
                  }
                  maxLength={30}
                  spellCheck={false}
                  className="font-mono"
                  required
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleCopy}
                  aria-label="Copy public URL"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <p className="truncate text-xs text-muted-foreground">{publicUrl}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="settings-display-name">Display name</Label>
              <Input
                id="settings-display-name"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                maxLength={60}
                required
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="settings-bio">Bio</Label>
                <span className="text-xs text-muted-foreground">{bio.length}/160</span>
              </div>
              <Textarea
                id="settings-bio"
                value={bio}
                onChange={(event) => setBio(event.target.value.slice(0, 160))}
                rows={3}
                maxLength={160}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="settings-email">Email</Label>
              <Input id="settings-email" value={email} disabled readOnly />
              <p className="text-xs text-muted-foreground">
                Email changes are managed in Supabase Auth.
              </p>
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={saving || !dirty}>
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save changes
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>

      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-4 w-4" />
            Danger zone
          </CardTitle>
          <CardDescription>
            Deleting your account permanently removes your profile, links,
            avatar, and all analytics. This cannot be undone.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="h-4 w-4" />
            Delete my account
          </Button>
        </CardContent>
      </Card>

      <Dialog
        open={deleteOpen}
        onOpenChange={(open) => {
          setDeleteOpen(open);
          if (!open) setDeleteConfirmation("");
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete your FreeTree account?</DialogTitle>
            <DialogDescription>
              This permanently deletes your profile, every link, your avatar,
              and all view and click history. There is no undo.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="delete-confirm">
              Type <span className="font-mono font-semibold">{profile.username}</span>{" "}
              to confirm
            </Label>
            <Input
              id="delete-confirm"
              value={deleteConfirmation}
              onChange={(event) => setDeleteConfirmation(event.target.value)}
              autoComplete="off"
              placeholder={profile.username}
            />
          </div>

          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setDeleteOpen(false)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAccount}
              disabled={
                deleting || deleteConfirmation.trim().toLowerCase() !== profile.username
              }
            >
              {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
              Delete forever
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
