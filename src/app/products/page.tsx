import Link from "next/link";
import { Sparkles, Check } from "lucide-react";
import { PRODUCTS } from "@/lib/showcase-data";
import { MaskedTextReveal } from "@/components/animations/MaskedTextReveal";

export default function ProductsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-8">
      <div className="mb-10">
        <p className="font-mono text-xs tracking-widest text-amber-300 uppercase">
          Practice Essentials • sno=9, 50, 51, 114
        </p>
        <MaskedTextReveal
          lines={["Sacred Products & Study Media"]}
          lineClassName="mt-2 font-serif text-3xl font-semibold text-amber-50 sm:text-5xl"
        />
        <p className="mt-3 max-w-2xl text-sm text-stone-300">
          Traditional companions for daily sadhana, study, and mindful relaxation.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {PRODUCTS.map((product) => (
          <article
            key={product.id}
            id={product.id}
            className="flex flex-col justify-between rounded-3xl border border-amber-200/15 bg-white/[0.04] p-7 backdrop-blur-md transition-all hover:border-amber-400/45"
          >
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-amber-300/30 bg-amber-500/10 text-amber-300">
                  <Sparkles className="h-5 w-5" />
                </div>
                <span className="font-mono text-[11px] text-stone-400">
                  sno={product.sno}
                </span>
              </div>

              <h2 className="font-serif text-xl font-semibold text-amber-50">
                {product.name}
              </h2>
              <p className="mt-1 text-xs font-medium text-amber-300/90">
                {product.tagline}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-stone-300">
                {product.description}
              </p>

              <ul className="mt-5 space-y-2 border-t border-white/10 pt-4">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2 text-xs text-stone-200">
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href="/contact"
              className="mt-7 inline-flex items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15 px-4 py-2.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25"
            >
              Request Availability →
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
