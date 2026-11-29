"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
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
import type { LinkFormValues, ProfileLink } from "@/lib/types";
import { normalizeUrl } from "@/lib/utils";

const EMOJIS = [
  "🔗",
  "🌐",
  "🎨",
  "✍️",
  "📮",
  "🎧",
  "📷",
  "🎬",
  "🛍️",
  "📚",
  "💼",
  "🎵",
  "▶️",
  "💬",
  "📅",
  "☕",
  "🚀",
  "✨",
  "❤️",
  "🏡",
  "🧠",
  "🍃",
  "💡",
  "📝",
];

const EMPTY_VALUES: LinkFormValues = {
  title: "",
  url: "",
  subtitle: "",
  icon: "",
};

type LinkDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  link: ProfileLink | null;
  onSubmit: (values: LinkFormValues) => Promise<boolean>;
};

export function LinkDialog({
  open,
  onOpenChange,
  link,
  onSubmit,
}: LinkDialogProps) {
  const [values, setValues] = useState<LinkFormValues>(EMPTY_VALUES);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setValues(
      link
        ? {
            title: link.title,
            url: link.url,
            subtitle: link.subtitle ?? "",
            icon: link.icon ?? "",
          }
        : EMPTY_VALUES,
    );
  }, [open, link]);

  function update<K extends keyof LinkFormValues>(key: K, value: LinkFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const title = values.title.trim();
    const normalizedUrl = normalizeUrl(values.url);

    if (!title) {
      toast.error("Add a title for this link.");
      return;
    }
    if (!normalizedUrl) {
      toast.error("Enter a valid http(s) URL, like https://example.com.");
      return;
    }

    setSaving(true);
    try {
      const saved = await onSubmit({
        title,
        url: normalizedUrl,
        subtitle: values.subtitle.trim(),
        icon: values.icon.trim(),
      });
      if (saved) onOpenChange(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{link ? "Edit link" : "Add a link"}</DialogTitle>
          <DialogDescription>
            {link
              ? "Update the details for this link."
              : "Paste any URL and give it a title people will want to click."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="link-title">Title</Label>
            <Input
              id="link-title"
              value={values.title}
              onChange={(event) => update("title", event.target.value)}
              placeholder="My portfolio"
              maxLength={80}
              autoFocus
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="link-url">URL</Label>
            <Input
              id="link-url"
              value={values.url}
              onChange={(event) => update("url", event.target.value)}
              placeholder="https://example.com"
              inputMode="url"
              spellCheck={false}
              required
            />
            <p className="text-xs text-muted-foreground">
              Missing https:// is added automatically. Only http and https links
              are allowed.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="link-subtitle">Subtitle (optional)</Label>
            <Textarea
              id="link-subtitle"
              value={values.subtitle}
              onChange={(event) => update("subtitle", event.target.value.slice(0, 120))}
              placeholder="Selected work, 2020–2026"
              rows={2}
              maxLength={120}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="link-icon">Icon or emoji (optional)</Label>
            <div className="flex items-center gap-2">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border bg-secondary/50 text-lg">
                {values.icon || "—"}
              </span>
              <Input
                id="link-icon"
                value={values.icon}
                onChange={(event) => update("icon", event.target.value.slice(0, 8))}
                placeholder="Paste an emoji or a short symbol"
                className="flex-1"
              />
            </div>
            <div className="grid grid-cols-12 gap-1 pt-1">
              {EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => update("icon", emoji)}
                  className="flex h-8 items-center justify-center rounded-md text-base transition-colors hover:bg-accent"
                  aria-label={`Use ${emoji} as the icon`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div
            className="flex items-center gap-3 rounded-xl bg-zinc-950 px-4 py-3 text-white"
            aria-hidden="true"
          >
            <span className="text-lg">{values.icon || "🔗"}</span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">
                {values.title || "Your link title"}
              </span>
              {values.subtitle && (
                <span className="block truncate text-xs text-white/60">
                  {values.subtitle}
                </span>
              )}
            </span>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {link ? "Save changes" : "Add link"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
