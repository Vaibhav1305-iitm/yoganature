import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { getDb } from "@/lib/db";

function listGuestbook() {
  const db = getDb();
  return db
    .prepare("SELECT id, name, email, comment, created_at FROM guestbook_entries ORDER BY created_at DESC, id DESC")
    .all()
    .map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      email: String(r.email),
      comment: String(r.comment),
      createdAt: String(r.created_at),
    }));
}

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  return NextResponse.json({ entries: listGuestbook() });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const id = Number(request.nextUrl.searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid entry ID." }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM guestbook_entries WHERE id = ?").run(id);
  revalidatePath("/guestbook");

  return NextResponse.json({ entries: listGuestbook() });
}
