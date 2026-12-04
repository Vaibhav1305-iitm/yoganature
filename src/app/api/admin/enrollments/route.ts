import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { enrollmentCreateSchema, enrollmentUpdateSchema } from "@/lib/admin-validation";
import { getAdminEnrollments } from "@/lib/courses";
import { getDb } from "@/lib/db";

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const enrollments = getAdminEnrollments();
  if (request.nextUrl.searchParams.get("format") === "csv") {
    const header = [
      "ID",
      "Student Name",
      "Student Email",
      "Phone",
      "Course",
      "Batch",
      "Enrollment Status",
      "Payment Status",
      "Payment Ref",
      "Certificate Issued",
      "Created At",
    ].join(",");

    const rows = enrollments.map((e) =>
      [
        String(e.id),
        escapeCsvCell(e.studentName),
        escapeCsvCell(e.studentEmail),
        escapeCsvCell(e.phone),
        escapeCsvCell(`#${e.courseNumber} ${e.courseTitle}`),
        escapeCsvCell(e.batchName ?? ""),
        escapeCsvCell(e.enrollmentStatus),
        escapeCsvCell(e.paymentStatus),
        escapeCsvCell(e.paymentReference),
        escapeCsvCell(e.certificateIssuedAt ?? ""),
        escapeCsvCell(e.createdAt),
      ].join(",")
    );

    return new NextResponse([header, ...rows].join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="yoganature-enrollments.csv"',
      },
    });
  }

  return NextResponse.json({ enrollments });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = enrollmentCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid enrollment data." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const db = getDb();
    db.prepare(
      `INSERT INTO course_enrollments (
        course_id, batch_id, student_name, student_email, phone,
        enrollment_status, payment_status, payment_reference, admin_notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      d.courseId,
      d.batchId,
      d.studentName,
      d.studentEmail,
      d.phone,
      d.enrollmentStatus,
      d.paymentStatus,
      d.paymentReference,
      d.adminNotes,
      new Date().toISOString()
    );

    revalidateTag("courses", { expire: 0 });
    return NextResponse.json({ enrollments: getAdminEnrollments() }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create enrollment." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = enrollmentUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid enrollment update." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const db = getDb();
    const existing = db
      .prepare("SELECT * FROM course_enrollments WHERE id = ?")
      .get(d.id);
    if (!existing) {
      return NextResponse.json({ error: "Enrollment not found." }, { status: 404 });
    }

    const certTimestamp =
      d.issueCertificate === true
        ? String(existing.certificate_issued_at ?? new Date().toISOString())
        : d.issueCertificate === false
          ? null
          : existing.certificate_issued_at ?? null;

    db.prepare(
      `UPDATE course_enrollments SET
        enrollment_status = ?,
        payment_status = ?,
        payment_reference = ?,
        admin_notes = ?,
        certificate_issued_at = ?
       WHERE id = ?`
    ).run(
      d.enrollmentStatus ?? String(existing.enrollment_status),
      d.paymentStatus ?? String(existing.payment_status),
      d.paymentReference ?? String(existing.payment_reference ?? ""),
      d.adminNotes ?? String(existing.admin_notes ?? ""),
      certTimestamp,
      d.id
    );

    revalidateTag("courses", { expire: 0 });
    return NextResponse.json({ enrollments: getAdminEnrollments() });
  } catch {
    return NextResponse.json({ error: "Unable to update enrollment." }, { status: 500 });
  }
}
