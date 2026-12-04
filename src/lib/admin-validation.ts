import { z } from "zod";

export const COURSE_CATEGORIES = [
  "Ayurveda & Diet",
  "Bodywork & Cure",
  "Energy & Mind",
  "Lifestyle & Arts",
] as const;

export const COURSE_LEVELS = ["Beginner", "Intermediate", "Advanced", "All Levels"] as const;
export const COURSE_MODES = ["Online", "In-Person", "Hybrid", "Self-Paced"] as const;
export const COURSE_STATUSES = ["draft", "published", "archived"] as const;
export const LESSON_TYPES = ["Video", "Reading", "Practice", "Resource"] as const;
export const BATCH_STATUSES = ["upcoming", "open", "full", "ongoing", "completed", "draft"] as const;
export const ENROLLMENT_STATUSES = [
  "inquiry",
  "pending_payment",
  "confirmed",
  "completed",
  "cancelled",
] as const;
export const PAYMENT_STATUSES = ["unpaid", "paid", "waived", "refunded"] as const;
export const CONSULTATION_STATUSES = ["pending", "reviewed", "replied", "archived"] as const;

const imageUrlSchema = z
  .string()
  .trim()
  .max(30000)
  .refine(
    (v) =>
      v === "" ||
      v.startsWith("/api/uploads/") ||
      v.startsWith("/") ||
      v.startsWith("https://") ||
      v.startsWith("http://") ||
      v.startsWith("data:image/"),
    "Image must be an uploaded path, relative path, http(s) URL, or image data URI."
  );

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Please enter a valid admin email."),
  password: z.string().min(1, "Please enter your password.").max(200),
});

const courseBaseSchema = z.object({
  title: z.string().trim().min(2, "Course title must be at least 2 characters.").max(140),
  category: z.string().trim().min(2).max(60),
  level: z.enum(COURSE_LEVELS),
  deliveryMode: z.enum(COURSE_MODES),
  durationWeeks: z.number().int().min(1).max(104),
  totalHours: z.number().int().min(1).max(2000),
  feeAmount: z.number().min(0).max(50000),
  certificateIncluded: z.boolean(),
  maxSeats: z.number().int().min(1).max(5000),
  imageUrl: imageUrlSchema,
  thumbTone: z.string().trim().max(32),
  summary: z.string().trim().min(4, "Please provide a short course summary.").max(500),
  description: z.string().trim().max(5000),
  prerequisites: z.string().trim().max(1000),
  learningOutcomes: z.array(z.string().trim().min(1).max(240)).max(20),
  instructorId: z.number().int().positive().nullable(),
  status: z.enum(COURSE_STATUSES),
  isFeatured: z.boolean(),
});

export const courseCreateSchema = z.object({
  title: courseBaseSchema.shape.title,
  category: courseBaseSchema.shape.category,
  level: courseBaseSchema.shape.level.default("All Levels"),
  deliveryMode: courseBaseSchema.shape.deliveryMode.default("Hybrid"),
  durationWeeks: courseBaseSchema.shape.durationWeeks.default(6),
  totalHours: courseBaseSchema.shape.totalHours.default(24),
  feeAmount: courseBaseSchema.shape.feeAmount.default(0),
  certificateIncluded: courseBaseSchema.shape.certificateIncluded.default(true),
  maxSeats: courseBaseSchema.shape.maxSeats.default(25),
  imageUrl: courseBaseSchema.shape.imageUrl.default(""),
  thumbTone: courseBaseSchema.shape.thumbTone.default("#3f4f44"),
  summary: courseBaseSchema.shape.summary,
  description: courseBaseSchema.shape.description.default(""),
  prerequisites: courseBaseSchema.shape.prerequisites.default(""),
  learningOutcomes: courseBaseSchema.shape.learningOutcomes.default([]),
  instructorId: courseBaseSchema.shape.instructorId.default(null),
  status: courseBaseSchema.shape.status.default("draft"),
  isFeatured: courseBaseSchema.shape.isFeatured.default(false),
});

export const courseUpdateSchema = courseBaseSchema.partial().extend({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens.")
    .optional(),
  courseNumber: z.number().int().positive().max(9999).optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
});

export const curriculumActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("create_module"),
    title: z.string().trim().min(2, "Module title required.").max(160),
    description: z.string().trim().max(500).default(""),
  }),
  z.object({
    action: z.literal("update_module"),
    moduleId: z.number().int().positive(),
    title: z.string().trim().min(2).max(160),
    description: z.string().trim().max(500).default(""),
  }),
  z.object({
    action: z.literal("delete_module"),
    moduleId: z.number().int().positive(),
  }),
  z.object({
    action: z.literal("create_lesson"),
    moduleId: z.number().int().positive(),
    title: z.string().trim().min(2, "Lesson title required.").max(160),
    lessonType: z.enum(LESSON_TYPES).default("Video"),
    durationMinutes: z.number().int().min(1).max(600).default(20),
    contentText: z.string().trim().max(5000).default(""),
    mediaUrl: z.string().trim().max(500).default(""),
    isFreePreview: z.boolean().default(false),
  }),
  z.object({
    action: z.literal("update_lesson"),
    lessonId: z.number().int().positive(),
    title: z.string().trim().min(2).max(160),
    lessonType: z.enum(LESSON_TYPES),
    durationMinutes: z.number().int().min(1).max(600),
    contentText: z.string().trim().max(5000).default(""),
    mediaUrl: z.string().trim().max(500).default(""),
    isFreePreview: z.boolean().default(false),
  }),
  z.object({
    action: z.literal("delete_lesson"),
    lessonId: z.number().int().positive(),
  }),
]);

