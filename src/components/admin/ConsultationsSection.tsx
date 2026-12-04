"use client";

import { useState } from "react";
import type { AdminConsultationRecord } from "@/lib/admin-snapshot";
import { CONSULTATION_STATUSES } from "@/lib/admin-validation";

interface ConsultationsSectionProps {
  consultations: AdminConsultationRecord[];
  searchQuery: string;
  onConsultationsChange: (list: AdminConsultationRecord[]) => void;
  onToast: (msg: string) => void;
}

export function ConsultationsSection({
  consultations,
  searchQuery,
  onConsultationsChange,
  onToast,
}: ConsultationsSectionProps) {
  const [filter, setFilter] = useState<string>("all");
  const [notesDraft, setNotesDraft] = useState<Record<number, string>>({});

  const q = searchQuery.trim().toLowerCase();
  const filtered = consultations.filter((c) => {
    const matchF = filter === "all" || c.status === filter;
    const matchQ =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.topic.toLowerCase().includes(q) ||
      c.question.toLowerCase().includes(q);
    return matchF && matchQ;
  });

  async function updateConsult(id: number, status: string, adminNotes?: string) {
    try {
      const res = await fetch("/api/admin/consultations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status, adminNotes }),
      });
      const data = (await res.json()) as {
        consultations?: AdminConsultationRecord[];
        error?: string;
      };
      if (!res.ok || !data.consultations) {
        onToast(data.error ?? "Unable to update consultation.");
        return;
      }
      onConsultationsChange(data.consultations);
      onToast("Updated consultation");
    } catch {
      onToast("Network error.");
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Healing Help Queue</h1>
          <p className="text-xs" style={{ color: "var(--yn-text-2)" }}>
            Submissions from the 2-step disclaimer-verified /healing-help flow.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["all", ...CONSULTATION_STATUSES].map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => setFilter(ch)}
              className="rounded-lg px-3 py-1 text-xs font-medium capitalize"
              style={
                filter === ch
                  ? {
                      background: "var(--yn-chip-active-bg)",
                      color: "var(--yn-chip-active-text)",
                    }
                  : { background: "var(--yn-chip-bg)", color: "var(--yn-text)" }
              }
            >
              {ch}
            </button>
          ))}
        </div>
      </div>

      <div className="yn-panel divide-y" style={{ borderColor: "var(--yn-border)" }}>
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs" style={{ color: "var(--yn-text-2)" }}>
            No consultations in this view.
          </div>
        ) : (
          filtered.map((c) => {
            const noteVal = notesDraft[c.id] ?? c.adminNotes;
            return (
              <div key={c.id} className="space-y-2.5 p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{c.name}</span>
                    <span style={{ color: "var(--yn-text-3)" }}>{c.email}</span>
                    <span
                      className="rounded px-2 py-0.5 font-medium"
                      style={{ background: "var(--yn-chip-bg)" }}
                    >
                      {c.topic}
                    </span>
                    <span style={{ color: "var(--yn-text-3)" }}>
                      Terms agreed {new Date(c.termsAgreedAt).toLocaleDateString()}
                    </span>
                  </div>

                  <select
                    value={c.status}
                    onChange={(e) => void updateConsult(c.id, e.target.value, noteVal)}
                    className="yn-field px-2.5 py-1 text-xs capitalize"
                  >
                    {CONSULTATION_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <p className="leading-relaxed" style={{ color: "var(--yn-text-2)" }}>
                  {c.question}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  <input
                    type="text"
                    value={noteVal}
                    onChange={(e) =>
                      setNotesDraft({ ...notesDraft, [c.id]: e.target.value })
                    }
                    placeholder="Internal expert reply note..."
                    className="yn-field min-w-[200px] flex-1 px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => void updateConsult(c.id, c.status, noteVal)}
                    className="rounded-lg border px-3 py-1.5 font-medium"
                    style={{ borderColor: "var(--yn-border-strong)" }}
                  >
                    Save note
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
