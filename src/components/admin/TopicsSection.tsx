"use client";

import { useState } from "react";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
import type { ArticleRecord, ArticleSection } from "@/lib/articles";
import { CoverImagePicker } from "./CoverImagePicker";

interface TopicsSectionProps {
  articles: ArticleRecord[];
  searchQuery: string;
  onArticlesChange: (list: ArticleRecord[]) => void;
  onToast: (msg: string) => void;
}

export function TopicsSection({
  articles,
  searchQuery,
  onArticlesChange,
  onToast,
}: TopicsSectionProps) {
  const [selectedSno, setSelectedSno] = useState<number>(articles[0]?.sno ?? 4);
  const [showNew, setShowNew] = useState(false);

  const q = searchQuery.trim().toLowerCase();
  const visible = articles.filter(
    (a) =>
      !q ||
      a.title.toLowerCase().includes(q) ||
      a.slug.toLowerCase().includes(q) ||
      a.categoryLabel.toLowerCase().includes(q) ||
      String(a.sno).includes(q)
  );

  const current =
    visible.find((a) => a.sno === selectedSno) ??
    articles.find((a) => a.sno === selectedSno) ??
    visible[0] ??
    articles[0];

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Topics &amp; Articles</h1>
          <p className="text-xs" style={{ color: "var(--yn-text-2)" }}>
            Edits publish directly to /topics/yoga and all /topics/[slug] pages.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className="rounded-lg px-3.5 py-1.5 text-xs font-medium"
          style={{
            background: "var(--yn-btn-primary-bg)",
            color: "var(--yn-btn-primary-text)",
          }}
        >
          {showNew ? "Close new topic" : "+ New topic"}
        </button>
      </div>

      {showNew && (
        <NewTopicForm
          articles={articles}
          onCreated={(list, sno) => {
            onArticlesChange(list);
            setSelectedSno(sno);
            setShowNew(false);
          }}
          onToast={onToast}
        />
      )}

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="yn-panel space-y-1 p-3 lg:col-span-4">
          {visible.map((t) => {
            const active = current?.sno === t.sno;
            return (
              <button
                key={t.sno}
                type="button"
                onClick={() => setSelectedSno(t.sno)}
                className={`${t.parentSno ? "pl-6" : "pl-3"} flex w-full items-center justify-between gap-2 rounded-lg pr-3 py-2 text-left text-xs`}
                style={
                  active
                    ? { background: "var(--yn-nav-active)", fontWeight: 600 }
                    : { color: "var(--yn-text-2)" }
                }
              >
                <span className="truncate">
                  {t.parentSno ? "↳ " : ""}
                  {t.categoryLabel}: /{t.slug}
                </span>
                <span className="shrink-0 font-mono" style={{ color: "var(--yn-text-3)" }}>
                  {t.sno}
                </span>
              </button>
            );
          })}
        </div>

        <div className="yn-panel p-5 lg:col-span-8">
          {current ? (
            <TopicEditor
              key={`${current.sno}-${current.updatedAt}`}
              article={current}
              onArticlesChange={onArticlesChange}
              onToast={onToast}
            />
          ) : (
            <div className="text-xs" style={{ color: "var(--yn-text-2)" }}>
              Select a topic to edit.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function TopicEditor({
  article,
  onArticlesChange,
  onToast,
}: {
  article: ArticleRecord;
  onArticlesChange: (list: ArticleRecord[]) => void;
  onToast: (msg: string) => void;
}) {
  const [title, setTitle] = useState(article.title);
  const [slug, setSlug] = useState(article.slug);
  const [categoryLabel, setCategoryLabel] = useState(article.categoryLabel);
  const [themeAccent, setThemeAccent] = useState(article.themeAccent);
  const [excerpt, setExcerpt] = useState(article.excerpt);
  const [coverImageUrl, setCoverImageUrl] = useState(article.coverImageUrl);
  const [isPublished, setIsPublished] = useState(article.isPublished);
  const [sections, setSections] = useState<ArticleSection[]>(article.sections);
  const [saving, setSaving] = useState(false);

  async function save(nextPublished = isPublished) {
    setSaving(true);
    try {
      const cleanedSections = sections.map((sec) => ({
        heading: sec.heading?.trim() || undefined,
        paragraphs: sec.paragraphs.map((p) => p.trim()).filter(Boolean),
      }));

      const res = await fetch(`/api/admin/topics/${article.sno}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          categoryLabel,
          themeAccent,
          excerpt,
          coverImageUrl,
          isPublished: nextPublished,
          sections: cleanedSections,
        }),
      });
      const data = (await res.json()) as { articles?: ArticleRecord[]; error?: string };
      if (!res.ok || !data.articles) {
        onToast(data.error ?? "Unable to save topic.");
        return;
      }
      onArticlesChange(data.articles);
      onToast(`Saved /topics/${slug}`);
    } catch {
      onToast("Network error.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4 text-xs">
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-b pb-3"
        style={{ borderColor: "var(--yn-border)" }}
      >
        <div>
          <div className="flex items-center gap-2 font-mono" style={{ color: "var(--yn-text-3)" }}>
            <span>
              /topics/{slug} • sno={article.sno}
            </span>
            <a
              href={`/topics/${article.slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 underline"
            >
              Open live <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <h2 className="mt-0.5 text-base font-semibold">{title}</h2>
        </div>

        <div className="flex items-center gap-2">
          <span style={{ color: "var(--yn-text-2)" }}>
            {isPublished ? "Published" : "Draft"}
          </span>
          <button
            type="button"
            onClick={() => {
              const next = !isPublished;
              setIsPublished(next);
              void save(next);
            }}
            data-checked={isPublished}
            aria-label="Toggle published"
            className="yn-toggle"
          >
            <span className="yn-toggle-knob" />
          </button>
        </div>
      </div>

      <CoverImagePicker
        label="Topic Banner / Card Image"
        value={coverImageUrl}
        folder="topics"
        onChange={setCoverImageUrl}
        onError={onToast}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label className="mb-1 block font-medium">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="yn-field w-full px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block font-medium">Category</label>
          <input
            type="text"
            value={categoryLabel}
            onChange={(e) => setCategoryLabel(e.target.value)}
            className="yn-field w-full px-3 py-2 text-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label className="mb-1 block font-medium">Slug</label>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="yn-field w-full px-3 py-2 font-mono text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block font-medium">Accent Hex</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={themeAccent}
              onChange={(e) => setThemeAccent(e.target.value)}
              className="h-9 w-11 cursor-pointer rounded-lg border p-0.5"
              style={{ borderColor: "var(--yn-border-strong)" }}
            />
            <input
              type="text"
              value={themeAccent}
              onChange={(e) => setThemeAccent(e.target.value)}
              className="yn-field w-full px-2.5 py-2 font-mono text-xs"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="mb-1 block font-medium">Excerpt</label>
        <textarea
          rows={2}
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          className="yn-field w-full px-3 py-2 text-xs"
        />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-semibold">Content Sections</span>
          <button
            type="button"
            onClick={() =>
              setSections([
                ...sections,
                { heading: "New Section", paragraphs: ["Write holistic guide text here."] },
              ])
            }
            className="inline-flex items-center gap-1 font-medium hover:underline"
          >
            <Plus className="h-3.5 w-3.5" /> Add section
          </button>
        </div>

        {sections.map((sec, idx) => (
          <div
            key={idx}
            className="space-y-2 rounded-xl border p-3.5"
            style={{ background: "var(--yn-surface-2)", borderColor: "var(--yn-border)" }}
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={sec.heading ?? ""}
                onChange={(e) => {
                  const next = [...sections];
                  next[idx] = { ...sec, heading: e.target.value };
                  setSections(next);
                }}
                placeholder="Section heading (optional)"
                className="yn-field flex-1 px-3 py-1.5 text-xs font-medium"
              />
              {sections.length > 1 && (
                <button
                  type="button"
                  onClick={() => setSections(sections.filter((_, i) => i !== idx))}
                  style={{ color: "var(--yn-bad-text)" }}
                  title="Remove section"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <textarea
              rows={4}
              value={sec.paragraphs.join("\n\n")}
              onChange={(e) => {
                const paras = e.target.value.split(/\n{2,}/);
                const next = [...sections];
                next[idx] = { ...sec, paragraphs: paras.length > 0 ? paras : [""] };
                setSections(next);
              }}
              placeholder="Separate paragraphs with a blank line."
              className="yn-field w-full px-3 py-2 text-xs"
            />
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={() => void save()}
          className="rounded-lg px-4 py-2 text-xs font-medium disabled:opacity-60"
          style={{
            background: "var(--yn-btn-primary-bg)",
            color: "var(--yn-btn-primary-text)",
          }}
        >
          {saving ? "Saving..." : "Save article"}
        </button>
      </div>
    </div>
  );
}

function NewTopicForm({
  articles,
  onCreated,
  onToast,
}: {
  articles: ArticleRecord[];
  onCreated: (list: ArticleRecord[], sno: number) => void;
  onToast: (msg: string) => void;
}) {
  const maxSno = Math.max(200, ...articles.map((a) => a.sno));
  const [sno, setSno] = useState(maxSno + 1);
  const [parentSno, setParentSno] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryLabel, setCategoryLabel] = useState("Yoga");
  const [excerpt, setExcerpt] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanSlug =
        slug.trim() ||
        title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "");
      const res = await fetch("/api/admin/topics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sno,
          parentSno,
          slug: cleanSlug,
          title,
          categoryLabel,
          excerpt: excerpt || `${title} — holistic overview.`,
          sections: [{ heading: title, paragraphs: [excerpt || "Article content."] }],
          isPublished: true,
        }),
      });
      const data = (await res.json()) as { articles?: ArticleRecord[]; error?: string };
      if (!res.ok || !data.articles) {
        onToast(data.error ?? "Unable to create topic.");
        return;
      }
      onCreated(data.articles, sno);
      onToast(`Created /topics/${cleanSlug}`);
    } catch {
      onToast("Network error.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="yn-panel grid grid-cols-1 gap-3 p-4 text-xs sm:grid-cols-6">
      <input
        type="number"
        required
        value={sno}
        onChange={(e) => setSno(Number(e.target.value))}
        placeholder="sno"
        className="yn-field px-2.5 py-2 text-xs"
      />
      <input
        type="text"
        required
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Topic title"
        className="yn-field px-2.5 py-2 text-xs sm:col-span-2"
      />
      <input
        type="text"
        value={slug}
        onChange={(e) => setSlug(e.target.value)}
        placeholder="url-slug"
        className="yn-field px-2.5 py-2 font-mono text-xs"
      />
      <select
        value={parentSno ?? ""}
        onChange={(e) => setParentSno(e.target.value ? Number(e.target.value) : null)}
        className="yn-field px-2.5 py-2 text-xs"
      >
        <option value="">Top-level topic</option>
        {articles
          .filter((a) => a.parentSno === null)
          .map((p) => (
            <option key={p.sno} value={p.sno}>
              Under {p.categoryLabel} (sno={p.sno})
            </option>
          ))}
      </select>
      <button
        type="submit"
        disabled={saving}
        className="rounded-lg px-3 py-2 font-medium"
        style={{
          background: "var(--yn-btn-primary-bg)",
          color: "var(--yn-btn-primary-text)",
        }}
      >
        {saving ? "Saving..." : "Create"}
      </button>
      <input
        type="text"
        value={categoryLabel}
        onChange={(e) => setCategoryLabel(e.target.value)}
        placeholder="Category label"
        className="yn-field px-2.5 py-2 text-xs sm:col-span-2"
      />
      <input
        type="text"
        value={excerpt}
        onChange={(e) => setExcerpt(e.target.value)}
        placeholder="Short excerpt"
        className="yn-field px-2.5 py-2 text-xs sm:col-span-4"
      />
    </form>
  );
}
