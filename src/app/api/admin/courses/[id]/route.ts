import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { courseUpdateSchema } from "@/lib/admin-validation";
import { getAdminCourseById } from "@/lib/courses";
import { getDb } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const courseId = Number(id);
  if (!Number.isInteger(courseId) || courseId <= 0) {
    return NextResponse.json({ error: "Invalid course ID." }, { status: 400 });
  }

  const course = getAdminCourseById(courseId);
  if (!course) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }
  return NextResponse.json({ course });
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

  const existing = getAdminCourseById(courseId);
  if (!existing) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = courseUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid course update." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const db = getDb();
    const now = new Date().toISOString();

    if (d.slug && d.slug !== existing.slug) {
      const clash = db
        .prepare("SELECT id FROM courses WHERE slug = ? AND id != ?")
        .get(d.slug, courseId);
      if (clash) {
        return NextResponse.json({ error: "That course slug is already in use." }, { status: 409 });
      }
    }

    if (d.courseNumber && d.courseNumber !== existing.courseNumber) {
      const clashNum = db
        .prepare("SELECT id FROM courses WHERE course_number = ? AND id != ?")
        .get(d.courseNumber, courseId);
      if (clashNum) {
        return NextResponse.json({ error: "That course number is already assigned." }, { status: 409 });
      }
    }

    db.prepare(
      `UPDATE courses SET
        course_number = ?,
        slug = ?,
        title = ?,
        category = ?,
        level = ?,
        delivery_mode = ?,
        duration_weeks = ?,
        total_hours = ?,
        fee_amount = ?,
        certificate_included = ?,
        max_seats = ?,
        image_url = ?,
        thumb_tone = ?,
        summary = ?,
        description = ?,
        prerequisites = ?,
        learning_outcomes_json = ?,
        instructor_id = ?,
        status = ?,
        is_featured = ?,
        sort_order = ?,
        updated_at = ?
      WHERE id = ?`
    ).run(
      d.courseNumber ?? existing.courseNumber,
      d.slug ?? existing.slug,
      d.title ?? existing.title,
      d.category ?? existing.category,
      d.level ?? existing.level,
      d.deliveryMode ?? existing.deliveryMode,
      d.durationWeeks ?? existing.durationWeeks,
      d.totalHours ?? existing.totalHours,
      d.feeAmount ?? existing.feeAmount,
      (d.certificateIncluded ?? existing.certificateIncluded) ? 1 : 0,
      d.maxSeats ?? existing.maxSeats,
      d.imageUrl !== undefined ? d.imageUrl : existing.imageUrl,
      d.thumbTone ?? existing.thumbTone,
      d.summary ?? existing.summary,
      d.description ?? existing.description,
      d.prerequisites ?? existing.prerequisites,
      JSON.stringify(d.learningOutcomes ?? existing.learningOutcomes),
      d.instructorId !== undefined ? d.instructorId : existing.instructorId,
      d.status ?? existing.status,
      (d.isFeatured ?? existing.isFeatured) ? 1 : 0,
      d.sortOrder ?? existing.sortOrder,
      now,
      courseId
    );

    revalidateTag("courses", { expire: 0 });
    revalidatePath("/courses");
    revalidatePath("/courses/[slug]", "page");

    const updated = getAdminCourseById(courseId);
    return NextResponse.json({ course: updated });
  } catch {
    return NextResponse.json({ error: "Unable to update course." }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const courseId = Number(id);
  if (!Number.isInteger(courseId) || courseId <= 0) {
    return NextResponse.json({ error: "Invalid course ID." }, { status: 400 });
  }

  const db = getDb();
  const res = db.prepare("DELETE FROM courses WHERE id = ?").run(courseId);
  if (res.changes === 0) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  revalidateTag("courses", { expire: 0 });
  revalidatePath("/courses");
  revalidatePath("/courses/[slug]", "page");
  return NextResponse.json({ ok: true });
}
