"use client";

import Link from "next/link";
import { useState } from "react";
import { Send, CheckCircle2 } from "lucide-react";

const TOPICS = [
  "Yoga",
  "Ayurveda",
  "Naturopathy",
  "Homeopathy",
  "Diet & Lifestyle",
  "Other Therapies",
] as const;

export function ConsultFormClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>("Yoga");
  const [question, setQuestion] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ type: "ok" | "err"; text: string; id?: number } | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);

    try {
      const res = await fetch("/api/healing-help/consult", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic, question }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResult({ type: "err", text: data.error ?? "Unable to submit." });
      } else {
        setResult({
          type: "ok",
          text: data.message ?? "Consultation submitted.",
          id: data.consultationId,
        });
        setName("");
        setEmail("");
        setQuestion("");
      }
    } catch {
      setResult({ type: "err", text: "Network error submitting consultation." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-stone-300">Full Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-stone-300">Email</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-stone-300">
          Primary Therapy / Focus
        </label>
        <select
          value={topic}
          onChange={(e) => setTopic(e.target.value as (typeof TOPICS)[number])}
          className="w-full rounded-xl border border-white/15 bg-[#0e0c16] px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
        >
          {TOPICS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-stone-300">
          Your Holistic Wellness Question
        </label>
        <textarea
          required
          rows={5}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Describe your daily routine, lifestyle goals, or wellness question..."
          className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
        />
      </div>

      {result && (
        <div
          className={`flex items-start gap-2.5 rounded-xl px-4 py-3 text-xs ${
            result.type === "ok"
              ? "border border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
              : "border border-rose-400/30 bg-rose-500/15 text-rose-200"
          }`}
        >
          {result.type === "ok" && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
          <div>
            <p>{result.text}</p>
            {result.id && (
              <p className="mt-1 font-mono text-[11px] text-emerald-300">
                Reference ID: #{result.id}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <Link href="/healing-help" className="text-xs text-stone-400 hover:text-amber-200">
          ← Review Terms
        </Link>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-stone-950 transition-colors hover:bg-emerald-400 disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          <span>{submitting ? "Submitting..." : "Submit to Panel of Experts"}</span>
        </button>
      </div>
    </form>
  );
}
