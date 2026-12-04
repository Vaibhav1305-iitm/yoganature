"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import type { CourseBatchRecord } from "@/lib/courses";

export function CourseEnrollClient({
  courseId,
  courseTitle,
  feeAmount,
  batches,
}: {
  courseId: number;
  courseTitle: string;
  feeAmount: number;
  batches: CourseBatchRecord[];
}) {
  const openBatches = batches.filter((b) => b.status === "open" || b.status === "upcoming");
  const [batchId, setBatchId] = useState<number | null>(openBatches[0]?.id ?? null);
  const [studentName, setStudentName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);

    try {
      const res = await fetch("/api/courses/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          batchId,
          studentName,
          studentEmail,
          phone,
          notes,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setResult({ type: "err", text: data.error ?? "Enrollment failed." });
      } else {
        setResult({
          type: "ok",
          text: data.message ?? `Enrollment submitted for ${courseTitle}.`,
        });
        setStudentName("");
        setStudentEmail("");
        setPhone("");
        setNotes("");
      }
    } catch {
      setResult({ type: "err", text: "Network error submitting enrollment." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1.5 block text-xs font-medium text-stone-300">
          Full Name
        </label>
        <input
          required
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
          placeholder="Your full name"
          className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-amber-400"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-stone-300">
          Email Address
        </label>
        <input
          required
          type="email"
          value={studentEmail}
          onChange={(e) => setStudentEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-amber-400"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-stone-300">
          Phone / WhatsApp (Optional)
        </label>
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+91 / +1 ..."
          className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-amber-400"
        />
      </div>

      {openBatches.length > 0 && (
        <div>
          <label className="mb-1.5 block text-xs font-medium text-stone-300">
            Preferred Cohort / Batch
          </label>
          <select
            value={batchId ?? ""}
            onChange={(e) => setBatchId(e.target.value ? Number(e.target.value) : null)}
            className="w-full rounded-xl border border-white/15 bg-[#0e0c16] px-4 py-2.5 text-sm text-white outline-none focus:border-amber-400"
          >
            {openBatches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.batchName} ({b.scheduleText || b.startDate || b.status})
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="mb-1.5 block text-xs font-medium text-stone-300">
          Questions or Background (Optional)
        </label>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any prior yoga/ayurveda background or timing question..."
          className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-amber-400"
        />
      </div>

      {result && (
        <div
          className={`flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs ${
            result.type === "ok"
              ? "border border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
              : "border border-rose-400/30 bg-rose-500/15 text-rose-200"
          }`}
        >
          {result.type === "ok" && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
          <span>{result.text}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-stone-950 transition-colors hover:bg-amber-400 disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        <span>
          {submitting
            ? "Submitting..."
            : feeAmount === 0
              ? "Register for Free"
              : `Enroll / Inquire ($${feeAmount})`}
        </span>
      </button>
    </form>
  );
}
