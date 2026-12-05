import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { curriculumActionSchema } from "@/lib/admin-validation";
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

  const course = getAdminCourseById(courseId);
  if (!course) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = curriculumActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid curriculum action." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const db = getDb();

    if (d.action === "create_module") {
      const maxSort = db
        .prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM course_modules WHERE course_id = ?")
        .get(courseId) as { m: number };
      db.prepare(
        "INSERT INTO course_modules (course_id, title, description, sort_order) VALUES (?, ?, ?, ?)"
      ).run(courseId, d.title, d.description, Number(maxSort.m) + 1);
    } else if (d.action === "update_module") {
      db.prepare(
        "UPDATE course_modules SET title = ?, description = ? WHERE id = ? AND course_id = ?"
      ).run(d.title, d.description, d.moduleId, courseId);
    } else if (d.action === "delete_module") {
      db.prepare("DELETE FROM course_modules WHERE id = ? AND course_id = ?").run(d.moduleId, courseId);
    } else if (d.action === "create_lesson") {
      const modRow = db
        .prepare("SELECT id FROM course_modules WHERE id = ? AND course_id = ?")
        .get(d.moduleId, courseId);
      if (!modRow) {
        return NextResponse.json({ error: "Module does not belong to this course." }, { status: 400 });
      }
      const maxSort = db
        .prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM course_lessons WHERE module_id = ?")
        .get(d.moduleId) as { m: number };
      db.prepare(
        `INSERT INTO course_lessons (module_id, title, lesson_type, duration_minutes, content_text, media_url, is_free_preview, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        d.moduleId,
        d.title,
        d.lessonType,
        d.durationMinutes,
        d.contentText,
        d.mediaUrl,
        d.isFreePreview ? 1 : 0,
        Number(maxSort.m) + 1
      );
    } else if (d.action === "update_lesson") {
      db.prepare(
        `UPDATE course_lessons SET
          title = ?, lesson_type = ?, duration_minutes = ?, content_text = ?, media_url = ?, is_free_preview = ?
         WHERE id = ? AND module_id IN (SELECT id FROM course_modules WHERE course_id = ?)`
      ).run(
        d.title,
        d.lessonType,
        d.durationMinutes,
        d.contentText,
        d.mediaUrl,
        d.isFreePreview ? 1 : 0,
        d.lessonId,
        courseId
      );
    } else if (d.action === "delete_lesson") {
      db.prepare(
        "DELETE FROM course_lessons WHERE id = ? AND module_id IN (SELECT id FROM course_modules WHERE course_id = ?)"
      ).run(d.lessonId, courseId);
    }

    db.prepare("UPDATE courses SET updated_at = ? WHERE id = ?").run(
      new Date().toISOString(),
      courseId
    );

    revalidateTag("courses", { expire: 0 });
    revalidatePath("/courses");
    revalidatePath("/courses/[slug]", "page");

    return NextResponse.json({ course: getAdminCourseById(courseId) });
  } catch {
    return NextResponse.json({ error: "Unable to update curriculum." }, { status: 500 });
  }
}
