"use client";

import { useState } from "react";
import { ENROLLMENT_STATUSES, PAYMENT_STATUSES } from "@/lib/admin-validation";
import type { CourseFullRecord, EnrollmentRecord, InstructorRecord } from "@/lib/courses";

interface EnrollmentsSectionProps {
  enrollments: EnrollmentRecord[];
  instructors: InstructorRecord[];
  courses: CourseFullRecord[];
  searchQuery: string;
  onEnrollmentsChange: (list: EnrollmentRecord[]) => void;
  onInstructorsChange: (list: InstructorRecord[]) => void;
  onToast: (msg: string) => void;
}

const FILTER_OPTIONS = ["all", ...ENROLLMENT_STATUSES] as const;

export function EnrollmentsSection({
  enrollments,
  instructors,
  courses,
  searchQuery,
  onEnrollmentsChange,
  onInstructorsChange,
  onToast,
}: EnrollmentsSectionProps) {
  const [filter, setFilter] = useState<string>("all");
  const [showAddEnroll, setShowAddEnroll] = useState(false);
  const [studentName, setStudentName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [courseId, setCourseId] = useState<number>(courses[0]?.id ?? 1);

  const [showAddInst, setShowAddInst] = useState(false);
  const [instName, setInstName] = useState("");
  const [instRole, setInstRole] = useState("");
  const [instEmail, setInstEmail] = useState("");

  const q = searchQuery.trim().toLowerCase();
  const filtered = enrollments.filter((e) => {
    const matchF = filter === "all" || e.enrollmentStatus === filter;
    const matchQ =
      !q ||
      e.studentName.toLowerCase().includes(q) ||
      e.studentEmail.toLowerCase().includes(q) ||
      e.courseTitle.toLowerCase().includes(q);
    return matchF && matchQ;
  });

  async function updateEnrollment(
    id: number,
    patch: {
      enrollmentStatus?: string;
      paymentStatus?: string;
      issueCertificate?: boolean;
    }
  ) {
    try {
      const res = await fetch("/api/admin/enrollments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const data = (await res.json()) as { enrollments?: EnrollmentRecord[]; error?: string };
      if (!res.ok || !data.enrollments) {
        onToast(data.error ?? "Update failed.");
        return;
      }
      onEnrollmentsChange(data.enrollments);
      onToast("Updated enrollment record");
    } catch {
      onToast("Network error.");
    }
  }

  async function createEnrollment(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          studentName,
          studentEmail,
          phone,
          enrollmentStatus: "confirmed",
          paymentStatus: "paid",
        }),
      });
      const data = (await res.json()) as { enrollments?: EnrollmentRecord[]; error?: string };
      if (!res.ok || !data.enrollments) {
        onToast(data.error ?? "Unable to add student.");
        return;
      }
      onEnrollmentsChange(data.enrollments);
      setStudentName("");
      setStudentEmail("");
      setPhone("");
      setShowAddEnroll(false);
      onToast("Added student enrollment");
    } catch {
      onToast("Network error.");
    }
  }

  async function createInstructor(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/instructors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: instName,
          role: instRole,
          email: instEmail,
          isActive: true,
        }),
      });
      const data = (await res.json()) as { instructors?: InstructorRecord[]; error?: string };
      if (!res.ok || !data.instructors) {
        onToast(data.error ?? "Unable to add instructor.");
        return;
      }
      onInstructorsChange(data.instructors);
      setInstName("");
      setInstRole("");
      setInstEmail("");
      setShowAddInst(false);
      onToast("Added instructor");
    } catch {
      onToast("Network error.");
    }
  }

  async function deleteInstructor(id: number) {
    const res = await fetch(`/api/admin/instructors?id=${id}`, { method: "DELETE" });
    const data = (await res.json()) as { instructors?: InstructorRecord[] };
    if (res.ok && data.instructors) {
      onInstructorsChange(data.instructors);
      onToast("Removed instructor");
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold tracking-tight">Enrollments &amp; Faculty</h1>
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setShowAddEnroll((v) => !v)}
            className="rounded-lg px-3.5 py-1.5 font-medium"
            style={{
              background: "var(--yn-btn-primary-bg)",
              color: "var(--yn-btn-primary-text)",
            }}
          >
            + Add enrollment
          </button>
          <a
            href="/api/admin/enrollments?format=csv"
            className="rounded-lg border px-3.5 py-1.5 font-medium"
            style={{ background: "var(--yn-surface)", borderColor: "var(--yn-border-strong)" }}
          >
            Export CSV
          </a>
        </div>
      </div>

      {showAddEnroll && (
        <form onSubmit={createEnrollment} className="yn-panel grid grid-cols-1 gap-3 p-4 text-xs sm:grid-cols-5">
          <input
            type="text"
            required
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Student full name"
            className="yn-field px-3 py-2 text-xs"
          />
          <input
            type="email"
            required
            value={studentEmail}
            onChange={(e) => setStudentEmail(e.target.value)}
            placeholder="Student email"
            className="yn-field px-3 py-2 text-xs"
          />
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone (optional)"
            className="yn-field px-3 py-2 text-xs"
          />
          <select
            value={courseId}
            onChange={(e) => setCourseId(Number(e.target.value))}
            className="yn-field px-3 py-2 text-xs"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                #{c.courseNumber} {c.title}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-lg px-3 py-2 font-medium"
            style={{
              background: "var(--yn-btn-primary-bg)",
              color: "var(--yn-btn-primary-text)",
            }}
          >
            Save Student
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="yn-panel overflow-hidden lg:col-span-8">
          <div
            className="flex flex-wrap gap-1.5 border-b px-4 py-3"
            style={{ borderColor: "var(--yn-border)" }}
          >
            {FILTER_OPTIONS.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setFilter(ch)}
                className="rounded-lg px-2.5 py-1 text-xs font-medium capitalize"
                style={
                  filter === ch
                    ? {
                        background: "var(--yn-chip-active-bg)",
                        color: "var(--yn-chip-active-text)",
                      }
                    : { background: "var(--yn-chip-bg)", color: "var(--yn-text)" }
                }
              >
                {ch.replace("_", " ")}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr
                  className="border-b font-medium"
                  style={{
                    borderColor: "var(--yn-border)",
                    color: "var(--yn-text-2)",
                    background: "var(--yn-surface-2)",
                  }}
                >
                  <th className="px-4 py-2.5">Student</th>
                  <th className="px-4 py-2.5">Course &amp; Batch</th>
                  <th className="px-4 py-2.5">Payment</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Certificate</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--yn-border)" }}>
                {filtered.map((e) => (
                  <tr key={e.id}>
                    <td className="px-4 py-3">
                      <div className="font-medium">{e.studentName}</div>
                      <div style={{ color: "var(--yn-text-3)" }}>{e.studentEmail}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        #{String(e.courseNumber).padStart(2, "0")} {e.courseTitle}
                      </div>
                      <div style={{ color: "var(--yn-text-3)" }}>
                        {e.batchName ?? "Direct inquiry"}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={e.paymentStatus}
                        onChange={(ev) =>
                          updateEnrollment(e.id, { paymentStatus: ev.target.value })
                        }
                        className="yn-field px-2 py-1 text-xs"
                      >
                        {PAYMENT_STATUSES.map((ps) => (
                          <option key={ps} value={ps}>
                            {ps}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={e.enrollmentStatus}
                        onChange={(ev) =>
                          updateEnrollment(e.id, { enrollmentStatus: ev.target.value })
                        }
                        className="yn-field px-2 py-1 text-xs"
                      >
                        {ENROLLMENT_STATUSES.map((es) => (
                          <option key={es} value={es}>
                            {es.replace("_", " ")}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          updateEnrollment(e.id, {
                            issueCertificate: !e.certificateIssuedAt,
                          })
                        }
                        className="rounded-md px-2.5 py-1 font-medium"
                        style={
                          e.certificateIssuedAt
                            ? { background: "var(--yn-ok-bg)", color: "var(--yn-ok-text)" }
                            : { background: "var(--yn-chip-bg)", color: "var(--yn-text-2)" }
                        }
                      >
                        {e.certificateIssuedAt ? "Issued" : "Issue"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Faculty Directory */}
        <div className="yn-panel space-y-3 p-4 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Instructors</h2>
            <button
              type="button"
              onClick={() => setShowAddInst((v) => !v)}
              className="text-xs font-medium hover:underline"
              style={{ color: "var(--yn-text-2)" }}
            >
              {showAddInst ? "Cancel" : "+ Add"}
            </button>
          </div>

          {showAddInst && (
            <form onSubmit={createInstructor} className="space-y-2 border-b pb-3 text-xs" style={{ borderColor: "var(--yn-border)" }}>
              <input
                type="text"
                required
                value={instName}
                onChange={(e) => setInstName(e.target.value)}
                placeholder="Full name"
                className="yn-field w-full px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                required
                value={instRole}
                onChange={(e) => setInstRole(e.target.value)}
                placeholder="Specialty / Role"
                className="yn-field w-full px-2.5 py-1.5 text-xs"
              />
              <input
                type="email"
                value={instEmail}
                onChange={(e) => setInstEmail(e.target.value)}
                placeholder="Email (optional)"
                className="yn-field w-full px-2.5 py-1.5 text-xs"
              />
              <button
                type="submit"
                className="w-full rounded-lg py-1.5 font-medium"
                style={{
                  background: "var(--yn-btn-primary-bg)",
                  color: "var(--yn-btn-primary-text)",
                }}
              >
                Save instructor
              </button>
            </form>
          )}

          <div className="divide-y text-xs" style={{ borderColor: "var(--yn-border)" }}>
            {instructors.map((inst) => (
              <div key={inst.id} className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <div className="truncate font-medium">{inst.name}</div>
                  <div className="truncate" style={{ color: "var(--yn-text-3)" }}>
                    {inst.role}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span style={{ color: "var(--yn-text-2)" }}>
                    {inst.courseCount ?? 0} courses
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteInstructor(inst.id)}
                    style={{ color: "var(--yn-bad-text)" }}
                    title="Remove instructor"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
