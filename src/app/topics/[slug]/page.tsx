import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronRight, BookOpen } from "lucide-react";
import {
  getAllArticles,
  getArticleBySlug,
  getArticleFamily,
} from "@/lib/articles";
import { ArticleActions } from "@/components/features/ArticleActions";

export async function generateStaticParams() {
  const articles = await getAllArticles();
  return articles.map((a) => ({ slug: a.slug }));
}

async function TopicArticleContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [article, allArticles] = await Promise.all([
    getArticleBySlug(slug),
    getAllArticles(),
  ]);
  if (!article) notFound();

  const { parent, siblingsAndChildren } = await getArticleFamily(article);

  const topCategories = allArticles
    .filter((a) => a.parentSno === null && a.slug !== "disclaimer")
    .map((a) => ({ label: a.categoryLabel, slug: a.slug }));

  return (
    <div className="mx-auto max-w-7xl px-4 pt-24 pb-16 sm:px-8 print:pt-4">
      {/* Top Category Strip (dynamically synced with published top-level topics) */}
      <div className="mb-8 flex flex-wrap gap-2 print:hidden">
        {topCategories.map((cat) => {
          const isActive =
            cat.slug === article.slug || cat.slug === parent?.slug;
          return (
            <Link
              key={cat.slug}
              href={`/topics/${cat.slug}`}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                isActive
                  ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                  : "border-white/10 bg-white/[0.03] text-stone-300 hover:border-white/25 hover:bg-white/[0.08]"
              }`}
            >
              {cat.label}
            </Link>
          );
        })}
      </div>

      {/* 3-Column Unified Template Layout (preserves yogatemplate.jsp?sno=...) */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column: Topic Collage Emblem + Sub-Navigation Sidebar */}
        <aside className="space-y-5 lg:col-span-3 print:hidden">
          <div
            className="relative overflow-hidden rounded-2xl border border-white/15 p-5 backdrop-blur-md"
            style={{
              background: `linear-gradient(135deg, ${article.themeAccent}33 0%, rgba(16,14,24,0.92) 100%)`,
            }}
          >
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-black/30 text-amber-200">
              <BookOpen className="h-5 w-5" />
            </div>
            <p className="font-mono text-[10px] tracking-widest text-amber-300/80 uppercase">
              sno={article.sno}
            </p>
            <p className="mt-1 font-serif text-lg font-semibold text-white">
              {article.categoryLabel}
            </p>
            <p className="mt-1 text-xs text-stone-300/85">
              Curated holistic guide
            </p>
          </div>

          <nav
            aria-label="Topic sub-navigation"
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 backdrop-blur-sm"
          >
            <p className="px-3 py-2 font-mono text-[10px] tracking-widest text-stone-400 uppercase">
              In This Section
            </p>
            <ul className="space-y-1">
              {parent && (
                <li>
                  <Link
                    href={`/topics/${parent.slug}`}
                    className={`block rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                      parent.sno === article.sno
                        ? "bg-amber-500/20 text-amber-200"
                        : "text-stone-300 hover:bg-white/[0.06] hover:text-amber-200"
                    }`}
                  >
                    Index: {parent.categoryLabel}
                  </Link>
                </li>
              )}

              {siblingsAndChildren.map((child) => (
                <li key={child.sno}>
                  <Link
                    href={`/topics/${child.slug}`}
                    className={`block rounded-xl px-3 py-2 text-sm transition-colors ${
                      child.sno === article.sno
                        ? "bg-amber-500/20 font-medium text-amber-200"
                        : "text-stone-300 hover:bg-white/[0.06] hover:text-amber-200"
                    }`}
                  >
                    {child.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* Center Column: Breadcrumb, Cover Banner & Article Body */}
        <article className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-10 lg:col-span-7 print:border-0 print:bg-white print:p-0">
          {/* Breadcrumb */}
          <div className="mb-4 flex flex-wrap items-center gap-1.5 font-mono text-xs text-amber-300 print:text-amber-700">
            <Link href="/" className="hover:underline">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
            {parent && parent.sno !== article.sno ? (
              <>
                <Link href={`/topics/${parent.slug}`} className="hover:underline">
                  {parent.categoryLabel}
                </Link>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              </>
            ) : null}
            <span>{article.categoryLabel}</span>
          </div>

          {article.coverImageUrl && (
            <div
              className="mb-6 h-48 w-full overflow-hidden rounded-2xl border border-white/15 sm:h-60 print:hidden"
              style={{
                backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.12), rgba(8,7,13,0.45)), url("${article.coverImageUrl}")`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
              aria-label={article.title}
            />
          )}

          <h1 className="font-serif text-2xl font-semibold leading-tight text-amber-50 sm:text-4xl print:text-black">
            {article.title}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-stone-300 print:text-stone-700">
            {article.excerpt}
          </p>

          <hr className="my-7 border-white/10 print:border-stone-300" />

          <div className="space-y-8">
            {article.sections.map((section, idx) => (
              <section key={idx} className="space-y-3">
                {section.heading && (
                  <h2 className="text-lg font-semibold text-amber-300 print:text-stone-900">
                    {section.heading}
                  </h2>
                )}
                {section.paragraphs.map((para, pIdx) => (
                  <p
                    key={pIdx}
                    className="text-sm leading-7 text-stone-200 sm:text-[15px] print:text-stone-800"
                  >
                    {para}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </article>

        {/* Right Column: Email & Print Actions + Healing Help Callout */}
        <aside className="space-y-4 lg:col-span-2 print:hidden">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p className="mb-3 font-mono text-[10px] tracking-widest text-stone-400 uppercase">
              Page Tools
            </p>
            <ArticleActions articleSno={article.sno} articleTitle={article.title} />
          </div>

          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.06] p-4">
            <p className="text-xs font-semibold text-emerald-200">
              Need Personal Guidance?
            </p>
            <p className="mt-1 text-xs leading-relaxed text-stone-300">
              Ask our Panel of Experts via Healing Help.
            </p>
            <Link
              href="/healing-help"
              className="mt-3 inline-block text-xs font-semibold text-amber-300 hover:underline"
            >
              Open Healing Help →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function TopicArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 pt-32 pb-20 text-sm text-stone-400">
          Loading holistic article...
        </div>
      }
    >
      <TopicArticleContent params={params} />
    </Suspense>
  );
}
