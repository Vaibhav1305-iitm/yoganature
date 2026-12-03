"use client";

import { useState } from "react";
import { Send, CheckCircle2 } from "lucide-react";

export function ContactFormClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "err", text: data.error ?? "Failed to send message." });
      } else {
        setStatus({ type: "ok", text: data.message ?? "Message received!" });
        setName("");
        setEmail("");
        setMessage("");
      }
    } catch {
      setStatus({ type: "err", text: "Network error sending message." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1.5 block text-xs font-medium text-stone-300">Your Name</label>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full name"
          className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-amber-400"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-medium text-stone-300">Your E-mail</label>
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-amber-400"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-medium text-stone-300">Message</label>
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Course inquiry, product question, or feedback..."
          className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-amber-400"
        />
      </div>

      {status && (
        <div
          className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs ${
            status.type === "ok"
              ? "border border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
              : "border border-rose-400/30 bg-rose-500/15 text-rose-200"
          }`}
        >
          {status.type === "ok" && <CheckCircle2 className="h-4 w-4 shrink-0" />}
          <span>{status.text}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-stone-950 transition-colors hover:bg-amber-400 disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        <span>{submitting ? "Sending..." : "Send Message"}</span>
      </button>
    </form>
  );
}
