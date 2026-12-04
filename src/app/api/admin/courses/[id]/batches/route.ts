import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { batchCreateSchema, batchUpdateSchema } from "@/lib/admin-validation";
import { getAdminCourseById } from "@/lib/courses";
import { getDb } from "@/lib/db";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const courseId = Number(id);
  if (!Number.isInteger(courseId) || courseId <= 0) {
    return NextResponse.json({ error: "Invalid course ID." }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = batchCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid batch details." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const db = getDb();
    db.prepare(
      `INSERT INTO course_batches (course_id, batch_name, start_date, end_date, schedule_text, timezone, seat_limit, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      courseId,
      d.batchName,
      d.startDate,
      d.endDate,
      d.scheduleText,
      d.timezone,
      d.seatLimit,
      d.status
    );

    revalidateTag("courses", { expire: 0 });
    revalidatePath("/courses");
    revalidatePath("/courses/[slug]", "page");

    return NextResponse.json({ course: getAdminCourseById(courseId) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create batch." }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const courseId = Number(id);
  if (!Number.isInteger(courseId) || courseId <= 0) {
    return NextResponse.json({ error: "Invalid course ID." }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = batchUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid batch update." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const db = getDb();
    const existing = db
      .prepare("SELECT * FROM course_batches WHERE id = ? AND course_id = ?")
      .get(d.batchId, courseId);
    if (!existing) {
      return NextResponse.json({ error: "Batch not found." }, { status: 404 });
    }

    db.prepare(
      `UPDATE course_batches SET
        batch_name = ?, start_date = ?, end_date = ?, schedule_text = ?, timezone = ?, seat_limit = ?, status = ?
       WHERE id = ? AND course_id = ?`
    ).run(
      d.batchName ?? String(existing.batch_name),
      d.startDate ?? String(existing.start_date),
      d.endDate ?? String(existing.end_date),
      d.scheduleText ?? String(existing.schedule_text),
      d.timezone ?? String(existing.timezone),
      d.seatLimit ?? Number(existing.seat_limit),
      d.status ?? String(existing.status),
      d.batchId,
      courseId
    );

    revalidateTag("courses", { expire: 0 });
    revalidatePath("/courses");
    revalidatePath("/courses/[slug]", "page");

    return NextResponse.json({ course: getAdminCourseById(courseId) });
  } catch {
    return NextResponse.json({ error: "Unable to update batch." }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const courseId = Number(id);
  const batchId = Number(request.nextUrl.searchParams.get("batchId"));
  if (!Number.isInteger(courseId) || !Number.isInteger(batchId)) {
    return NextResponse.json({ error: "Invalid IDs." }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM course_batches WHERE id = ? AND course_id = ?").run(batchId, courseId);

  revalidateTag("courses", { expire: 0 });
  revalidatePath("/courses");
  revalidatePath("/courses/[slug]", "page");

  return NextResponse.json({ course: getAdminCourseById(courseId) });
}
