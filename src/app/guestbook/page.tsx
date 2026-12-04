import { Suspense } from "react";
import { connection } from "next/server";
import { getDb } from "@/lib/db";
import { GuestbookClient, type GuestbookEntry } from "@/components/features/GuestbookClient";

const PAGE_SIZE = 4;

async function GuestbookFeed({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await connection();
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam ?? "1") || 1);

  const db = getDb();
  const totalRow = db
    .prepare("SELECT COUNT(*) as count FROM guestbook_entries")
    .get() as { count: number };
  const total = totalRow.count;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * PAGE_SIZE;

  const rows = db
    .prepare(
      "SELECT id, name, email, comment, created_at FROM guestbook_entries ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?"
    )
    .all(PAGE_SIZE, offset)
    .map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      email: String(r.email),
      comment: String(r.comment),
      created_at: String(r.created_at),
    })) satisfies GuestbookEntry[];

  return (
    <GuestbookClient
      entries={rows}
      page={safePage}
      totalPages={totalPages}
      total={total}
    />
  );
}

export default function GuestbookPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-8">
      <div className="mb-10">
        <p className="font-mono text-xs tracking-widest text-amber-300 uppercase">
          Community Board • yogaguest
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-amber-50 sm:text-5xl">
          Public Guestbook
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-stone-300">
          Visitor notes, reflections, and messages preserved from the original YogaNature community—alongside new posts stored in SQLite.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-sm text-stone-400">
            Loading guestbook messages...
          </div>
        }
      >
        <GuestbookFeed searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
