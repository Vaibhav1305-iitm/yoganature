"use client";

import { useState } from "react";
import { Trash2, Plus } from "lucide-react";
import {
  BATCH_STATUSES,
  COURSE_CATEGORIES,
  COURSE_LEVELS,
  COURSE_MODES,
  COURSE_STATUSES,
  LESSON_TYPES,
} from "@/lib/admin-validation";
import type { CourseFullRecord, InstructorRecord } from "@/lib/courses";
import { CoverImagePicker, coverContainerStyle } from "./CoverImagePicker";

interface CourseEditorSheetProps {
  course: CourseFullRecord | null;
  instructors: InstructorRecord[];
  onClose: () => void;
  onUpdated: (course: CourseFullRecord) => void;
  onDeleted: (courseId: number) => void;
  onToast: (msg: string) => void;
}

export function CourseEditorSheet({
  course,
  instructors,
  onClose,
  onUpdated,
  onDeleted,
  onToast,
}: CourseEditorSheetProps) {
  const [activeTab, setActiveTab] = useState<"details" | "syllabus" | "batches">("details");

  if (!course) return null;

  return (
    <CourseEditorSheetInner
      key={course.id}
      course={course}
      instructors={instructors}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      onClose={onClose}
      onUpdated={onUpdated}
      onDeleted={onDeleted}
      onToast={onToast}
    />
  );
}

