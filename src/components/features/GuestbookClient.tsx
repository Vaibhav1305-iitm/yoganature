"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import { MessageSquarePlus, Send, ChevronLeft, ChevronRight, Flower2 } from "lucide-react";

export interface GuestbookEntry {
  id: number;
  name: string;
  email: string;
  comment: string;
  created_at: string;
}

interface GuestbookClientProps {
  entries: GuestbookEntry[];
  page: number;
  totalPages: number;
  total: number;
}

export function GuestbookClient({
  entries,
  page,
  totalPages,
  total,
}: GuestbookClientProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [comment, setComment] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, comment, website }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "err", text: data.error ?? "Could not save message." });
      } else {
        setStatus({ type: "ok", text: "Thank you! Your message has been added to the Guestbook." });
        setName("");
        setEmail("");
        setComment("");
        router.push("/guestbook?page=1");
        router.refresh();
      }
    } catch {
      setStatus({ type: "err", text: "Network error submitting guestbook." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Left: Guestbook Submission Form (replaces top form on yogaguest.jsp) */}
      <div className="lg:col-span-5">
        <div className="rounded-3xl border border-amber-300/20 bg-white/[0.04] p-6 backdrop-blur-md sm:p-8">
          <div className="mb-4 flex items-center gap-2.5 text-amber-300">
            <MessageSquarePlus className="h-5 w-5" />
            <h2 className="font-serif text-xl font-semibold text-amber-50">
              Sign the Guestbook
            </h2>
          </div>
          <p className="mb-6 text-xs leading-relaxed text-stone-400">
            Share your thoughts on Yoga, Ayurveda, Naturopathy, or your experience with YogaNature.net.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Honeypot */}
            <input
              type="text"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            <div>
              <label className="mb-1.5 block text-xs font-medium text-stone-300">
                Your Name
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Janice Cleary"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-stone-300">
                E-mail
              </label>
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
              <label className="mb-1.5 block text-xs font-medium text-stone-300">
                Your Comments
              </label>
              <textarea
                required
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write your reflections or feedback..."
                className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-amber-400"
              />
            </div>

            {status && (
              <div
                className={`rounded-xl px-3.5 py-2.5 text-xs ${
                  status.type === "ok"
                    ? "border border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
                    : "border border-rose-400/30 bg-rose-500/15 text-rose-200"
                }`}
              >
                {status.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-stone-950 transition-colors hover:bg-amber-400 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? "Posting..." : "Post Message"}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Right: Paginated Guestbook Entries (replaces bottom paginated list) */}
      <div className="space-y-4 lg:col-span-7">
        <div className="flex items-center justify-between px-1">
          <p className="font-mono text-xs text-stone-400">
            Showing page {page} of {totalPages} ({total} total entries)
          </p>
        </div>

        {entries.map((entry, idx) => (
          <motion.article
            key={entry.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: idx * 0.05 }}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/10 text-emerald-300">
                  <Flower2 className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-amber-50">{entry.name}</h3>
                  <a
                    href={`mailto:${entry.email}`}
                    className="text-xs text-amber-300/80 hover:underline"
                  >
                    {entry.email}
                  </a>
                </div>
              </div>
              <time className="font-mono text-xs text-stone-400">
                {entry.created_at.slice(0, 10)}
              </time>
            </div>

            <p className="mt-3.5 text-sm leading-relaxed text-stone-200">{entry.comment}</p>
          </motion.article>
        ))}

        {/* Pagination Controls (replaces button_next.gif / start=0,3,6...) */}
        <div className="flex items-center justify-between pt-2">
          {page > 1 ? (
            <Link
              href={`/guestbook?page=${page - 1}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-amber-100 hover:bg-white/10"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/5 px-4 py-2 text-xs text-stone-600">
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </span>
          )}

          {page < totalPages ? (
            <Link
              href={`/guestbook?page=${page + 1}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-500/15 px-4 py-2 text-xs font-medium text-amber-200 hover:bg-amber-500/25"
            >
              <span>Next Messages</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/5 px-4 py-2 text-xs text-stone-600">
              <span>Next Messages</span>
              <ChevronRight className="h-4 w-4" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
