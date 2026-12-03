import Link from "next/link";
import { Quote } from "lucide-react";
import { TESTIMONIALS } from "@/lib/showcase-data";
import { MaskedTextReveal } from "@/components/animations/MaskedTextReveal";

export default function TestimonialsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-28 pb-20 sm:px-8">
      <div className="mb-10">
        <p className="font-mono text-xs tracking-widest text-amber-300 uppercase">
          Community Voices • sno=77
        </p>
        <MaskedTextReveal
          lines={["Testimonials"]}
          lineClassName="mt-2 font-serif text-3xl font-semibold text-amber-50 sm:text-5xl"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {TESTIMONIALS.map((t) => (
          <blockquote
            key={t.name}
            className="flex flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-md"
          >
            <div>
              <Quote className="mb-4 h-6 w-6 text-amber-300/70" />
              <p className="text-sm leading-relaxed text-stone-200">
                &ldquo;{t.quote}&rdquo;
              </p>
            </div>
            <footer className="mt-6 border-t border-white/10 pt-4">
              <p className="text-sm font-semibold text-amber-100">{t.name}</p>
              <p className="font-mono text-[11px] text-stone-400">{t.location}</p>
            </footer>
          </blockquote>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-amber-300/20 bg-amber-500/[0.06] p-6 text-center">
        <p className="text-sm text-stone-200">
          Want to add your own message to the community?
        </p>
        <Link
          href="/guestbook"
          className="mt-3 inline-block rounded-full bg-amber-500 px-5 py-2 text-xs font-semibold text-stone-950 hover:bg-amber-400"
        >
          Sign the Guestbook →
        </Link>
      </div>
    </div>
  );
}
