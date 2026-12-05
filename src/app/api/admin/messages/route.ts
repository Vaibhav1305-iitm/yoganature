import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { contactUpdateSchema } from "@/lib/admin-validation";
import { getDb } from "@/lib/db";

function listMessagesAndShares() {
  const db = getDb();
  const contacts = db
    .prepare("SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC")
    .all()
    .map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      email: String(r.email),
      message: String(r.message),
      status: String(r.status ?? "unread"),
      createdAt: String(r.created_at),
    }));

  const shares = db
    .prepare("SELECT * FROM share_logs ORDER BY created_at DESC, id DESC LIMIT 50")
    .all()
    .map((r) => ({
      id: Number(r.id),
      articleSno: Number(r.article_sno),
      senderName: String(r.sender_name),
      senderEmail: String(r.sender_email),
      recipientEmail: String(r.recipient_email),
      note: String(r.note ?? ""),
      createdAt: String(r.created_at),
    }));

  return { contacts, shares };
}

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  return NextResponse.json(listMessagesAndShares());
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = contactUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid message status." }, { status: 400 });
    }

    const db = getDb();
    db.prepare("UPDATE contact_messages SET status = ? WHERE id = ?").run(
      parsed.data.status,
      parsed.data.id
    );
    return NextResponse.json(listMessagesAndShares());
  } catch {
    return NextResponse.json({ error: "Unable to update message." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const id = Number(request.nextUrl.searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid message ID." }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM contact_messages WHERE id = ?").run(id);
  return NextResponse.json(listMessagesAndShares());
}
