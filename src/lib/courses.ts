import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "./db";

export interface InstructorRecord {
  id: number;
  name: string;
  role: string;
  bio: string;
  email: string;
  avatarUrl: string;
  isActive: boolean;
  courseCount?: number;
}

export interface CourseLessonRecord {
  id: number;
  moduleId: number;
  title: string;
  lessonType: "Video" | "Reading" | "Practice" | "Resource";
  durationMinutes: number;
  contentText: string;
  mediaUrl: string;
  isFreePreview: boolean;
  sortOrder: number;
}

export interface CourseModuleRecord {
  id: number;
  courseId: number;
  title: string;
  description: string;
  sortOrder: number;
  lessons: CourseLessonRecord[];
}

export interface CourseBatchRecord {
  id: number;
  courseId: number;
  batchName: string;
  startDate: string;
  endDate: string;
  scheduleText: string;
  timezone: string;
  seatLimit: number;
  status: "upcoming" | "open" | "full" | "ongoing" | "completed" | "draft";
  enrolledCount: number;
}

export interface CourseRecord {
  id: number;
  courseNumber: number;
  slug: string;
  title: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced" | "All Levels";
  deliveryMode: "Online" | "In-Person" | "Hybrid" | "Self-Paced";
  durationWeeks: number;
  totalHours: number;
  feeAmount: number;
  currency: string;
  certificateIncluded: boolean;
  maxSeats: number;
  imageUrl: string;
  thumbTone: string;
  summary: string;
  description: string;
  prerequisites: string;
  learningOutcomes: string[];
  instructorId: number | null;
  instructorName: string;
  status: "draft" | "published" | "archived";
  isFeatured: boolean;
  sortOrder: number;
  updatedAt: string;
  moduleCount: number;
  lessonCount: number;
  enrolledCount: number;
}

export interface CourseFullRecord extends CourseRecord {
  modules: CourseModuleRecord[];
  batches: CourseBatchRecord[];
}

export interface EnrollmentRecord {
  id: number;
  courseId: number;
  courseTitle: string;
  courseNumber: number;
  batchId: number | null;
  batchName: string | null;
  studentName: string;
  studentEmail: string;
  phone: string;
  enrollmentStatus: "inquiry" | "pending_payment" | "confirmed" | "completed" | "cancelled";
  paymentStatus: "unpaid" | "paid" | "waived" | "refunded";
  paymentReference: string;
  certificateIssuedAt: string | null;
  adminNotes: string;
  createdAt: string;
}

function mapCourseRow(row: Record<string, unknown>): CourseRecord {
  let outcomes: string[] = [];
  try {
    outcomes = JSON.parse(String(row.learning_outcomes_json ?? "[]")) as string[];
  } catch {
    outcomes = [];
  }

  return {
    id: Number(row.id),
    courseNumber: Number(row.course_number),
    slug: String(row.slug),
    title: String(row.title),
    category: String(row.category),
    level: String(row.level) as CourseRecord["level"],
    deliveryMode: String(row.delivery_mode) as CourseRecord["deliveryMode"],
    durationWeeks: Number(row.duration_weeks),
    totalHours: Number(row.total_hours),
    feeAmount: Number(row.fee_amount),
    currency: String(row.currency ?? "USD"),
    certificateIncluded: Number(row.certificate_included ?? 1) === 1,
    maxSeats: Number(row.max_seats ?? 25),
    imageUrl: String(row.image_url ?? ""),
    thumbTone: String(row.thumb_tone ?? "#3f4f44"),
    summary: String(row.summary),
    description: String(row.description ?? ""),
    prerequisites: String(row.prerequisites ?? ""),
    learningOutcomes: outcomes,
    instructorId: row.instructor_id === null ? null : Number(row.instructor_id),
    instructorName: String(row.instructor_name ?? "YogaNature Faculty"),
    status: String(row.status) as CourseRecord["status"],
    isFeatured: Number(row.is_featured ?? 0) === 1,
    sortOrder: Number(row.sort_order ?? 0),
    updatedAt: String(row.updated_at),
    moduleCount: Number(row.module_count ?? 0),
    lessonCount: Number(row.lesson_count ?? 0),
    enrolledCount: Number(row.enrolled_count ?? 0),
  };
}

const BASE_COURSE_SELECT = `
  SELECT
    c.*,
    COALESCE(i.name, 'YogaNature Faculty') AS instructor_name,
    (SELECT COUNT(*) FROM course_modules cm WHERE cm.course_id = c.id) AS module_count,
    (
      SELECT COUNT(*)
      FROM course_lessons cl
      JOIN course_modules cm2 ON cm2.id = cl.module_id
      WHERE cm2.course_id = c.id
    ) AS lesson_count,
    (
      SELECT COUNT(*)
      FROM course_enrollments ce
      WHERE ce.course_id = c.id AND ce.enrollment_status IN ('confirmed', 'completed')
    ) AS enrolled_count
  FROM courses c
  LEFT JOIN instructors i ON i.id = c.instructor_id
`;

export async function getPublishedCourses(): Promise<CourseRecord[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("courses");
  const db = getDb();
  const rows = db
    .prepare(`${BASE_COURSE_SELECT} WHERE c.status = 'published' ORDER BY c.sort_order ASC, c.course_number ASC`)
    .all();
  return rows.map(mapCourseRow);
}

