"use client";

import { useState } from "react";
import { COURSE_CATEGORIES } from "@/lib/admin-validation";
import type { CourseFullRecord } from "@/lib/courses";
import { coverContainerStyle } from "./CoverImagePicker";

interface CoursesSectionProps {
  courses: CourseFullRecord[];
  searchQuery: string;
  onEditCourse: (courseId: number) => void;
  onOpenCreate: () => void;
  onCourseUpdated: (course: CourseFullRecord) => void;
  onToast: (msg: string) => void;
}

const FILTER_CHIPS = [
  "All",
  "Published",
  "Draft",
  "Archived",
  ...COURSE_CATEGORIES,
];

export function CoursesSection({
  courses,
  searchQuery,
  onEditCourse,
  onOpenCreate,
  onCourseUpdated,
  onToast,
}: CoursesSectionProps) {
  const [filter, setFilter] = useState("All");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const q = searchQuery.trim().toLowerCase();
  const filtered = courses.filter((c) => {
    const matchFilter =
      filter === "All" ||
      (filter === "Published" && c.status === "published") ||
      (filter === "Draft" && c.status === "draft") ||
      (filter === "Archived" && c.status === "archived") ||
      c.category === filter;

    const matchSearch =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.instructorName.toLowerCase().includes(q) ||
      String(c.courseNumber).includes(q) ||
      c.category.toLowerCase().includes(q);

    return matchFilter && matchSearch;
  });

  async function togglePublish(course: CourseFullRecord) {
    const nextStatus = course.status === "published" ? "draft" : "published";
    setTogglingId(course.id);
    try {
      const res = await fetch(`/api/admin/courses/${course.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json()) as { course?: CourseFullRecord; error?: string };
      if (!res.ok || !data.course) {
        onToast(data.error ?? "Unable to update visibility.");
        return;
      }
      onCourseUpdated(data.course);
      onToast(
        `"${course.title}" set to ${nextStatus === "published" ? "Public" : "Draft"}`
      );
    } catch {
      onToast("Network error.");
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold tracking-tight">Course Management</h1>
        <div className="flex items-center gap-2">
          <div
            className="inline-flex rounded-lg border p-0.5 text-xs font-medium"
            style={{ background: "var(--yn-surface)", borderColor: "var(--yn-border)" }}
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className="rounded-md px-3 py-1"
              style={
                viewMode === "grid"
                  ? { background: "var(--yn-surface-2)", color: "var(--yn-text)" }
                  : { color: "var(--yn-text-2)" }
              }
            >
              Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className="rounded-md px-3 py-1"
              style={
                viewMode === "table"
                  ? { background: "var(--yn-surface-2)", color: "var(--yn-text)" }
                  : { color: "var(--yn-text-2)" }
              }
            >
              List
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenCreate}
            className="rounded-lg px-3.5 py-1.5 text-xs font-medium"
            style={{
              background: "var(--yn-btn-primary-bg)",
              color: "var(--yn-btn-primary-text)",
            }}
          >
            + New course
          </button>
        </div>
      </div>

      {/* Horizontal Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap pb-1">
        {FILTER_CHIPS.map((chip) => {
          const active = filter === chip;
          return (
            <button
              key={chip}
              type="button"
              onClick={() => setFilter(chip)}
              className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium"
              style={
                active
                  ? {
                      background: "var(--yn-chip-active-bg)",
                      color: "var(--yn-chip-active-text)",
                    }
                  : { background: "var(--yn-chip-bg)", color: "var(--yn-text)" }
              }
            >
              {chip}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div
          className="yn-panel p-8 text-center text-xs"
          style={{ color: "var(--yn-text-2)" }}
        >
          No courses match the active filter.
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c) => {
            const isPub = c.status === "published";
            return (
              <article
                key={c.id}
                className="yn-panel flex flex-col justify-between overflow-hidden"
              >
                <div>
                  <div
                    className="flex h-36 flex-col justify-between p-3.5 text-white"
                    style={coverContainerStyle(c.imageUrl, c.thumbTone)}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="rounded bg-black/45 px-2 py-0.5 font-mono">
                        #{String(c.courseNumber).padStart(2, "0")}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEditCourse(c.id)}
                          className="rounded bg-black/55 px-2 py-0.5 font-medium text-white hover:bg-black/75"
                        >
                          {c.imageUrl ? "Change image" : "+ Add image"}
                        </button>
                        <span className="rounded bg-black/55 px-2 py-0.5">
                          {isPub ? "Public" : c.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-end justify-between text-xs">
                      <span className="rounded bg-black/45 px-2 py-0.5">{c.category}</span>
                      <span className="rounded bg-black/60 px-1.5 py-0.5">
                        {c.durationWeeks}w • {c.lessonCount} lessons
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 p-4 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        onClick={() => onEditCourse(c.id)}
                        className="cursor-pointer text-sm font-semibold hover:underline"
                      >
                        {c.title}
                      </h3>
                      <span className="shrink-0 font-semibold">
                        {c.feeAmount === 0 ? "Free" : `$${c.feeAmount}`}
                      </span>
                    </div>
                    <p className="line-clamp-2" style={{ color: "var(--yn-text-2)" }}>
                      {c.summary}
                    </p>
                    <div className="pt-1" style={{ color: "var(--yn-text-3)" }}>
                      {c.instructorName} • {c.deliveryMode} • {c.enrolledCount}/{c.maxSeats} seats
                    </div>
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
                    disabled={togglingId === c.id}
                    onClick={() => togglePublish(c)}
                    data-checked={isPub}
                    aria-label={`Toggle publish for ${c.title}`}
                    className="yn-toggle"
                  >
                    <span className="yn-toggle-knob" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditCourse(c.id)}
                    className="font-medium hover:underline"
                  >
                    Manage syllabus →
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="yn-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr
                  className="border-b font-medium"
                  style={{
                    borderColor: "var(--yn-border)",
                    color: "var(--yn-text-2)",
                    background: "var(--yn-surface-2)",
                  }}
                >
                  <th className="px-4 py-3">Course</th>
                  <th className="px-4 py-3">Visibility</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Format</th>
                  <th className="px-4 py-3">Fee &amp; Length</th>
                  <th className="px-4 py-3">Seats</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--yn-border)" }}>
                {filtered.map((c) => {
                  const isPub = c.status === "published";
                  return (
                    <tr key={c.id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div
                            onClick={() => onEditCourse(c.id)}
                            className="flex h-14 w-24 shrink-0 cursor-pointer flex-col justify-between rounded-lg p-1.5 text-white"
                            style={coverContainerStyle(c.imageUrl, c.thumbTone)}
                          >
                            <span className="self-start rounded bg-black/45 px-1 font-mono text-xs">
                              #{String(c.courseNumber).padStart(2, "0")}
                            </span>
                            <span className="self-end rounded bg-black/55 px-1 text-xs">
                              {c.lessonCount}L
                            </span>
                          </div>
                          <div className="min-w-0 max-w-xs">
                            <div
                              onClick={() => onEditCourse(c.id)}
                              className="cursor-pointer truncate font-semibold hover:underline"
                            >
                              {c.title}
                            </div>
                            <div className="truncate" style={{ color: "var(--yn-text-3)" }}>
                              {c.instructorName} • {c.summary}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={togglingId === c.id}
                            onClick={() => togglePublish(c)}
                            data-checked={isPub}
                            aria-label={`Toggle publish for ${c.title}`}
                            className="yn-toggle"
                          >
                            <span className="yn-toggle-knob" />
                          </button>
                          <span
                            style={{
                              color: isPub ? "var(--yn-ok-text)" : "var(--yn-text-3)",
                            }}
                          >
                            {isPub ? "Public" : c.status}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3" style={{ color: "var(--yn-text-2)" }}>
                        {c.category}
                      </td>
                      <td className="px-4 py-3">
                        <div>{c.deliveryMode}</div>
                        <div style={{ color: "var(--yn-text-3)" }}>{c.level}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">
                          {c.feeAmount === 0 ? "Free" : `$${c.feeAmount}`}
                        </div>
                        <div style={{ color: "var(--yn-text-3)" }}>
                          {c.durationWeeks} weeks
                        </div>
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {c.enrolledCount} / {c.maxSeats}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onEditCourse(c.id)}
                          className="rounded-lg border px-3 py-1.5 font-medium"
                          style={{ borderColor: "var(--yn-border-strong)" }}
                        >
                          Details &amp; Image
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
