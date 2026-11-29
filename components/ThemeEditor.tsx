"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import { ProfilePreview } from "@/components/ProfilePreview";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import {
  THEME_PRESETS,
  THEME_STYLES,
  isValidHex,
  normalizeTheme,
  themeCssVars,
} from "@/lib/theme";
import type { Profile, ProfileLink, Theme, ThemeStyle } from "@/lib/types";
import { cn } from "@/lib/utils";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

const STYLE_LABELS: Record<ThemeStyle, string> = {
  solid: "Solid",
  outline: "Outline",
  shadow: "Soft shadow",
};

type ThemeEditorProps = {
  profile: Profile;
  links: ProfileLink[];
};

export function ThemeEditor({ profile, links }: ThemeEditorProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initialTheme = normalizeTheme(profile.theme);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [savedTheme, setSavedTheme] = useState<Theme>(initialTheme);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile.avatar_url);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const dirty = JSON.stringify(theme) !== JSON.stringify(savedTheme);
  const bio = profile.bio ?? "";

  function updateTheme(patch: Partial<Theme>) {
    setTheme((current) => ({ ...current, ...patch }));
  }

  async function handleSave() {
    if (!isValidHex(theme.bg) || !isValidHex(theme.button) || !isValidHex(theme.buttonText)) {
      toast.error("Colors must be valid hex values, like #0f5132.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast.error("Your session expired. Please log in again.");
        return;
      }

      const { error } = await supabase
        .from("profiles")
        .update({ theme })
        .eq("user_id", user.id);

      if (error) {
        toast.error(error.message || "Could not save your theme.");
        return;
      }

      setSavedTheme(theme);
      toast.success("Theme saved");
      router.refresh();
    } catch {
      toast.error("Could not save your theme. Check your connection.");
    } finally {
      setSaving(false);
    }
  }

  async function handleAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Use a PNG, JPEG, WebP, or GIF image.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      toast.error("Avatars must be 2 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast.error("Your session expired. Please log in again.");
        return;
      }

      const extension = file.name.split(".").pop()?.toLowerCase() || "png";
      const path = `${user.id}/avatar-${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, file, {
          cacheControl: "3600",
          upsert: true,
          contentType: file.type,
        });

      if (uploadError) {
        toast.error(uploadError.message || "Upload failed. Is the avatars bucket created?");
        return;
      }

      const { data: publicUrlData } = supabase.storage.from("avatars").getPublicUrl(path);
      const newUrl = publicUrlData.publicUrl;

      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: newUrl })
        .eq("user_id", user.id);

      if (updateError) {
        toast.error(updateError.message || "Could not save the avatar.");
        return;
      }

      // Best-effort cleanup of the previous upload in this user's folder.
      const previousUrl = avatarUrl;
      if (previousUrl && previousUrl.includes(`/avatars/${user.id}/`)) {
        const previousPath = previousUrl.split(`/avatars/${user.id}/`)[1];
        if (previousPath && !previousPath.includes("..")) {
          void supabase.storage
            .from("avatars")
            .remove([`${user.id}/${previousPath}`]);
        }
      }

      setAvatarUrl(newUrl);
      toast.success("Avatar updated");
      router.refresh();
    } catch {
      toast.error("Upload failed. Check your connection and try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-5">
        <Card>
          <CardHeader>
            <CardTitle>Avatar</CardTitle>
            <CardDescription>
              Square images look best. PNG, JPEG, WebP or GIF, up to 2 MB.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-lg font-semibold text-muted-foreground">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  profile.display_name.slice(0, 1).toUpperCase() || "?"
                )}
              </div>
              <div className="space-y-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ALLOWED_TYPES.join(",")}
                  className="hidden"
                  onChange={handleAvatarChange}
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                >
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ImagePlus className="h-4 w-4" />
                  )}
                  {avatarUrl ? "Replace avatar" : "Upload avatar"}
                </Button>
                <p className="text-xs text-muted-foreground">
                  Stored publicly in your Supabase bucket.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Presets</CardTitle>
            <CardDescription>
              Start with a palette, then fine-tune it below.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
              {THEME_PRESETS.map((preset) => {
                const active =
                  theme.bg === preset.theme.bg &&
                  theme.button === preset.theme.button &&
                  theme.style === preset.theme.style;
                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => setTheme(preset.theme)}
                    className={cn(
                      "group flex flex-col items-center gap-2 rounded-xl border p-2 transition-all hover:shadow-sm",
                      active ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : "",
                    )}
                    aria-pressed={active}
                  >
                    <span
                      className="flex h-9 w-full items-center justify-center rounded-lg"
                      style={{ backgroundColor: preset.theme.bg }}
                    >
                      <span
                        className="h-4 w-4 rounded-full"
                        style={{ backgroundColor: preset.theme.button }}
                      />
                    </span>
                    <span className="text-[11px] font-medium text-muted-foreground group-hover:text-foreground">
                      {preset.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Colors</CardTitle>
            <CardDescription>
              Use a picker or paste any hex value.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <ColorField
                label="Background"
                value={theme.bg}
                onChange={(value) => updateTheme({ bg: value })}
              />
              <ColorField
                label="Button"
                value={theme.button}
                onChange={(value) => updateTheme({ button: value })}
              />
              <ColorField
                label="Button text"
                value={theme.buttonText}
                onChange={(value) => updateTheme({ buttonText: value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Button style</Label>
              <div className="flex flex-wrap gap-2">
                {THEME_STYLES.map((style) => (
                  <Button
                    key={style}
                    type="button"
                    size="sm"
                    variant={theme.style === style ? "default" : "outline"}
                    onClick={() => updateTheme({ style })}
                  >
                    {STYLE_LABELS[style]}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {dirty ? "You have unsaved changes." : "All changes saved."}
          </p>
          <Button onClick={handleSave} disabled={saving || !dirty}>
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save appearance
          </Button>
        </div>
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-semibold">Live preview</p>
          <span className="text-xs text-muted-foreground">Updates instantly</span>
        </div>
        <div
          className="rounded-2xl border bg-secondary/40 p-4"
          style={themeCssVars(theme)}
        >
          <ProfilePreview
            displayName={profile.display_name}
            username={profile.username}
            bio={bio}
            avatarUrl={avatarUrl}
            theme={theme}
            links={links}
          />
        </div>
      </div>
    </div>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={isValidHex(value) ? value : "#000000"}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-10 shrink-0 cursor-pointer rounded-md border bg-background p-1"
          aria-label={`${label} color picker`}
        />
        <Input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          maxLength={7}
          spellCheck={false}
          className="font-mono text-xs uppercase"
          aria-label={`${label} hex value`}
        />
      </div>
    </div>
  );
}
