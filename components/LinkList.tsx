"use client";

import { useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ExternalLink,
  GripVertical,
  Link2,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { LinkDialog } from "@/components/LinkDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import {
  createLink,
  deleteLink,
  reorderLinks,
  setLinkActive,
  updateLink,
} from "@/app/dashboard/actions";
import type { LinkFormValues, ProfileLink } from "@/lib/types";
import { cn, displayUrl } from "@/lib/utils";

type LinkListProps = {
  profileId: string;
  initialLinks: ProfileLink[];
};

export function LinkList({ profileId, initialLinks }: LinkListProps) {
  const [links, setLinks] = useState<ProfileLink[]>(initialLinks);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ProfileLink | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<ProfileLink | null>(null);
  const [deleting, setDeleting] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function openAddDialog() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEditDialog(link: ProfileLink) {
    setEditing(link);
    setDialogOpen(true);
  }

  async function handleSave(values: LinkFormValues) {
    // The dialog already validated and normalized the URL; these actions
    // re-validate server-side so the browser is never trusted.
    if (editing) {
      const result = await updateLink(editing.id, values);
      if (result.error || !result.link) {
        toast.error(result.error || "Could not update the link.");
        return false;
      }
      setLinks((current) =>
        current.map((item) => (item.id === editing.id ? result.link! : item)),
      );
      toast.success("Link updated");
      return true;
    }

    const result = await createLink(profileId, values);
    if (result.error || !result.link) {
      toast.error(result.error || "Could not add the link.");
      return false;
    }

    setLinks((current) => [...current, result.link!]);
    toast.success("Link added");
    return true;
  }

  async function handleToggle(link: ProfileLink, checked: boolean) {
    const previous = links;
    setLinks((current) =>
      current.map((item) =>
        item.id === link.id ? { ...item, is_active: checked } : item,
      ),
    );

    const result = await setLinkActive(link.id, checked);
    if (result.error) {
      setLinks(previous);
      toast.error(result.error);
    }
  }

  async function handleDelete() {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const result = await deleteLink(confirmDelete.id);
      if (result.error) {
        toast.error(result.error);
        return;
      }

      setLinks((current) => current.filter((item) => item.id !== confirmDelete.id));
      toast.success("Link deleted");
      setConfirmDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  async function persistOrder(next: ProfileLink[], previous: ProfileLink[]) {
    const result = await reorderLinks(next.map((link) => link.id));
    if (result.error) {
      setLinks(previous);
      toast.error(result.error);
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = links.findIndex((link) => link.id === active.id);
    const newIndex = links.findIndex((link) => link.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    const previous = links;
    const next = arrayMove(links, oldIndex, newIndex).map((link, index) => ({
      ...link,
      position: index,
    }));

    setLinks(next);
    void persistOrder(next, previous);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {links.length} {links.length === 1 ? "link" : "links"}
          {links.length > 1 && " · drag to reorder"}
        </p>
        <Button onClick={openAddDialog}>
          <Plus className="h-4 w-4" />
          Add link
        </Button>
      </div>

      {links.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Link2 className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-semibold">Your page is empty</h2>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            Add your portfolio, newsletter, store, or latest video. Your first
            link is one click away.
          </p>
          <Button className="mt-5" onClick={openAddDialog}>
            <Plus className="h-4 w-4" />
            Add your first link
          </Button>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis]}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={links.map((link) => link.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2.5">
              {links.map((link) => (
                <SortableLinkRow
                  key={link.id}
                  link={link}
                  onToggle={handleToggle}
                  onEdit={openEditDialog}
                  onDelete={setConfirmDelete}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <LinkDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        link={editing}
        onSubmit={handleSave}
      />

      <Dialog
        open={confirmDelete !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmDelete(null);
        }}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete this link?</DialogTitle>
            <DialogDescription>
              &ldquo;{confirmDelete?.title}&rdquo; will be removed from your page.
              Its click history will be deleted too. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setConfirmDelete(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
              Delete link
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

type SortableLinkRowProps = {
  link: ProfileLink;
  onToggle: (link: ProfileLink, checked: boolean) => void;
  onEdit: (link: ProfileLink) => void;
  onDelete: (link: ProfileLink) => void;
};

function SortableLinkRow({
  link,
  onToggle,
  onEdit,
  onDelete,
}: SortableLinkRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: link.id });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "group flex items-center gap-3 rounded-xl border bg-card px-3 py-3 shadow-sm sm:px-4",
        isDragging && "relative z-10 opacity-80 shadow-lg ring-2 ring-primary/30",
        !link.is_active && "opacity-70",
      )}
    >
      <button
        type="button"
        className="cursor-grab touch-none rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground active:cursor-grabbing"
        aria-label={`Reorder ${link.title}`}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-lg">
        {link.icon || <Link2 className="h-4 w-4 text-muted-foreground" />}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-semibold">{link.title}</p>
          {!link.is_active && (
            <Badge variant="secondary" className="shrink-0 px-1.5 py-0 text-[10px]">
              Hidden
            </Badge>
          )}
        </div>
        {link.subtitle && (
          <p className="truncate text-xs text-muted-foreground">{link.subtitle}</p>
        )}
        <a
          href={link.url}
          target="_blank"
          rel="noreferrer noopener"
          className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate text-xs text-muted-foreground/80 hover:text-primary"
        >
          <span className="truncate">{displayUrl(link.url)}</span>
          <ExternalLink className="h-3 w-3 shrink-0" />
        </a>
      </div>

      <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
        <Switch
          checked={link.is_active}
          onCheckedChange={(checked) => onToggle(link, checked)}
          aria-label={`${link.is_active ? "Hide" : "Show"} ${link.title}`}
        />
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => onEdit(link)}
          aria-label={`Edit ${link.title}`}
        >
          <Pencil className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
          onClick={() => onDelete(link)}
          aria-label={`Delete ${link.title}`}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
