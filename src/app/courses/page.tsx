import { MaskedTextReveal } from "@/components/animations/MaskedTextReveal";
import { CoursesFilterClient } from "@/components/features/CoursesFilterClient";

export default function CoursesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-8">
      <div className="mb-10">
        <p className="font-mono text-xs tracking-widest text-amber-300 uppercase">
          Training Tracks • sno=27
        </p>
        <MaskedTextReveal
          lines={["21 Holistic Living Courses"]}
          lineClassName="mt-2 font-serif text-3xl font-semibold text-amber-50 sm:text-5xl"
        />
        <p className="mt-3 max-w-2xl text-sm text-stone-300">
          All 21 courses offered on the original YogaNature.net curriculum—from Ayurveda and Panchakarma to Yoga, Mud Therapy, Tabla Playing, and Indian Cooking.
        </p>
      </div>

      <CoursesFilterClient />
    </div>
  );
}
