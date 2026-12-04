"use client";

import type { CSSProperties } from "react";
import { useState } from "react";
import { Upload, X } from "lucide-react";
import { COVER_PRESETS } from "@/lib/cover-presets";

export function coverContainerStyle(imageUrl: string, fallbackTone = "#3f4f44"): CSSProperties {
  if (imageUrl) {
    return {
      backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.28), rgba(0,0,0,0.52)), url("${imageUrl}")`,
      backgroundSize: "cover",
      backgroundPosition: "center",
    };
  }
  return { backgroundColor: fallbackTone };
}

interface CoverImagePickerProps {
  value: string;
  folder: "courses" | "topics" | "media" | "instructors";
  onChange: (url: string) => void;
  onError?: (msg: string) => void;
  label?: string;
}

export function CoverImagePicker({
  value,
  folder,
  onChange,
  onError,
  label = "Card Image (Thumbnail)",
}: CoverImagePickerProps) {
  const [uploading, setUploading] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", folder);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: form,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        onError?.(data.error ?? "Upload failed.");
        return;
      }
      onChange(data.url);
    } catch {
      onError?.("Network error during upload.");
    } finally {
      setUploading(false);
    }
  }

  const displayUrl = value.startsWith("data:") ? "" : value;

  return (
    <div
      className="space-y-3 rounded-xl border p-3.5 text-xs"
      style={{ background: "var(--yn-surface-2)", borderColor: "var(--yn-border)" }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold">{label}</span>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 font-medium hover:underline"
            style={{ color: "var(--yn-bad-text)" }}
          >
            <X className="h-3.5 w-3.5" />
            Remove image
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 font-medium"
          style={{ background: "var(--yn-surface)", borderColor: "var(--yn-border-strong)" }}
        >
          <Upload className="h-3.5 w-3.5" />
          <span>{uploading ? "Uploading..." : "Upload image"}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            disabled={uploading}
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        <input
          type="text"
          value={displayUrl}
          onChange={(e) => onChange(e.target.value)}
          placeholder={value.startsWith("data:") ? "Preset cover active (or paste URL)" : "Or paste image URL (/api/uploads/...)"}
          className="yn-field min-w-[170px] flex-1 px-2.5 py-1.5 text-xs"
        />
      </div>

      <div className="space-y-1.5">
        <div style={{ color: "var(--yn-text-3)" }}>Quick cover presets:</div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {COVER_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onChange(preset.url)}
              className="flex h-10 items-end overflow-hidden rounded-lg border p-1 text-xs font-medium text-white"
              style={{
                borderColor: value === preset.url ? "var(--yn-text)" : "var(--yn-border-strong)",
                backgroundImage: `url("${preset.url}")`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <span className="w-full truncate rounded bg-black/50 px-1 text-center">
                {preset.id === "hydro-wave"
                  ? "Water"
                  : preset.id === "ayurveda-leaf"
                    ? "Herbs"
                    : preset.label.split(" ")[0]}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
