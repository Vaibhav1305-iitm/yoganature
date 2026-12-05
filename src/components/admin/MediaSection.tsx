"use client";

import { useState } from "react";
import type { MediaItemRecord } from "@/lib/media";
import { CoverImagePicker, coverContainerStyle } from "./CoverImagePicker";

interface MediaSectionProps {
  items: MediaItemRecord[];
  onItemsChange: (list: MediaItemRecord[]) => void;
  onToast: (msg: string) => void;
}

export function MediaSection({ items, onItemsChange, onToast }: MediaSectionProps) {
  const [kindTab, setKindTab] = useState<"gallery" | "product">("gallery");
  const [editing, setEditing] = useState<MediaItemRecord | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newCat, setNewCat] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newImg, setNewImg] = useState("");

  const filtered = items.filter((m) => m.kind === kindTab);

  async function quickReplaceImage(item: MediaItemRecord, file: File) {
    const form = new FormData();
    form.append("file", file);
    form.append("folder", "media");

    const up = await fetch("/api/admin/upload", { method: "POST", body: form });
    const upData = (await up.json()) as { url?: string; error?: string };
    if (!up.ok || !upData.url) {
      onToast(upData.error ?? "Upload failed.");
      return;
    }

    const res = await fetch(`/api/admin/media/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageUrl: upData.url }),
    });
    const data = (await res.json()) as { items?: MediaItemRecord[]; error?: string };
    if (res.ok && data.items) {
      onItemsChange(data.items);
      onToast(`Updated "${item.title}" card image`);
    }
  }

  async function addItem(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: kindTab,
        title: newTitle,
        categoryOrTagline: newCat || (kindTab === "gallery" ? "Yoga Practice" : "Practice Essential"),
        description: newDesc,
        imageUrl: newImg,
        isPublished: true,
      }),
    });
    const data = (await res.json()) as { items?: MediaItemRecord[]; error?: string };
    if (!res.ok || !data.items) {
      onToast(data.error ?? "Unable to add card.");
      return;
    }
    onItemsChange(data.items);
    setNewTitle("");
    setNewCat("");
    setNewDesc("");
    setNewImg("");
    setShowAdd(false);
    onToast(`Added "${newTitle}"`);
  }

  async function deleteItem(id: number) {
    const res = await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
    const data = (await res.json()) as { items?: MediaItemRecord[] };
    if (res.ok && data.items) {
      onItemsChange(data.items);
      onToast("Removed media item");
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Gallery &amp; Products Media</h1>
          <p className="text-xs" style={{ color: "var(--yn-text-2)" }}>
            Upload, replace, and manage card images for /gallery and /products.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <div
            className="inline-flex rounded-lg border p-0.5 font-medium"
            style={{ background: "var(--yn-surface)", borderColor: "var(--yn-border)" }}
          >
            <button
              type="button"
              onClick={() => setKindTab("gallery")}
              className="rounded-md px-3 py-1"
              style={
                kindTab === "gallery"
                  ? { background: "var(--yn-surface-2)", color: "var(--yn-text)" }
                  : { color: "var(--yn-text-2)" }
              }
            >
              Photo Gallery
            </button>
            <button
              type="button"
              onClick={() => setKindTab("product")}
              className="rounded-md px-3 py-1"
              style={
                kindTab === "product"
                  ? { background: "var(--yn-surface-2)", color: "var(--yn-text)" }
                  : { color: "var(--yn-text-2)" }
              }
            >
              Products
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="rounded-lg px-3.5 py-1.5 font-medium"
            style={{
              background: "var(--yn-btn-primary-bg)",
              color: "var(--yn-btn-primary-text)",
            }}
          >
            + Add {kindTab === "gallery" ? "photo" : "product"}
          </button>
        </div>
      </div>

      {showAdd && (
        <form onSubmit={addItem} className="yn-panel space-y-3 p-4 text-xs">
          <CoverImagePicker
            value={newImg}
            folder="media"
            onChange={setNewImg}
            onError={onToast}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Title"
              className="yn-field px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              placeholder={kindTab === "gallery" ? "Category (e.g., Ayurveda)" : "Tagline"}
              className="yn-field px-3 py-2 text-xs"
            />
          </div>
          <textarea
            rows={2}
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Caption or description"
            className="yn-field w-full px-3 py-2 text-xs"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-lg border px-3 py-1.5 font-medium"
              style={{ borderColor: "var(--yn-border-strong)" }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg px-4 py-1.5 font-medium"
              style={{
                background: "var(--yn-btn-primary-bg)",
                color: "var(--yn-btn-primary-text)",
              }}
            >
              Save item
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <div key={item.id} className="yn-panel flex flex-col justify-between overflow-hidden">
            <div>
              <div
                className="flex h-36 items-start justify-between p-3 text-xs text-white"
                style={coverContainerStyle(item.imageUrl, "#3f4f44")}
              >
                <span className="rounded bg-black/50 px-2 py-0.5">{item.categoryOrTagline}</span>
                <label className="cursor-pointer rounded bg-black/60 px-2.5 py-0.5 font-medium hover:bg-black/80">
                  Replace image
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      if (f) void quickReplaceImage(item, f);
                    }}
                  />
                </label>
              </div>

              <div className="space-y-1 p-4 text-xs">
                <div className="text-sm font-semibold">{item.title}</div>
                <p className="line-clamp-2" style={{ color: "var(--yn-text-2)" }}>
                  {item.description}
                </p>
              </div>
            </div>

            <div
              className="flex items-center justify-between border-t px-4 py-2.5 text-xs"
              style={{
                borderColor: "var(--yn-border)",
                background: "var(--yn-surface-2)",
              }}
            >
              <button
                type="button"
                onClick={() => setEditing(item)}
                className="font-medium hover:underline"
              >
                Edit details &amp; image
              </button>
              <button
                type="button"
                onClick={() => void deleteItem(item.id)}
                style={{ color: "var(--yn-bad-text)" }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <MediaEditDialog
          key={editing.id}
          item={editing}
          onClose={() => setEditing(null)}
          onSaved={(list) => {
            onItemsChange(list);
            setEditing(null);
          }}
          onToast={onToast}
        />
      )}
    </section>
  );
}

function MediaEditDialog({
  item,
  onClose,
  onSaved,
  onToast,
}: {
  item: MediaItemRecord;
  onClose: () => void;
  onSaved: (list: MediaItemRecord[]) => void;
  onToast: (msg: string) => void;
}) {
  const [title, setTitle] = useState(item.title);
  const [categoryOrTagline, setCategoryOrTagline] = useState(item.categoryOrTagline);
  const [description, setDescription] = useState(item.description);
  const [imageUrl, setImageUrl] = useState(item.imageUrl);
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/media/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, categoryOrTagline, description, imageUrl }),
      });
      const data = (await res.json()) as { items?: MediaItemRecord[]; error?: string };
      if (!res.ok || !data.items) {
        onToast(data.error ?? "Unable to save media.");
        return;
      }
      onSaved(data.items);
      onToast(`Saved "${title}"`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={save}
        className="yn-frosted-sheet max-h-[92vh] w-full max-w-md space-y-3 overflow-y-auto overscroll-contain rounded-2xl border p-5 text-xs"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Edit Card</h2>
          <button type="button" onClick={onClose} style={{ color: "var(--yn-text-2)" }}>
            ✕
          </button>
        </div>

        <CoverImagePicker
          value={imageUrl}
          folder="media"
          onChange={setImageUrl}
          onError={onToast}
        />

        <div>
          <label className="mb-1 block font-medium">Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="yn-field w-full px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block font-medium">
            {item.kind === "gallery" ? "Category" : "Tagline"}
          </label>
          <input
            type="text"
            required
            value={categoryOrTagline}
            onChange={(e) => setCategoryOrTagline(e.target.value)}
            className="yn-field w-full px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block font-medium">Description</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="yn-field w-full px-3 py-2 text-xs"
          />
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-4 py-2 font-medium"
            style={{ borderColor: "var(--yn-border-strong)" }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg px-4 py-2 font-medium"
            style={{
              background: "var(--yn-btn-primary-bg)",
              color: "var(--yn-btn-primary-text)",
            }}
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}
