"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, X } from "lucide-react";
import { toast } from "sonner";

import { createProfile } from "@/app/dashboard/setup/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { isReservedUsername } from "@/lib/reserved-usernames";
import { isValidUsername, siteUrl } from "@/lib/utils";

const BIO_LIMIT = 160;

export function SetupForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [checking, setChecking] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);

  const normalized = username.trim().toLowerCase();
  const formatValid = isValidUsername(normalized);
  const reserved = isReservedUsername(normalized);

  useEffect(() => {
    if (!formatValid || reserved) {
      setAvailable(null);
      setChecking(false);
      return;
    }

    let cancelled = false;
    setChecking(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/username-check?username=${encodeURIComponent(normalized)}`,
        );
        if (!res.ok) {
          if (!cancelled) { setAvailable(null); setChecking(false); }
          return;
        }
        const json = (await res.json()) as { available: boolean };
        if (!cancelled) {
          setAvailable(json.available);
          setChecking(false);
        }
      } catch {
        if (!cancelled) {
          setAvailable(null);
          setChecking(false);
        }
      }
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [normalized, formatValid, reserved]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!formatValid) {
      toast.error("Pick a valid username first.");
      return;
    }
    if (reserved) {
      toast.error("That username is reserved.");
      return;
    }
    if (available === false) {
      toast.error("That username is already taken.");
      return;
    }

    setSaving(true);
    try {
      const result = await createProfile({ username: normalized, displayName, bio });
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Your page is live. Add your first link.");
      router.push("/dashboard");
      router.refresh();
    } catch {
      toast.error("Could not create your page. Check your connection.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg animate-fade-in-up py-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight">Claim your username</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This becomes your public page address. Choose carefully — you can
          change it later in Settings.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-7 space-y-5 rounded-2xl border bg-card p-6 shadow-sm"
      >
        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <div className="flex items-center rounded-md border border-input bg-background shadow-sm focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background">
            <span className="pl-3 text-sm text-muted-foreground">
              {siteUrl().replace(/^https?:\/\//, "")}/
            </span>
            <Input
              id="username"
              value={username}
              onChange={(event) =>
                setUsername(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
              }
              placeholder="yourname"
              autoComplete="off"
              spellCheck={false}
              className="border-0 pl-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
              maxLength={30}
              required
            />
            <span className="pr-3">
              {checking && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
              {!checking && available === true && <Check className="h-4 w-4 text-emerald-600" />}
              {!checking && available === false && <X className="h-4 w-4 text-destructive" />}
            </span>
          </div>
          {normalized.length > 0 && !formatValid && (
            <p className="text-xs text-destructive">
              3–30 characters. Lowercase letters, numbers, and hyphens only.
            </p>
          )}
          {formatValid && reserved && (
            <p className="text-xs text-destructive">
              That username is reserved by the app. Try another.
            </p>
          )}
          {formatValid && !reserved && available === false && (
            <p className="text-xs text-destructive">That username is taken.</p>
          )}
          {formatValid && !reserved && available === true && (
            <p className="text-xs text-emerald-600">Available — it&apos;s yours.</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="displayName">Display name</Label>
          <Input
            id="displayName"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            placeholder="Ava Morgan"
            maxLength={60}
            required
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="bio">Bio (optional)</Label>
            <span className="text-xs text-muted-foreground">
              {bio.length}/{BIO_LIMIT}
            </span>
          </div>
          <Textarea
            id="bio"
            value={bio}
            onChange={(event) => setBio(event.target.value.slice(0, BIO_LIMIT))}
            placeholder="Designer, writer, and plant parent. Building small things on the internet."
            rows={3}
            maxLength={BIO_LIMIT}
          />
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={saving || checking || available === false}
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          Create my page
        </Button>
      </form>
    </div>
  );
}
