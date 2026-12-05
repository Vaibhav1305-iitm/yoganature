import { getAllArticlesForAdmin, type ArticleRecord } from "./articles";
import {
  getAdminCourses,
  getAdminEnrollments,
  getAdminInstructors,
  type CourseFullRecord,
  type EnrollmentRecord,
  type InstructorRecord,
} from "./courses";
import { getDb } from "./db";
import { getAllMediaItems, type MediaItemRecord } from "./media";

export interface AdminConsultationRecord {
  id: number;
  name: string;
  email: string;
  topic: string;
  question: string;
  termsAgreedAt: string;
  status: "pending" | "reviewed" | "replied" | "archived";
  adminNotes: string;
  repliedAt: string | null;
  createdAt: string;
}

export interface AdminGuestbookRecord {
  id: number;
  name: string;
  email: string;
  comment: string;
  createdAt: string;
}

export interface AdminContactRecord {
  id: number;
  name: string;
  email: string;
  message: string;
  status: "unread" | "read" | "resolved";
  createdAt: string;
}

export interface AdminShareRecord {
  id: number;
  articleSno: number;
  senderName: string;
  senderEmail: string;
  recipientEmail: string;
  note: string;
  createdAt: string;
}

export interface AdminSnapshot {
  adminEmail: string;
  courses: CourseFullRecord[];
  instructors: InstructorRecord[];
  enrollments: EnrollmentRecord[];
  articles: ArticleRecord[];
  media: MediaItemRecord[];
  consultations: AdminConsultationRecord[];
  guestbook: AdminGuestbookRecord[];
  contacts: AdminContactRecord[];
  shares: AdminShareRecord[];
}

export function getAdminSnapshot(adminEmail: string): AdminSnapshot {
  const db = getDb();

  const consultations = db
    .prepare("SELECT * FROM consultations ORDER BY created_at DESC, id DESC")
    .all()
    .map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      email: String(r.email),
      topic: String(r.topic),
      question: String(r.question),
      termsAgreedAt: String(r.terms_agreed_at),
      status: String(r.status) as AdminConsultationRecord["status"],
      adminNotes: String(r.admin_notes ?? ""),
      repliedAt: r.replied_at ? String(r.replied_at) : null,
      createdAt: String(r.created_at),
    }));

  const guestbook = db
    .prepare("SELECT id, name, email, comment, created_at FROM guestbook_entries ORDER BY created_at DESC, id DESC")
    .all()
    .map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      email: String(r.email),
      comment: String(r.comment),
      createdAt: String(r.created_at),
    }));

  const contacts = db
    .prepare("SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC")
    .all()
    .map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      email: String(r.email),
      message: String(r.message),
      status: String(r.status ?? "unread") as AdminContactRecord["status"],
      createdAt: String(r.created_at),
    }));

  const shares = db
    .prepare("SELECT * FROM share_logs ORDER BY created_at DESC, id DESC LIMIT 50")
    .all()
    .map((r) => ({
      id: Number(r.id),
      articleSno: Number(r.article_sno),
      senderName: String(r.sender_name),
      senderEmail: String(r.sender_email),
      recipientEmail: String(r.recipient_email),
      note: String(r.note ?? ""),
      createdAt: String(r.created_at),
    }));

  return {
    adminEmail,
    courses: getAdminCourses(),
    instructors: getAdminInstructors(),
    enrollments: getAdminEnrollments(),
    articles: getAllArticlesForAdmin(),
    media: getAllMediaItems(),
    consultations,
    guestbook,
    contacts,
    shares,
  };
}
