"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Mail, Printer, Share2, X, CheckCircle2 } from "lucide-react";

interface ArticleActionsProps {
  articleSno: number;
  articleTitle: string;
}

export function ArticleActions({ articleSno, articleTitle }: ArticleActionsProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${articleTitle} — YogaNature.net`,
          url: window.location.href,
        });
        return;
      } catch {
        // Fallback to copying link
      }
    }
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          articleSno,
          senderName,
          senderEmail,
          recipientEmail,
          note,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error ?? "Failed to share article." });
      } else {
        setFeedback({ type: "ok", text: data.message ?? "Article shared!" });
        setSenderName("");
        setSenderEmail("");
        setRecipientEmail("");
        setNote("");
      }
    } catch {
      setFeedback({ type: "err", text: "Network error while sharing." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="space-y-2.5 print:hidden">
        <button
          type="button"
          onClick={() => {
            setFeedback(null);
            setModalOpen(true);
          }}
          className="flex w-full items-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-left text-xs font-medium text-amber-100 transition-colors hover:border-amber-400/50 hover:bg-amber-500/15"
        >
          <Mail className="h-4 w-4 text-amber-300" />
          <span>Email this page</span>
        </button>

        <button
          type="button"
          onClick={handlePrint}
          className="flex w-full items-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-left text-xs font-medium text-amber-100 transition-colors hover:border-emerald-400/50 hover:bg-emerald-500/15"
        >
          <Printer className="h-4 w-4 text-emerald-300" />
          <span>Print this page</span>
        </button>

        <button
          type="button"
          onClick={handleNativeShare}
          className="flex w-full items-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-left text-xs font-medium text-stone-200 transition-colors hover:border-sky-400/50 hover:bg-sky-500/15"
        >
          <Share2 className="h-4 w-4 text-sky-300" />
          <span>{copied ? "Link copied!" : "Copy share link"}</span>
        </button>
      </div>

      {/* Replaces yogasend.jsp?sno=... popup window */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md print:hidden"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md rounded-2xl border border-amber-300/25 bg-[#12101a] p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[10px] tracking-widest text-amber-400 uppercase">
                    yogasend • sno={articleSno}
                  </p>
                  <h3 className="mt-1 text-lg font-semibold text-amber-50">Email This Page</h3>
                  <p className="mt-0.5 text-xs text-stone-400">{articleTitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close share dialog"
                  className="rounded-lg p-1.5 text-stone-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleEmailSubmit} className="mt-5 space-y-3.5">
                <div>
                  <label className="mb-1 block text-xs text-stone-300">Your Name</label>
                  <input
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="e.g. Aarav"
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-stone-300">Your Email</label>
                  <input
                    required
                    type="email"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-stone-300">Friend&apos;s Email</label>
                  <input
                    required
                    type="email"
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    placeholder="friend@example.com"
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-stone-300">Short Note (optional)</label>
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Thought you might enjoy this article..."
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>

                {feedback && (
                  <div
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs ${
                      feedback.type === "ok"
                        ? "border border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
                        : "border border-rose-400/30 bg-rose-500/15 text-rose-200"
                    }`}
                  >
                    {feedback.type === "ok" && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                    <span>{feedback.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-stone-950 transition-colors hover:bg-amber-400 disabled:opacity-60"
                >
                  {submitting ? "Sending..." : "Send Page"}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
