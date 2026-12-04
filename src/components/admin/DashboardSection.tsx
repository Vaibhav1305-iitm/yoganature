"use client";

import type { AdminSnapshot } from "@/lib/admin-snapshot";
import { coverContainerStyle } from "./CoverImagePicker";

interface DashboardSectionProps {
  data: AdminSnapshot;
  onNavigate: (tab: string) => void;
  onEditCourse: (courseId: number) => void;
}

export function DashboardSection({
  data,
  onNavigate,
  onEditCourse,
}: DashboardSectionProps) {
  const publishedCourses = data.courses.filter((c) => c.status === "published").length;
  const draftCourses = data.courses.filter((c) => c.status === "draft").length;
  const publishedArticles = data.articles.filter((a) => a.isPublished).length;
  const pendingConsults = data.consultations.filter((c) => c.status === "pending").length;
  const pendingEnrollments = data.enrollments.filter(
    (e) => e.enrollmentStatus === "inquiry" || e.enrollmentStatus === "pending_payment"
  ).length;
  const unreadMessages = data.contacts.filter((m) => m.status === "unread").length;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold tracking-tight">Dashboard</h1>
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => onNavigate("courses")}
            className="rounded-lg border px-3.5 py-1.5 font-medium"
            style={{ background: "var(--yn-surface)", borderColor: "var(--yn-border)" }}
          >
            Manage Courses
          </button>
          <button
            type="button"
            onClick={() => onNavigate("topics")}
            className="rounded-lg border px-3.5 py-1.5 font-medium"
            style={{ background: "var(--yn-surface)", borderColor: "var(--yn-border)" }}
          >
            Edit /topics/yoga
          </button>
        </div>
      </div>

      {/* 4-Metric KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="yn-panel space-y-1.5 p-4">
          <div className="text-xs font-medium" style={{ color: "var(--yn-text-2)" }}>
            Published Courses
          </div>
          <div className="text-2xl font-semibold tabular-nums">{publishedCourses}</div>
          <div className="text-xs" style={{ color: "var(--yn-text-3)" }}>
            {draftCourses} drafts • {data.courses.length} total
          </div>
        </div>

        <div className="yn-panel space-y-1.5 p-4">
          <div className="text-xs font-medium" style={{ color: "var(--yn-text-2)" }}>
            Enrollments
          </div>
          <div className="text-2xl font-semibold tabular-nums">{data.enrollments.length}</div>
          <div className="text-xs" style={{ color: "var(--yn-warn-text)" }}>
            {pendingEnrollments} awaiting confirmation
          </div>
        </div>

        <div className="yn-panel space-y-1.5 p-4">
          <div className="text-xs font-medium" style={{ color: "var(--yn-text-2)" }}>
            Topics &amp; Articles
          </div>
          <div className="text-2xl font-semibold tabular-nums">{publishedArticles}</div>
          <div className="text-xs" style={{ color: "var(--yn-text-3)" }}>
            {data.articles.length} total sno routes
          </div>
        </div>

        <div className="yn-panel space-y-1.5 p-4">
          <div className="text-xs font-medium" style={{ color: "var(--yn-text-2)" }}>
            Open Consultations
          </div>
          <div className="text-2xl font-semibold tabular-nums">{pendingConsults}</div>
          <div className="text-xs" style={{ color: "var(--yn-text-3)" }}>
            {unreadMessages} unread contact messages
          </div>
        </div>
      </div>

      {/* Two-Column Dashboard */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="yn-panel overflow-hidden lg:col-span-7">
          <div
            className="flex items-center justify-between border-b px-5 py-3.5"
            style={{ borderColor: "var(--yn-border)" }}
          >
            <h2 className="text-sm font-semibold">Recent Courses</h2>
            <button
              type="button"
              onClick={() => onNavigate("courses")}
              className="text-xs font-medium"
              style={{ color: "var(--yn-text-2)" }}
            >
              View all →
            </button>
          </div>
          <div className="divide-y" style={{ borderColor: "var(--yn-border)" }}>
            {data.courses.slice(0, 5).map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-3 px-5 py-3 text-xs">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className="flex h-9 w-14 shrink-0 items-end justify-end rounded-md p-1 font-mono text-xs text-white"
                    style={coverContainerStyle(c.imageUrl, c.thumbTone)}
                  >
                    <span className="rounded bg-black/50 px-1">
                      #{String(c.courseNumber).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="truncate font-medium">{c.title}</div>
                    <div style={{ color: "var(--yn-text-3)" }}>
                      {c.enrolledCount}/{c.maxSeats} seats • {c.deliveryMode}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onEditCourse(c.id)}
                  className="shrink-0 rounded-md border px-2.5 py-1 font-medium"
                  style={{ borderColor: "var(--yn-border-strong)" }}
                >
                  Edit
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="yn-panel overflow-hidden lg:col-span-5">
          <div className="border-b px-5 py-3.5" style={{ borderColor: "var(--yn-border)" }}>
            <h2 className="text-sm font-semibold">Pending Actions</h2>
          </div>
          <div className="divide-y text-xs" style={{ borderColor: "var(--yn-border)" }}>
            <div className="flex items-center justify-between gap-3 p-4">
              <div>
                <div className="font-medium">
                  {pendingConsults} Healing Help Consultations Pending
                </div>
                <div style={{ color: "var(--yn-text-3)" }}>
                  Verified via 2-step disclaimer gate
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("consultations")}
                className="shrink-0 rounded-lg border px-3 py-1.5 font-medium"
                style={{ borderColor: "var(--yn-border-strong)" }}
              >
                Review
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 p-4">
              <div>
                <div className="font-medium">
                  {pendingEnrollments} Course Inquiries / Pending Payments
                </div>
                <div style={{ color: "var(--yn-text-3)" }}>
                  Manage student roster &amp; certificates
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("enrollments")}
                className="shrink-0 rounded-lg border px-3 py-1.5 font-medium"
                style={{ borderColor: "var(--yn-border-strong)" }}
              >
                Open
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 p-4">
              <div>
                <div className="font-medium">/topics/yoga (sno=4)</div>
                <div style={{ color: "var(--yn-text-3)" }}>
                  Edit article sections, banners &amp; sub-topics
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("topics")}
                className="shrink-0 rounded-lg border px-3 py-1.5 font-medium"
                style={{ borderColor: "var(--yn-border-strong)" }}
              >
                Edit
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 p-4">
              <div>
                <div className="font-medium">Gallery &amp; Products Cards</div>
                <div style={{ color: "var(--yn-text-3)" }}>
                  {data.media.length} media items managed by admin
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("media")}
                className="shrink-0 rounded-lg border px-3 py-1.5 font-medium"
                style={{ borderColor: "var(--yn-border-strong)" }}
              >
                Media
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
