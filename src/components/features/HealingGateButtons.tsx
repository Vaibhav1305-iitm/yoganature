"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";

export function HealingGateButtons() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleAgree = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/healing-help/agree", { method: "POST" });
      if (res.ok) {
        router.push("/healing-help/consult");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
      <button
        type="button"
        onClick={handleAgree}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-7 py-3 text-sm font-semibold text-stone-950 transition-all hover:bg-emerald-400 disabled:opacity-60"
      >
        <CheckCircle2 className="h-4 w-4" />
        <span>{loading ? "Proceeding..." : "I Agree — Continue to Consultation"}</span>
      </button>

      <button
        type="button"
        onClick={() => router.push("/")}
        className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-7 py-3 text-sm font-medium text-stone-200 transition-colors hover:bg-white/10"
      >
        <XCircle className="h-4 w-4 text-rose-300" />
        <span>Disagree</span>
      </button>
    </div>
  );
}
