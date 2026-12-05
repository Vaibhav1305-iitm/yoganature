import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Award, BookOpen, Calendar, Check, ChevronLeft, Clock, Users } from "lucide-react";
import { getCourseBySlug, getPublishedCourses } from "@/lib/courses";
import { CourseEnrollClient } from "@/components/features/CourseEnrollClient";

export async function generateStaticParams() {
  const courses = await getPublishedCourses();
  return courses.map((c) => ({ slug: c.slug }));
}

async function CourseDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  return (
    <div className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-8">
      <Link
        href="/courses"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:underline"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to All Courses
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Main Content */}
        <div className="space-y-8 lg:col-span-8">
          <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/[0.03]">
            <div
              className="flex h-56 flex-col justify-between p-6 text-white sm:h-72"
              style={
                course.imageUrl
                  ? {
                      backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.25), rgba(0,0,0,0.75)), url("${course.imageUrl}")`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }
                  : { backgroundColor: course.thumbTone || "#3f4f44" }
              }
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-black/55 px-3 py-1 font-mono text-xs text-amber-300">
                  Course #{String(course.courseNumber).padStart(2, "0")}
                </span>
                <span className="rounded-full border border-white/20 bg-black/50 px-3 py-1 text-xs">
                  {course.category}
                </span>
              </div>

              <div>
                <h1 className="font-serif text-2xl font-semibold text-white sm:text-4xl">
                  {course.title}
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-stone-200">{course.summary}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-5 border-t border-white/10 px-6 py-4 text-xs text-stone-300">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-amber-300" />
                {course.durationWeeks} weeks ({course.totalHours} hrs)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-emerald-300" />
                {course.instructorName}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-sky-300" />
                {course.deliveryMode} • {course.level}
              </span>
              {course.certificateIncluded && (
                <span className="inline-flex items-center gap-1.5 text-emerald-300">
                  <Award className="h-4 w-4" />
                  Certificate Included
                </span>
              )}
            </div>
          </div>

          {/* Overview & Outcomes */}
          <div className="space-y-6 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div>
              <h2 className="font-serif text-xl font-semibold text-amber-50">
                Course Overview
              </h2>
              <p className="mt-3 text-sm leading-7 text-stone-300">
                {course.description || course.summary}
              </p>
            </div>

            {course.learningOutcomes.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-amber-200">
                  What You Will Learn
                </h3>
                <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {course.learningOutcomes.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs leading-relaxed text-stone-200"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {course.prerequisites && (
              <div className="border-t border-white/10 pt-4 text-xs text-stone-400">
                <strong className="text-stone-200">Prerequisites:</strong>{" "}
                {course.prerequisites}
              </div>
            )}
          </div>

          {/* Curriculum */}
          <div className="space-y-4 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <h2 className="font-serif text-xl font-semibold text-amber-50">
              Curriculum &amp; Syllabus
            </h2>

            {course.modules.length === 0 ? (
              <p className="text-xs text-stone-400">
                Syllabus modules are being finalized for the upcoming cohort.
              </p>
            ) : (
              <div className="space-y-3">
                {course.modules.map((mod) => (
                  <div
                    key={mod.id}
                    className="rounded-2xl border border-white/10 bg-black/30 p-4"
                  >
                    <h3 className="text-sm font-semibold text-amber-100">{mod.title}</h3>
                    {mod.description && (
                      <p className="mt-1 text-xs text-stone-400">{mod.description}</p>
                    )}

                    <ul className="mt-3 space-y-2">
                      {mod.lessons.map((lesson) => (
                        <li
                          key={lesson.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2 text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] text-amber-200">
                              {lesson.lessonType}
                            </span>
                            <span className="text-stone-200">{lesson.title}</span>
                          </div>
                          <div className="flex items-center gap-2 text-stone-400">
                            {lesson.isFreePreview && (
                              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-300">
                                Preview
                              </span>
                            )}
                            <span>{lesson.durationMinutes}m</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Enrollment Form + Batches */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-3xl border border-amber-300/25 bg-white/[0.04] p-6 backdrop-blur-md">
            <div className="mb-4 flex items-baseline justify-between border-b border-white/10 pb-4">
              <span className="text-xs text-stone-300">Program Fee</span>
              <span className="font-serif text-2xl font-semibold text-amber-200">
                {course.feeAmount === 0 ? "Free" : `$${course.feeAmount}`}
              </span>
            </div>

            <CourseEnrollClient
              courseId={course.id}
              courseTitle={course.title}
              feeAmount={course.feeAmount}
              batches={course.batches}
            />
          </div>

          {course.batches.length > 0 && (
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
              <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold text-amber-200 uppercase">
                <Calendar className="h-4 w-4" />
                Scheduled Batches
              </h3>
              <div className="space-y-2.5 text-xs">
                {course.batches.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-xl border border-white/10 bg-black/30 p-3"
                  >
                    <div className="flex items-center justify-between font-medium text-stone-100">
                      <span>{b.batchName}</span>
                      <span className="capitalize text-emerald-300">{b.status}</span>
                    </div>
                    <p className="mt-1 text-stone-400">
                      {b.scheduleText || b.startDate || "Schedule on inquiry"}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export default function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 pt-32 pb-20 text-sm text-stone-400">
          Loading course details...
        </div>
      }
    >
      <CourseDetailContent params={params} />
    </Suspense>
  );
}
