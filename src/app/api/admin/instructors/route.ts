import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { instructorSchema } from "@/lib/admin-validation";
import { getAdminInstructors } from "@/lib/courses";
import { getDb } from "@/lib/db";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  return NextResponse.json({ instructors: getAdminInstructors() });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = instructorSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid instructor data." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const db = getDb();
    db.prepare(
      `INSERT INTO instructors (name, role, bio, email, avatar_url, is_active, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      d.name,
      d.role,
      d.bio,
      d.email,
      d.avatarUrl,
      d.isActive ? 1 : 0,
      new Date().toISOString()
    );

    revalidateTag("courses", { expire: 0 });
    return NextResponse.json({ instructors: getAdminInstructors() }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create instructor." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = instructorSchema.safeParse(body);
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json(
        { error: "Valid instructor ID and fields required." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const db = getDb();
    db.prepare(
      `UPDATE instructors SET name = ?, role = ?, bio = ?, email = ?, avatar_url = ?, is_active = ? WHERE id = ?`
    ).run(d.name, d.role, d.bio, d.email, d.avatarUrl, d.isActive ? 1 : 0, d.id);

    revalidateTag("courses", { expire: 0 });
    return NextResponse.json({ instructors: getAdminInstructors() });
  } catch {
    return NextResponse.json({ error: "Unable to update instructor." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const id = Number(request.nextUrl.searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid instructor ID." }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM instructors WHERE id = ?").run(id);
  revalidateTag("courses", { expire: 0 });
  return NextResponse.json({ instructors: getAdminInstructors() });
}
