import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { getDb } from "@/lib/db";

const publicEnrollSchema = z.object({
  courseId: z.number().int().positive(),
  batchId: z.number().int().positive().nullable().optional(),
  studentName: z.string().trim().min(2, "Please enter your full name.").max(100),
  studentEmail: z.string().trim().email("Please enter a valid email address.").max(140),
  phone: z.string().trim().max(40).optional(),
  notes: z.string().trim().max(800).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = publicEnrollSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid enrollment input." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const db = getDb();

    const course = db
      .prepare("SELECT id, title, fee_amount, status FROM courses WHERE id = ?")
      .get(d.courseId) as { id: number; title: string; fee_amount: number; status: string } | undefined;

    if (!course || course.status !== "published") {
      return NextResponse.json(
        { error: "This course is currently not open for enrollment." },
        { status: 404 }
      );
    }

    let validBatchId: number | null = null;
    if (d.batchId) {
      const batch = db
        .prepare("SELECT id FROM course_batches WHERE id = ? AND course_id = ?")
        .get(d.batchId, d.courseId) as { id: number } | undefined;
      if (batch) validBatchId = batch.id;
    }

    const initialStatus = Number(course.fee_amount) > 0 ? "pending_payment" : "inquiry";
    const res = db
      .prepare(
        `INSERT INTO course_enrollments (
          course_id, batch_id, student_name, student_email, phone,
          enrollment_status, payment_status, payment_reference, admin_notes, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, 'unpaid', '', ?, ?)`
      )
      .run(
        d.courseId,
        validBatchId,
        d.studentName,
        d.studentEmail,
        d.phone ?? "",
        initialStatus,
        d.notes ?? "",
        new Date().toISOString()
      );

    revalidateTag("courses", { expire: 0 });
    revalidatePath("/courses");

    return NextResponse.json(
      {
        ok: true,
        enrollmentId: Number(res.lastInsertRowid),
        message: `Thank you! Your registration for "${course.title}" has been received.`,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to submit enrollment right now." },
      { status: 500 }
    );
  }
}
