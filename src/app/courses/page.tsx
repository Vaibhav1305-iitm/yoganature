import { Suspense } from "react";
import { getPublishedCourses } from "@/lib/courses";
import { CoursesFilterClient } from "@/components/features/CoursesFilterClient";

async function CoursesCatalog() {
  const courses = await getPublishedCourses();
  return <CoursesFilterClient courses={courses} />;
}

export default function CoursesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-8">
      <div className="mb-10">
        <p className="font-mono text-xs tracking-widest text-amber-300 uppercase">
          Training Tracks • sno=27
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-amber-50 sm:text-5xl">
          Holistic Living Courses
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-stone-300">
          Structured YogaNature.net holistic courses—from Ayurveda and Panchakarma to Yoga, Mud Therapy, Tabla Playing, and Indian Cooking.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-sm text-stone-400">
            Loading courses...
          </div>
        }
      >
        <CoursesCatalog />
      </Suspense>
    </div>
  );
}