export async function getCourseBySlug(slug: string): Promise<CourseFullRecord | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("courses");
  const db = getDb();
  const row = db
    .prepare(`${BASE_COURSE_SELECT} WHERE c.slug = ? AND c.status = 'published'`)
    .get(slug);
  if (!row) return null;
  const course = mapCourseRow(row);
  return {
    ...course,
    modules: loadCourseModules(course.id),
    batches: loadCourseBatches(course.id),
  };
}

export function getAdminCourses(): CourseFullRecord[] {
  const db = getDb();
  const rows = db
    .prepare(`${BASE_COURSE_SELECT} ORDER BY c.sort_order ASC, c.course_number ASC`)
    .all();
  return rows.map((row) => {
    const c = mapCourseRow(row);
    return {
      ...c,
      modules: loadCourseModules(c.id),
      batches: loadCourseBatches(c.id),
    };
  });
}

export function getAdminCourseById(id: number): CourseFullRecord | null {
  const db = getDb();
  const row = db.prepare(`${BASE_COURSE_SELECT} WHERE c.id = ?`).get(id);
  if (!row) return null;
  const c = mapCourseRow(row);
  return {
    ...c,
    modules: loadCourseModules(c.id),
    batches: loadCourseBatches(c.id),
  };
}

function loadCourseModules(courseId: number): CourseModuleRecord[] {
  const db = getDb();
  const modRows = db
    .prepare("SELECT * FROM course_modules WHERE course_id = ? ORDER BY sort_order ASC, id ASC")
    .all(courseId);

  const lessonRows = db
    .prepare(
      `SELECT cl.*
       FROM course_lessons cl
       JOIN course_modules cm ON cm.id = cl.module_id
       WHERE cm.course_id = ?
       ORDER BY cl.sort_order ASC, cl.id ASC`
    )
    .all(courseId);

  const lessonsByModule = new Map<number, CourseLessonRecord[]>();
  for (const r of lessonRows) {
    const modId = Number(r.module_id);
    const list = lessonsByModule.get(modId) ?? [];
    list.push({
      id: Number(r.id),
      moduleId: modId,
      title: String(r.title),
      lessonType: String(r.lesson_type) as CourseLessonRecord["lessonType"],
      durationMinutes: Number(r.duration_minutes ?? 20),
      contentText: String(r.content_text ?? ""),
      mediaUrl: String(r.media_url ?? ""),
      isFreePreview: Number(r.is_free_preview ?? 0) === 1,
      sortOrder: Number(r.sort_order ?? 1),
    });
    lessonsByModule.set(modId, list);
  }

  return modRows.map((m) => {
    const id = Number(m.id);
    return {
      id,
      courseId: Number(m.course_id),
      title: String(m.title),
      description: String(m.description ?? ""),
      sortOrder: Number(m.sort_order ?? 1),
      lessons: lessonsByModule.get(id) ?? [],
    };
  });
}

function loadCourseBatches(courseId: number): CourseBatchRecord[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT
         cb.*,
         (
           SELECT COUNT(*)
           FROM course_enrollments ce
           WHERE ce.batch_id = cb.id AND ce.enrollment_status IN ('confirmed', 'completed')
         ) AS enrolled_count
       FROM course_batches cb
       WHERE cb.course_id = ?
       ORDER BY cb.id DESC`
    )
    .all(courseId);

  return rows.map((b) => ({
    id: Number(b.id),
    courseId: Number(b.course_id),
    batchName: String(b.batch_name),
    startDate: String(b.start_date ?? ""),
    endDate: String(b.end_date ?? ""),
    scheduleText: String(b.schedule_text ?? ""),
    timezone: String(b.timezone ?? "IST"),
    seatLimit: Number(b.seat_limit ?? 25),
    status: String(b.status) as CourseBatchRecord["status"],
    enrolledCount: Number(b.enrolled_count ?? 0),
  }));
}

export function getAdminInstructors(): InstructorRecord[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT i.*, (SELECT COUNT(*) FROM courses c WHERE c.instructor_id = i.id) AS course_count
       FROM instructors i
       ORDER BY i.id ASC`
    )
    .all();

  return rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    role: String(r.role),
    bio: String(r.bio ?? ""),
    email: String(r.email ?? ""),
    avatarUrl: String(r.avatar_url ?? ""),
    isActive: Number(r.is_active ?? 1) === 1,
    courseCount: Number(r.course_count ?? 0),
  }));
}

export function getAdminEnrollments(): EnrollmentRecord[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT
         ce.*,
         c.title AS course_title,
         c.course_number AS course_number,
         cb.batch_name AS batch_name
       FROM course_enrollments ce
       JOIN courses c ON c.id = ce.course_id
       LEFT JOIN course_batches cb ON cb.id = ce.batch_id
       ORDER BY ce.created_at DESC, ce.id DESC`
    )
    .all();

  return rows.map((r) => ({
    id: Number(r.id),
    courseId: Number(r.course_id),
    courseTitle: String(r.course_title),
    courseNumber: Number(r.course_number),
    batchId: r.batch_id === null ? null : Number(r.batch_id),
    batchName: r.batch_name === null ? null : String(r.batch_name),
    studentName: String(r.student_name),
    studentEmail: String(r.student_email),
    phone: String(r.phone ?? ""),
    enrollmentStatus: String(r.enrollment_status) as EnrollmentRecord["enrollmentStatus"],
    paymentStatus: String(r.payment_status) as EnrollmentRecord["paymentStatus"],
    paymentReference: String(r.payment_reference ?? ""),
    certificateIssuedAt: r.certificate_issued_at ? String(r.certificate_issued_at) : null,
    adminNotes: String(r.admin_notes ?? ""),
    createdAt: String(r.created_at),
  }));
}

export function slugifyCourseTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
