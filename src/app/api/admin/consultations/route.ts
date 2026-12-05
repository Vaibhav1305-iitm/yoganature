import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { consultationUpdateSchema } from "@/lib/admin-validation";
import { getDb } from "@/lib/db";

function listConsultations() {
  const db = getDb();
  return db
    .prepare("SELECT * FROM consultations ORDER BY created_at DESC, id DESC")
    .all()
    .map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      email: String(r.email),
      topic: String(r.topic),
      question: String(r.question),
      termsAgreedAt: String(r.terms_agreed_at),
      status: String(r.status),
      adminNotes: String(r.admin_notes ?? ""),
      repliedAt: r.replied_at ? String(r.replied_at) : null,
      createdAt: String(r.created_at),
    }));
}

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  return NextResponse.json({ consultations: listConsultations() });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = consultationUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid consultation update." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const db = getDb();
    const existing = db
      .prepare("SELECT * FROM consultations WHERE id = ?")
      .get(d.id);
    if (!existing) {
      return NextResponse.json({ error: "Consultation not found." }, { status: 404 });
    }

    const repliedAt =
      d.status === "replied"
        ? String(existing.replied_at ?? new Date().toISOString())
        : existing.replied_at ?? null;

    db.prepare(
      "UPDATE consultations SET status = ?, admin_notes = ?, replied_at = ? WHERE id = ?"
    ).run(
      d.status,
      d.adminNotes !== undefined ? d.adminNotes : String(existing.admin_notes ?? ""),
      repliedAt,
      d.id
    );

    return NextResponse.json({ consultations: listConsultations() });
  } catch {
    return NextResponse.json({ error: "Unable to update consultation." }, { status: 500 });
  }
}