function CourseEditorSheetInner({
  course,
  instructors,
  activeTab,
  setActiveTab,
  onClose,
  onUpdated,
  onDeleted,
  onToast,
}: {
  course: CourseFullRecord;
  instructors: InstructorRecord[];
  activeTab: "details" | "syllabus" | "batches";
  setActiveTab: (t: "details" | "syllabus" | "batches") => void;
  onClose: () => void;
  onUpdated: (course: CourseFullRecord) => void;
  onDeleted: (courseId: number) => void;
  onToast: (msg: string) => void;
}) {
  const [title, setTitle] = useState(course.title);
  const [slug, setSlug] = useState(course.slug);
  const [category, setCategory] = useState(course.category);
  const [level, setLevel] = useState(course.level);
  const [deliveryMode, setDeliveryMode] = useState(course.deliveryMode);
  const [durationWeeks, setDurationWeeks] = useState(course.durationWeeks);
  const [totalHours, setTotalHours] = useState(course.totalHours);
  const [feeAmount, setFeeAmount] = useState(course.feeAmount);
  const [maxSeats, setMaxSeats] = useState(course.maxSeats);
  const [certificateIncluded, setCertificateIncluded] = useState(course.certificateIncluded);
  const [isFeatured, setIsFeatured] = useState(course.isFeatured);
  const [status, setStatus] = useState(course.status);
  const [instructorId, setInstructorId] = useState<number | null>(course.instructorId);
  const [imageUrl, setImageUrl] = useState(course.imageUrl);
  const [summary, setSummary] = useState(course.summary);
  const [description, setDescription] = useState(course.description);
  const [prerequisites, setPrerequisites] = useState(course.prerequisites);
  const [outcomesText, setOutcomesText] = useState(course.learningOutcomes.join("\n"));

  const [newModTitle, setNewModTitle] = useState("");
  const [lessonDrafts, setLessonDrafts] = useState<
    Record<number, { title: string; type: (typeof LESSON_TYPES)[number]; dur: number; preview: boolean }>
  >({});

  const [batchName, setBatchName] = useState("");
  const [batchStart, setBatchStart] = useState("");
  const [batchEnd, setBatchEnd] = useState("");
  const [batchSchedule, setBatchSchedule] = useState("");
  const [batchSeats, setBatchSeats] = useState(course.maxSeats);
  const [batchStatus, setBatchStatus] = useState<(typeof BATCH_STATUSES)[number]>("open");

  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const selectedInstructorName =
    instructors.find((i) => i.id === instructorId)?.name ?? course.instructorName;

  async function saveDetails() {
    setSaving(true);
    try {
      const learningOutcomes = outcomesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch(`/api/admin/courses/${course.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          category,
          level,
          deliveryMode,
          durationWeeks,
          totalHours,
          feeAmount,
          maxSeats,
          certificateIncluded,
          isFeatured,
          status,
          instructorId,
          imageUrl,
          summary,
          description,
          prerequisites,
          learningOutcomes,
        }),
      });
      const data = (await res.json()) as { course?: CourseFullRecord; error?: string };
      if (!res.ok || !data.course) {
        onToast(data.error ?? "Unable to save course.");
        return;
      }
      onUpdated(data.course);
      onToast("Course details & card image saved");
    } catch {
      onToast("Network error while saving course.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteCourse() {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/courses/${course.id}`, { method: "DELETE" });
      if (!res.ok) {
        onToast("Unable to delete course.");
        return;
      }
      onDeleted(course.id);
      onClose();
      onToast(`Deleted "${course.title}"`);
    } catch {
      onToast("Network error.");
    } finally {
      setSaving(false);
    }
  }

  async function runCurriculum(payload: Record<string, unknown>, msg: string) {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/courses/${course.id}/curriculum`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { course?: CourseFullRecord; error?: string };
      if (!res.ok || !data.course) {
        onToast(data.error ?? "Curriculum update failed.");
        return;
      }
      onUpdated(data.course);
      onToast(msg);
    } catch {
      onToast("Network error.");
    } finally {
      setSaving(false);
    }
  }

  async function addBatch(e: React.FormEvent) {
    e.preventDefault();
    if (!batchName.trim()) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/courses/${course.id}/batches`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          batchName,
          startDate: batchStart,
          endDate: batchEnd,
          scheduleText: batchSchedule,
          seatLimit: batchSeats,
          status: batchStatus,
        }),
      });
      const data = (await res.json()) as { course?: CourseFullRecord; error?: string };
      if (!res.ok || !data.course) {
        onToast(data.error ?? "Unable to create batch.");
        return;
      }
      onUpdated(data.course);
      setBatchName("");
      setBatchStart("");
      setBatchEnd("");
      setBatchSchedule("");
      onToast("Created new batch");
    } catch {
      onToast("Network error.");
    } finally {
      setSaving(false);
    }
  }

  async function updateBatchStatus(batchId: number, nextStatus: string) {
    const res = await fetch(`/api/admin/courses/${course.id}/batches`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ batchId, status: nextStatus }),
    });
    const data = (await res.json()) as { course?: CourseFullRecord };
    if (res.ok && data.course) {
      onUpdated(data.course);
      onToast("Batch status updated");
    }
  }

  async function deleteBatch(batchId: number) {
    const res = await fetch(`/api/admin/courses/${course.id}/batches?batchId=${batchId}`, {
      method: "DELETE",
    });
    const data = (await res.json()) as { course?: CourseFullRecord };
    if (res.ok && data.course) {
      onUpdated(data.course);
      onToast("Removed batch");
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end overflow-hidden bg-black/45 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="yn-frosted-sheet flex h-full w-full max-w-3xl flex-col overflow-hidden border-l">
        <div
          className="flex shrink-0 items-center justify-between gap-3 border-b px-6 py-4"
          style={{ borderColor: "var(--yn-border)" }}
        >
          <div className="min-w-0">
            <div className="text-xs" style={{ color: "var(--yn-text-3)" }}>
              Course #{String(course.courseNumber).padStart(2, "0")} • {category}
            </div>
            <h2 className="truncate text-base font-semibold">{title || course.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-3 py-1.5 text-xs font-medium"
            style={{ borderColor: "var(--yn-border-strong)" }}
          >
            Close
          </button>
        </div>

        <div
          className="flex shrink-0 gap-5 border-b px-6 pt-3 text-xs font-medium"
          style={{ borderColor: "var(--yn-border)" }}
        >
          {(
            [
              ["details", "Details & Thumbnail"],
              ["syllabus", `Curriculum (${course.modules.length})`],
              ["batches", `Batches & Seats (${course.batches.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className="border-b-2 pb-3"
              style={{
                borderColor: activeTab === id ? "var(--yn-text)" : "transparent",
                color: activeTab === id ? "var(--yn-text)" : "var(--yn-text-2)",
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-6 text-xs">
            {activeTab === "details" && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                <div className="space-y-4 md:col-span-7">
                  <CoverImagePicker
                    value={imageUrl}
                    folder="courses"
                    onChange={setImageUrl}
                    onError={onToast}
                  />

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-medium">Title</label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="yn-field w-full px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium">Slug</label>
                      <input
                        type="text"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                        className="yn-field w-full px-3 py-2 font-mono text-xs"
                      />
                    </div>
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
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div>
                      <label className="mb-1 block font-medium">Format</label>
                      <select
                        value={deliveryMode}
                        onChange={(e) =>
                          setDeliveryMode(e.target.value as CourseFullRecord["deliveryMode"])
                        }
                        className="yn-field w-full px-2.5 py-2 text-xs"
                      >
                        {COURSE_MODES.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block font-medium">Level</label>
                      <select
                        value={level}
                        onChange={(e) => setLevel(e.target.value as CourseFullRecord["level"])}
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
                        className="yn-field w-full px-2.5 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium">Total Hrs</label>
                      <input
                        type="number"
                        min={1}
                        value={totalHours}
                        onChange={(e) => setTotalHours(Number(e.target.value) || 1)}
                        className="yn-field w-full px-2.5 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="mb-1 block font-medium">Fee (USD)</label>
                      <input
                        type="number"
                        min={0}
                        value={feeAmount}
                        onChange={(e) => setFeeAmount(Number(e.target.value) || 0)}
                        className="yn-field w-full px-2.5 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium">Max Seats</label>
                      <input
                        type="number"
                        min={1}
                        value={maxSeats}
                        onChange={(e) => setMaxSeats(Number(e.target.value) || 1)}
                        className="yn-field w-full px-2.5 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium">Visibility</label>
                      <select
                        value={status}
                        onChange={(e) =>
                          setStatus(e.target.value as CourseFullRecord["status"])
                        }
                        className="yn-field w-full px-2.5 py-2 text-xs"
                      >
                        {COURSE_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-5 pt-1">
                    <label className="flex items-center gap-2 font-medium">
                      <input
                        type="checkbox"
                        checked={certificateIncluded}
                        onChange={(e) => setCertificateIncluded(e.target.checked)}
                      />
                      Certificate included
                    </label>
                    <label className="flex items-center gap-2 font-medium">
                      <input
                        type="checkbox"
                        checked={isFeatured}
                        onChange={(e) => setIsFeatured(e.target.checked)}
                      />
                      Featured course
                    </label>
                  </div>

                  <div>
                    <label className="mb-1 block font-medium">Card Summary</label>
                    <textarea
                      rows={2}
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      className="yn-field w-full px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-medium">Full Description</label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="yn-field w-full px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-medium">Prerequisites</label>
                    <input
                      type="text"
                      value={prerequisites}
                      onChange={(e) => setPrerequisites(e.target.value)}
                      className="yn-field w-full px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-medium">
                      Learning Outcomes (one per line)
                    </label>
                    <textarea
                      rows={3}
                      value={outcomesText}
                      onChange={(e) => setOutcomesText(e.target.value)}
                      className="yn-field w-full px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                {/* Live Public Card Preview */}
                <div className="space-y-4 md:col-span-5">
                  <div className="font-medium" style={{ color: "var(--yn-text-2)" }}>
                    Live Card Preview
                  </div>
                  <div className="yn-panel overflow-hidden">
                    <div
                      className="flex h-36 flex-col justify-between p-3 text-white"
                      style={coverContainerStyle(imageUrl, course.thumbTone)}
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded bg-black/50 px-1.5 py-0.5 font-mono text-xs">
                          #{String(course.courseNumber).padStart(2, "0")}
                        </span>
                        <span className="rounded bg-black/55 px-2 py-0.5 text-xs">
                          {status === "published" ? "Public" : status}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="rounded bg-black/45 px-2 py-0.5">{category}</span>
                        <span className="rounded bg-black/55 px-1.5 py-0.5">
                          {durationWeeks}w • {course.lessonCount} lessons
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1.5 p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-sm font-semibold">{title || "Untitled"}</div>
                        <span className="shrink-0 font-semibold">
                          {feeAmount === 0 ? "Free" : `$${feeAmount}`}
                        </span>
                      </div>
                      <p className="line-clamp-2" style={{ color: "var(--yn-text-2)" }}>
                        {summary}
                      </p>
                      <div style={{ color: "var(--yn-text-3)" }}>
                        {selectedInstructorName} • {deliveryMode}
                      </div>
                    </div>
                  </div>

                  {/* Danger zone */}
                  <div
                    className="rounded-xl border p-3.5 space-y-2"
                    style={{ borderColor: "var(--yn-border)" }}
                  >
                    <div className="font-medium" style={{ color: "var(--yn-bad-text)" }}>
                      Delete course
                    </div>
                    {!confirmDelete ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-medium"
                        style={{ borderColor: "var(--yn-border-strong)" }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete permanently
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={deleteCourse}
                          disabled={saving}
                          className="rounded-lg px-3 py-1.5 font-medium"
                          style={{
                            background: "var(--yn-bad-bg)",
                            color: "var(--yn-bad-text)",
                          }}
                        >
                          Confirm delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(false)}
                          className="px-2 py-1"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "syllabus" && (
              <div className="space-y-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newModTitle.trim()) return;
                    runCurriculum(
                      { action: "create_module", title: newModTitle.trim(), description: "" },
                      "Added curriculum module"
                    );
                    setNewModTitle("");
                  }}
                  className="flex flex-wrap gap-2"
                >
                  <input
                    type="text"
                    value={newModTitle}
                    onChange={(e) => setNewModTitle(e.target.value)}
                    placeholder="New module title (e.g., Module 3: Case Studies)"
                    className="yn-field min-w-[220px] flex-1 px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1 rounded-lg px-3.5 py-2 font-medium"
                    style={{
                      background: "var(--yn-btn-primary-bg)",
                      color: "var(--yn-btn-primary-text)",
                    }}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add module
                  </button>
                </form>

                {course.modules.map((mod) => {
                  const draft = lessonDrafts[mod.id] ?? {
                    title: "",
                    type: "Video" as const,
                    dur: 20,
                    preview: false,
                  };
                  return (
                    <div
                      key={mod.id}
                      className="yn-panel space-y-3 p-4"
                      style={{ background: "var(--yn-surface-2)" }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-semibold">{mod.title}</div>
                        <button
                          type="button"
                          onClick={() =>
                            runCurriculum(
                              { action: "delete_module", moduleId: mod.id },
                              "Deleted module"
                            )
                          }
                          className="text-xs font-medium hover:underline"
                          style={{ color: "var(--yn-bad-text)" }}
                        >
                          Remove module
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        {mod.lessons.map((lesson) => (
                          <div
                            key={lesson.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-2.5"
                            style={{
                              background: "var(--yn-surface)",
                              borderColor: "var(--yn-border)",
                            }}
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className="rounded px-1.5 py-0.5 font-medium"
                                style={{ background: "var(--yn-chip-bg)" }}
                              >
                                {lesson.lessonType}
                              </span>
                              <span className="font-medium">{lesson.title}</span>
                            </div>

                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  runCurriculum(
                                    {
                                      action: "update_lesson",
                                      lessonId: lesson.id,
                                      title: lesson.title,
                                      lessonType: lesson.lessonType,
                                      durationMinutes: lesson.durationMinutes,
                                      contentText: lesson.contentText,
                                      mediaUrl: lesson.mediaUrl,
                                      isFreePreview: !lesson.isFreePreview,
                                    },
                                    "Updated preview setting"
                                  )
                                }
                                className="rounded px-2 py-0.5 font-medium"
                                style={
                                  lesson.isFreePreview
                                    ? { background: "var(--yn-ok-bg)", color: "var(--yn-ok-text)" }
                                    : { background: "var(--yn-chip-bg)", color: "var(--yn-text-3)" }
                                }
                              >
                                {lesson.isFreePreview ? "Free preview" : "Enrolled only"}
                              </button>
                              <span style={{ color: "var(--yn-text-3)" }}>
                                {lesson.durationMinutes} min
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  runCurriculum(
                                    { action: "delete_lesson", lessonId: lesson.id },
                                    "Removed lesson"
                                  )
                                }
                                style={{ color: "var(--yn-bad-text)" }}
                              >
                                ✕
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Add lesson to this module */}
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={draft.title}
                          onChange={(e) =>
                            setLessonDrafts({
                              ...lessonDrafts,
                              [mod.id]: { ...draft, title: e.target.value },
                            })
                          }
                          placeholder="Add lesson title..."
                          className="yn-field min-w-[160px] flex-1 px-2.5 py-1.5 text-xs"
                        />
                        <select
                          value={draft.type}
                          onChange={(e) =>
                            setLessonDrafts({
                              ...lessonDrafts,
                              [mod.id]: {
                                ...draft,
                                type: e.target.value as (typeof LESSON_TYPES)[number],
                              },
                            })
                          }
                          className="yn-field px-2 py-1.5 text-xs"
                        >
                          {LESSON_TYPES.map((lt) => (
                            <option key={lt} value={lt}>
                              {lt}
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min={1}
                          value={draft.dur}
                          onChange={(e) =>
                            setLessonDrafts({
                              ...lessonDrafts,
                              [mod.id]: { ...draft, dur: Number(e.target.value) || 15 },
                            })
                          }
                          className="yn-field w-16 px-2 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!draft.title.trim()) return;
                            runCurriculum(
                              {
                                action: "create_lesson",
                                moduleId: mod.id,
                                title: draft.title.trim(),
                                lessonType: draft.type,
                                durationMinutes: draft.dur,
                                isFreePreview: draft.preview,
                              },
                              "Added lesson"
                            );
                            setLessonDrafts({
                              ...lessonDrafts,
                              [mod.id]: { title: "", type: "Video", dur: 20, preview: false },
                            });
                          }}
                          className="rounded-lg border px-3 py-1.5 font-medium"
                          style={{
                            background: "var(--yn-surface)",
                            borderColor: "var(--yn-border-strong)",
                          }}
                        >
                          + Lesson
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === "batches" && (
              <div className="space-y-4">
                <form
                  onSubmit={addBatch}
                  className="yn-panel space-y-3 p-4"
                  style={{ background: "var(--yn-surface-2)" }}
                >
                  <div className="font-semibold">Create New Cohort / Batch</div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={batchName}
                      onChange={(e) => setBatchName(e.target.value)}
                      placeholder="Batch name (e.g., Spring 2027 Cohort)"
                      className="yn-field px-3 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={batchSchedule}
                      onChange={(e) => setBatchSchedule(e.target.value)}
                      placeholder="Schedule (e.g., Sat & Sun • 8 AM IST)"
                      className="yn-field px-3 py-1.5 text-xs"
                    />
                    <input
                      type="date"
                      value={batchStart}
                      onChange={(e) => setBatchStart(e.target.value)}
                      className="yn-field px-3 py-1.5 text-xs"
                    />
                    <input
                      type="date"
                      value={batchEnd}
                      onChange={(e) => setBatchEnd(e.target.value)}
                      className="yn-field px-3 py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      min={1}
                      value={batchSeats}
                      onChange={(e) => setBatchSeats(Number(e.target.value) || 20)}
                      placeholder="Seat limit"
                      className="yn-field px-3 py-1.5 text-xs"
                    />
                    <select
                      value={batchStatus}
                      onChange={(e) =>
                        setBatchStatus(e.target.value as (typeof BATCH_STATUSES)[number])
                      }
                      className="yn-field px-3 py-1.5 text-xs"
                    >
                      {BATCH_STATUSES.map((bs) => (
                        <option key={bs} value={bs}>
                          {bs}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={saving}
                      className="rounded-lg px-3.5 py-1.5 font-medium"
                      style={{
                        background: "var(--yn-btn-primary-bg)",
                        color: "var(--yn-btn-primary-text)",
                      }}
                    >
                      + Add batch
                    </button>
                  </div>
                </form>

                <div className="space-y-2.5">
                  {course.batches.map((b) => (
                    <div
                      key={b.id}
                      className="yn-panel flex flex-wrap items-center justify-between gap-3 p-4"
                    >
                      <div>
                        <div className="font-semibold">{b.batchName}</div>
                        <div style={{ color: "var(--yn-text-2)" }}>
                          {b.startDate || "TBD"} {b.endDate ? `→ ${b.endDate}` : ""} •{" "}
                          {b.scheduleText || "Flexible schedule"}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="tabular-nums">
                          {b.enrolledCount}/{b.seatLimit} seats
                        </span>
                        <select
                          value={b.status}
                          onChange={(e) => updateBatchStatus(b.id, e.target.value)}
                          className="yn-field px-2.5 py-1 text-xs"
                        >
                          {BATCH_STATUSES.map((bs) => (
                            <option key={bs} value={bs}>
                              {bs}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => deleteBatch(b.id)}
                          style={{ color: "var(--yn-bad-text)" }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
        </div>

        <div
          className="flex shrink-0 justify-end gap-2 border-t px-6 py-4"
          style={{ borderColor: "var(--yn-border)" }}
        >
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-4 py-2 text-xs font-medium"
            style={{ borderColor: "var(--yn-border-strong)" }}
          >
            Close
          </button>
          {activeTab === "details" && (
            <button
              type="button"
              onClick={saveDetails}
              disabled={saving}
              className="rounded-lg px-4 py-2 text-xs font-medium disabled:opacity-60"
              style={{
                background: "var(--yn-btn-primary-bg)",
                color: "var(--yn-btn-primary-text)",
              }}
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
