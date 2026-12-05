"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock } from "lucide-react";

export function AdminLoginClient() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Invalid credentials.");
        setSubmitting(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setSubmitting(false);
    }
  }

  return (
    <div
      data-theme="light"
      className="yn-admin flex min-h-screen flex-col items-center justify-center px-4 py-12"
    >
      <div className="yn-panel w-full max-w-sm p-6 sm:p-7">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold"
              style={{
                background: "var(--yn-btn-primary-bg)",
                color: "var(--yn-btn-primary-text)",
              }}
            >
              Y
            </div>
            <div>
              <h1 className="text-sm font-semibold">YogaNature Admin</h1>
              <p className="text-xs" style={{ color: "var(--yn-text-3)" }}>
                Sign in to manage yoganature.net
              </p>
            </div>
          </div>
          <Lock className="h-4 w-4" style={{ color: "var(--yn-text-3)" }} />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label htmlFor="admin-email" className="mb-1 block font-medium">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@yoganature.net"
              className="yn-field w-full px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1 block font-medium">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="yn-field w-full px-3 py-2 text-xs"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg px-3 py-2 text-xs font-medium"
              style={{ background: "var(--yn-bad-bg)", color: "var(--yn-bad-text)" }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg py-2.5 text-xs font-medium transition-opacity hover:opacity-90 disabled:opacity-60"
            style={{
              background: "var(--yn-btn-primary-bg)",
              color: "var(--yn-btn-primary-text)",
            }}
          >
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div
          className="mt-5 border-t pt-4 text-center text-xs"
          style={{ borderColor: "var(--yn-border)", color: "var(--yn-text-3)" }}
        >
          <Link href="/" className="hover:underline">
            ← Back to public website
          </Link>
        </div>
      </div>
    </div>
  );
}
