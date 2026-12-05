"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import { Award, Clock, Users } from "lucide-react";
import type { CourseRecord } from "@/lib/courses";

export function CoursesFilterClient({ courses }: { courses: CourseRecord[] }) {
  const dynamicCategories = Array.from(new Set(courses.map((c) => c.category)));
  const categories = ["All", ...dynamicCategories];
  const [selected, setSelected] = useState<string>("All");

  const filtered =
    selected === "All" ? courses : courses.filter((c) => c.category === selected);

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelected(cat)}
            className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-all ${
              selected === cat
                ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                : "border-white/10 bg-white/[0.03] text-stone-300 hover:border-white/25 hover:bg-white/[0.08]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center text-sm text-stone-400">
          No published courses are available in this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course, idx) => (
            <motion.article
              key={course.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(idx * 0.03, 0.25) }}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm transition-all hover:border-amber-400/40 hover:bg-white/[0.06]"
            >
              <div>
                <Link href={`/courses/${course.slug}`} className="block">
                  <div
                    className="flex h-40 flex-col justify-between p-4 text-white"
                    style={
                      course.imageUrl
                        ? {
                            backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.25), rgba(0,0,0,0.65)), url("${course.imageUrl}")`,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                          }
                        : { backgroundColor: course.thumbTone || "#3f4f44" }
                    }
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-black/50 px-2.5 py-0.5 font-mono text-xs text-amber-300">
                        #{String(course.courseNumber).padStart(2, "0")}
                      </span>
                      <span className="rounded-full border border-white/15 bg-black/50 px-2.5 py-0.5 text-[11px] text-stone-200">
                        {course.category}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-stone-200">
                      <span className="rounded bg-black/55 px-2 py-0.5">
                        {course.deliveryMode} • {course.level}
                      </span>
                      <span className="rounded bg-black/60 px-2 py-0.5 font-semibold text-amber-200">
                        {course.feeAmount === 0 ? "Free" : `$${course.feeAmount}`}
                      </span>
                    </div>
                  </div>
                </Link>

                <div className="p-5">
                  <Link href={`/courses/${course.slug}`}>
                    <h2 className="text-base font-semibold text-amber-50 group-hover:text-amber-300">
                      {course.title}
                    </h2>
                  </Link>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-stone-400">
                    {course.summary}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] text-stone-300">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-amber-300/80" />
                      {course.durationWeeks}w ({course.lessonCount} lessons)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-emerald-300/80" />
                      {course.instructorName}
                    </span>
                    {course.certificateIncluded && (
                      <span className="inline-flex items-center gap-1 text-emerald-300">
                        <Award className="h-3.5 w-3.5" />
                        Certificate
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 px-5 py-3.5">
                <Link
                  href={`/courses/${course.slug}`}
                  className="inline-flex items-center text-xs font-medium text-emerald-300 hover:underline"
                >
                  View Syllabus &amp; Enroll →
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
}
