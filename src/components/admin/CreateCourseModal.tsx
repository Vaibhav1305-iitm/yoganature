"use client";

import { useState } from "react";
import {
  COURSE_CATEGORIES,
  COURSE_LEVELS,
  COURSE_MODES,
} from "@/lib/admin-validation";
import type { CourseFullRecord, InstructorRecord } from "@/lib/courses";
import { COVER_PRESETS } from "@/lib/cover-presets";
import { CoverImagePicker } from "./CoverImagePicker";

interface CreateCourseModalProps {
  open: boolean;
  instructors: InstructorRecord[];
  onClose: () => void;
  onCreated: (course: CourseFullRecord) => void;
  onToast: (msg: string) => void;
}

export function CreateCourseModal({
  open,
  instructors,
  onClose,
  onCreated,
  onToast,
}: CreateCourseModalProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(COURSE_CATEGORIES[2]);
  const [deliveryMode, setDeliveryMode] = useState<(typeof COURSE_MODES)[number]>("Hybrid");
  const [level, setLevel] = useState<(typeof COURSE_LEVELS)[number]>("All Levels");
  const [durationWeeks, setDurationWeeks] = useState(6);
  const [feeAmount, setFeeAmount] = useState(149);
  const [summary, setSummary] = useState("");
  const [imageUrl, setImageUrl] = useState(COVER_PRESETS[0].url);
  const [instructorId, setInstructorId] = useState<number | null>(
    instructors[0]?.id ?? null
  );
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          deliveryMode,
          level,
          durationWeeks,
          feeAmount,
          summary: summary || `Structured ${title} training module in ${category}.`,
          imageUrl,
          instructorId,
          status,
        }),
      });
      const data = (await res.json()) as { course?: CourseFullRecord; error?: string };
      if (!res.ok || !data.course) {
        onToast(data.error ?? "Unable to create course.");
        return;
      }
      onCreated(data.course);
      setTitle("");
      setSummary("");
      setImageUrl(COVER_PRESETS[0].url);
      onClose();
      onToast(`Created "${data.course.title}"`);
    } catch {
      onToast("Network error while creating course.");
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
        onSubmit={handleSubmit}
        className="yn-frosted-sheet max-h-[92vh] w-full max-w-lg space-y-4 overflow-y-auto overscroll-contain rounded-2xl border p-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">New Course</h2>
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-1 text-xs"
            style={{ color: "var(--yn-text-2)" }}
          >
            ✕
          </button>
        </div>

        <CoverImagePicker
          value={imageUrl}
          folder="courses"
          onChange={setImageUrl}
          onError={onToast}
        />

        <div className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-medium">Course title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Therapeutic Pranayama Certification"
              className="yn-field w-full px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">Summary</label>
            <textarea
              rows={2}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Short 1-2 line overview displayed on course cards."
              className="yn-field w-full px-3 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="yn-field w-full px-3 py-2 text-xs"
              >
                {COURSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium">Format</label>
              <select
                value={deliveryMode}
                onChange={(e) =>
                  setDeliveryMode(e.target.value as (typeof COURSE_MODES)[number])
                }
                className="yn-field w-full px-3 py-2 text-xs"
              >
                {COURSE_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block font-medium">Level</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as (typeof COURSE_LEVELS)[number])}
                className="yn-field w-full px-2.5 py-2 text-xs"
              >
                {COURSE_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium">Weeks</label>
              <input
                type="number"
                min={1}
                value={durationWeeks}
                onChange={(e) => setDurationWeeks(Number(e.target.value) || 1)}
                className="yn-field w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Fee (USD)</label>
              <input
                type="number"
                min={0}
                value={feeAmount}
                onChange={(e) => setFeeAmount(Number(e.target.value) || 0)}
                className="yn-field w-full px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium">Instructor</label>
              <select
                value={instructorId ?? ""}
                onChange={(e) =>
                  setInstructorId(e.target.value ? Number(e.target.value) : null)
                }
                className="yn-field w-full px-3 py-2 text-xs"
              >
                <option value="">Unassigned</option>
                {instructors.map((inst) => (
                  <option key={inst.id} value={inst.id}>
                    {inst.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium">Initial Visibility</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "draft" | "published")}
                className="yn-field w-full px-3 py-2 text-xs"
              >
                <option value="draft">Draft</option>
                <option value="published">Published (Live)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-4 py-2 text-xs font-medium"
            style={{ borderColor: "var(--yn-border-strong)" }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg px-4 py-2 text-xs font-medium disabled:opacity-60"
            style={{
              background: "var(--yn-btn-primary-bg)",
              color: "var(--yn-btn-primary-text)",
            }}
          >
            {saving ? "Creating..." : "Create course"}
          </button>
        </div>
      </form>
    </div>
  );
}
