import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { courseCreateSchema } from "@/lib/admin-validation";
import { getAdminCourseById, getAdminCourses, slugifyCourseTitle } from "@/lib/courses";
import { getDb } from "@/lib/db";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const courses = getAdminCourses();
  return NextResponse.json({ courses });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = courseCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid course input." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const db = getDb();
    const now = new Date().toISOString();

    const maxRow = db
      .prepare("SELECT COALESCE(MAX(course_number), 0) AS max_num, COALESCE(MAX(sort_order), 0) AS max_sort FROM courses")
      .get() as { max_num: number; max_sort: number };

    const nextNum = Number(maxRow.max_num) + 1;
    const nextSort = Number(maxRow.max_sort) + 1;

    let baseSlug = slugifyCourseTitle(d.title) || `course-${nextNum}`;
    const existingSlug = db.prepare("SELECT id FROM courses WHERE slug = ?").get(baseSlug);
    if (existingSlug) {
      baseSlug = `${baseSlug}-${nextNum}`;
    }

    const res = db
      .prepare(
        `INSERT INTO courses (
          course_number, slug, title, category, level, delivery_mode, duration_weeks, total_hours,
          fee_amount, currency, certificate_included, max_seats, image_url, thumb_tone,
          summary, description, prerequisites, learning_outcomes_json, instructor_id,
          status, is_featured, sort_order, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'USD', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        nextNum,
        baseSlug,
        d.title,
        d.category,
        d.level,
        d.deliveryMode,
        d.durationWeeks,
        d.totalHours,
        d.feeAmount,
        d.certificateIncluded ? 1 : 0,
        d.maxSeats,
        d.imageUrl,
        d.thumbTone,
        d.summary,
        d.description || d.summary,
        d.prerequisites,
        JSON.stringify(d.learningOutcomes),
        d.instructorId,
        d.status,
        d.isFeatured ? 1 : 0,
        nextSort,
        now
      );

    const courseId = Number(res.lastInsertRowid);

    // Seed starter module & upcoming cohort so syllabus/batches tabs are immediately ready
    const modRes = db
      .prepare("INSERT INTO course_modules (course_id, title, description, sort_order) VALUES (?, ?, '', 1)")
      .run(courseId, `Module 1: Introduction to ${d.title}`);
    db.prepare(
      `INSERT INTO course_lessons (module_id, title, lesson_type, duration_minutes, content_text, media_url, is_free_preview, sort_order)
       VALUES (?, 'Welcome & Overview', 'Video', 15, ?, '', 1, 1)`
    ).run(Number(modRes.lastInsertRowid), d.summary);

    db.prepare(
      `INSERT INTO course_batches (course_id, batch_name, start_date, end_date, schedule_text, timezone, seat_limit, status)
       VALUES (?, 'Upcoming Cohort', '', '', 'Flexible schedule', 'IST', ?, ?)`
    ).run(courseId, d.maxSeats, d.status === "published" ? "open" : "draft");

    revalidateTag("courses", { expire: 0 });
    revalidatePath("/courses");
    revalidatePath("/courses/[slug]", "page");

    const course = getAdminCourseById(courseId);
    return NextResponse.json({ course }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create course." }, { status: 500 });
  }
}
