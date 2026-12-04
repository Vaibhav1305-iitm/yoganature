import Link from "next/link";
import { Suspense } from "react";
import { Sparkles, Check } from "lucide-react";
import { getPublishedProducts } from "@/lib/media";

async function ProductsGrid() {
  const products = await getPublishedProducts();

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      {products.map((product) => (
        <article
          key={product.id}
          id={product.legacyId ?? `product-${product.id}`}
          className="flex flex-col justify-between overflow-hidden rounded-3xl border border-amber-200/15 bg-white/[0.04] backdrop-blur-md transition-all hover:border-amber-400/45"
        >
          <div>
            {product.imageUrl && (
              <div
                className="flex h-44 items-start justify-between border-b border-white/10 p-4 text-white"
                style={{
                  backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.25), rgba(0,0,0,0.55)), url("${product.imageUrl}")`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-amber-300/30 bg-black/45 text-amber-300">
                  <Sparkles className="h-4 w-4" />
                </div>
                {product.sno && (
                  <span className="rounded bg-black/50 px-2 py-0.5 font-mono text-[11px] text-stone-200">
                    sno={product.sno}
                  </span>
                )}
              </div>
            )}

            <div className="p-7">
              {!product.imageUrl && (
                <div className="mb-4 flex items-center justify-between">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-amber-300/30 bg-amber-500/10 text-amber-300">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  {product.sno && (
                    <span className="font-mono text-[11px] text-stone-400">
                      sno={product.sno}
                    </span>
                  )}
                </div>
              )}

              <h2 className="font-serif text-xl font-semibold text-amber-50">
                {product.title}
              </h2>
              <p className="mt-1 text-xs font-medium text-amber-300/90">
                {product.categoryOrTagline}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-stone-300">
                {product.description}
              </p>

              {product.highlights.length > 0 && (
                <ul className="mt-5 space-y-2 border-t border-white/10 pt-4">
                  {product.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2 text-xs text-stone-200">
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="px-7 pb-7">
            <Link
              href="/contact"
              className="inline-flex w-full items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15 px-4 py-2.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25"
            >
              Request Availability →
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-8">
      <div className="mb-10">
        <p className="font-mono text-xs tracking-widest text-amber-300 uppercase">
          Practice Essentials • sno=9, 50, 51, 114
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-amber-50 sm:text-5xl">
          Sacred Products &amp; Study Media
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-stone-300">
          Traditional companions for daily sadhana, study, and mindful relaxation.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-sm text-stone-400">
            Loading products...
          </div>
        }
      >
        <ProductsGrid />
      </Suspense>
    </div>
  );
}