const batchBaseSchema = z.object({
  batchName: z.string().trim().min(2, "Batch name required.").max(120),
  startDate: z.string().trim().max(40),
  endDate: z.string().trim().max(40),
  scheduleText: z.string().trim().max(160),
  timezone: z.string().trim().max(32),
  seatLimit: z.number().int().min(1).max(5000),
  status: z.enum(BATCH_STATUSES),
});

export const batchCreateSchema = z.object({
  batchName: batchBaseSchema.shape.batchName,
  startDate: batchBaseSchema.shape.startDate.default(""),
  endDate: batchBaseSchema.shape.endDate.default(""),
  scheduleText: batchBaseSchema.shape.scheduleText.default(""),
  timezone: batchBaseSchema.shape.timezone.default("IST"),
  seatLimit: batchBaseSchema.shape.seatLimit.default(25),
  status: batchBaseSchema.shape.status.default("open"),
});

export const batchUpdateSchema = batchBaseSchema.partial().extend({
  batchId: z.number().int().positive(),
});

export const instructorSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z.string().trim().min(2, "Instructor name required.").max(100),
  role: z.string().trim().min(2, "Role or specialty required.").max(120),
  bio: z.string().trim().max(1000).default(""),
  email: z.string().trim().email("Valid email required.").or(z.literal("")).default(""),
  avatarUrl: imageUrlSchema.default(""),
  isActive: z.boolean().default(true),
});

export const enrollmentCreateSchema = z.object({
  courseId: z.number().int().positive(),
  batchId: z.number().int().positive().nullable().default(null),
  studentName: z.string().trim().min(2, "Student name required.").max(100),
  studentEmail: z.string().trim().email("Valid email required.").max(140),
  phone: z.string().trim().max(40).default(""),
  enrollmentStatus: z.enum(ENROLLMENT_STATUSES).default("inquiry"),
  paymentStatus: z.enum(PAYMENT_STATUSES).default("unpaid"),
  paymentReference: z.string().trim().max(120).default(""),
  adminNotes: z.string().trim().max(1000).default(""),
});

export const enrollmentUpdateSchema = z.object({
  id: z.number().int().positive(),
  enrollmentStatus: z.enum(ENROLLMENT_STATUSES).optional(),
  paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
  paymentReference: z.string().trim().max(120).optional(),
  adminNotes: z.string().trim().max(1000).optional(),
  issueCertificate: z.boolean().optional(),
});

const articleSectionSchema = z.object({
  heading: z.string().trim().max(200).optional(),
  paragraphs: z.array(z.string().trim().min(1).max(6000)).min(1, "Each section needs at least 1 paragraph."),
});

const topicBaseSchema = z.object({
  sno: z.number().int().positive().max(99999),
  parentSno: z.number().int().positive().nullable(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens."),
  title: z.string().trim().min(2).max(200),
  categoryLabel: z.string().trim().min(2).max(80),
  excerpt: z.string().trim().min(4).max(600),
  themeAccent: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, "Use a 6-digit hex color."),
  coverImageUrl: imageUrlSchema,
  sections: z.array(articleSectionSchema).min(1, "Add at least one content section."),
  sortOrder: z.number().int().min(0).max(9999),
  isPublished: z.boolean(),
});

export const topicCreateSchema = z.object({
  sno: topicBaseSchema.shape.sno,
  parentSno: topicBaseSchema.shape.parentSno.default(null),
  slug: topicBaseSchema.shape.slug,
  title: topicBaseSchema.shape.title,
  categoryLabel: topicBaseSchema.shape.categoryLabel,
  excerpt: topicBaseSchema.shape.excerpt,
  themeAccent: topicBaseSchema.shape.themeAccent.default("#d97706"),
  coverImageUrl: topicBaseSchema.shape.coverImageUrl.default(""),
  sections: topicBaseSchema.shape.sections,
  sortOrder: topicBaseSchema.shape.sortOrder.default(50),
  isPublished: topicBaseSchema.shape.isPublished.default(true),
});

export const topicUpdateSchema = topicBaseSchema.partial();

const mediaBaseSchema = z.object({
  kind: z.enum(["gallery", "product"]),
  title: z.string().trim().min(2).max(140),
  categoryOrTagline: z.string().trim().min(2).max(160),
  description: z.string().trim().max(1500),
  highlights: z.array(z.string().trim().min(1).max(200)).max(12),
  imageUrl: imageUrlSchema,
  isPublished: z.boolean(),
  sortOrder: z.number().int().min(0).max(999),
});

export const mediaCreateSchema = z.object({
  kind: mediaBaseSchema.shape.kind,
  title: mediaBaseSchema.shape.title,
  categoryOrTagline: mediaBaseSchema.shape.categoryOrTagline,
  description: mediaBaseSchema.shape.description.default(""),
  highlights: mediaBaseSchema.shape.highlights.default([]),
  imageUrl: mediaBaseSchema.shape.imageUrl.default(""),
  isPublished: mediaBaseSchema.shape.isPublished.default(true),
  sortOrder: mediaBaseSchema.shape.sortOrder.default(10),
});

export const mediaUpdateSchema = mediaBaseSchema.partial();

export const consultationUpdateSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(CONSULTATION_STATUSES),
  adminNotes: z.string().trim().max(2000).optional(),
});

export const contactUpdateSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(["unread", "read", "resolved"]),
});
