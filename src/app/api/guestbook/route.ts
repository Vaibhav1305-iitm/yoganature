import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { guestbookSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const limit = Math.min(20, Math.max(1, Number(searchParams.get("limit") ?? "5") || 5));
  const offset = (page - 1) * limit;

  const db = getDb();
  const totalRow = db
    .prepare("SELECT COUNT(*) as count FROM guestbook_entries")
    .get() as { count: number };
  const total = totalRow.count;

  const entries = db
    .prepare(
      "SELECT id, name, email, comment, created_at FROM guestbook_entries ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?"
    )
    .all(limit, offset);

  return NextResponse.json({
    entries,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = guestbookSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input." },
        { status: 400 }
      );
    }

    const { name, email, comment } = parsed.data;
    const db = getDb();
    const now = new Date().toISOString();

    const result = db
      .prepare(
        "INSERT INTO guestbook_entries (name, email, comment, created_at) VALUES (?, ?, ?, ?)"
      )
      .run(name, email, comment, now);

    revalidatePath("/guestbook");

    return NextResponse.json(
      {
        entry: {
          id: Number(result.lastInsertRowid),
          name,
          email,
          comment,
          created_at: now,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Unable to save guestbook entry." }, { status: 500 });
  }
}
