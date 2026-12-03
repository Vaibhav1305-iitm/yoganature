"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import { COURSES, type CourseItem } from "@/lib/showcase-data";

const CATEGORIES: Array<"All" | CourseItem["category"]> = [
  "All",
  "Ayurveda & Diet",
  "Bodywork & Cure",
  "Energy & Mind",
  "Lifestyle & Arts",
];

export function CoursesFilterClient() {
  const [selected, setSelected] = useState<"All" | CourseItem["category"]>("All");

  const filtered =
    selected === "All" ? COURSES : COURSES.filter((c) => c.category === selected);

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((course, idx) => (
          <motion.div
            key={course.number}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: Math.min(idx * 0.03, 0.25) }}
            className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-sm transition-all hover:border-amber-400/40 hover:bg-white/[0.06]"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-amber-300">
                  #{String(course.number).padStart(2, "0")}
                </span>
                <span className="rounded-full border border-white/10 bg-black/30 px-2.5 py-0.5 text-[10px] text-stone-300">
                  {course.category}
                </span>
              </div>
              <h2 className="mt-3 text-base font-semibold text-amber-50 group-hover:text-amber-300">
                {course.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-stone-400">
                {course.summary}
              </p>
            </div>

            <Link
              href="/contact"
              className="mt-5 inline-block text-xs font-medium text-emerald-300 hover:underline"
            >
              Inquire about this course →
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
