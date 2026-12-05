import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "./db";

export interface ArticleSection {
  heading?: string;
  paragraphs: string[];
}

export interface ArticleRecord {
  id: number;
  sno: number;
  parentSno: number | null;
  slug: string;
  title: string;
  categoryLabel: string;
  excerpt: string;
  themeAccent: string;
  coverImageUrl: string;
  sections: ArticleSection[];
  sortOrder: number;
  isPublished: boolean;
  updatedAt: string;
}

function mapRow(row: Record<string, unknown>): ArticleRecord {
  return {
    id: Number(row.id),
    sno: Number(row.sno),
    parentSno: row.parent_sno === null ? null : Number(row.parent_sno),
    slug: String(row.slug),
    title: String(row.title),
    categoryLabel: String(row.category_label),
    excerpt: String(row.excerpt),
    themeAccent: String(row.theme_accent),
    coverImageUrl: String(row.cover_image_url ?? ""),
    sections: JSON.parse(String(row.content_json)) as ArticleSection[],
    sortOrder: Number(row.sort_order),
    isPublished: Number(row.is_published ?? 1) === 1,
    updatedAt: String(row.updated_at),
  };
}

/** Map legacy numeric sno IDs to modern routes, preserving old links. */
const SPECIAL_SNO_ROUTES: Record<number, string> = {
  9: "/products",
  50: "/products#rudraksha",
  51: "/products#books",
  114: "/products#yoga-cd",
  27: "/courses",
  28: "/healing-help",
  48: "/gallery",
  77: "/testimonials",
  132: "/contact",
  134: "/contact",
};

export async function getAllArticles(): Promise<ArticleRecord[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("articles");
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM articles WHERE is_published = 1 ORDER BY sort_order ASC")
    .all();
  return rows.map(mapRow);
}

export function getAllArticlesForAdmin(): ArticleRecord[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM articles ORDER BY sort_order ASC, sno ASC")
    .all();
  return rows.map(mapRow);
}

export async function getArticleBySlug(slug: string): Promise<ArticleRecord | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("articles");
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM articles WHERE slug = ? AND is_published = 1")
    .get(slug);
  return row ? mapRow(row) : null;
}

export async function getArticleFamily(article: ArticleRecord): Promise<{
  parent: ArticleRecord | null;
  siblingsAndChildren: ArticleRecord[];
}> {
  "use cache";
  cacheLife("hours");
  cacheTag("articles");
  const db = getDb();
  const rootSno = article.parentSno ?? article.sno;

  const parentRow = db
    .prepare("SELECT * FROM articles WHERE sno = ? AND is_published = 1")
    .get(rootSno);
  const childRows = db
    .prepare(
      "SELECT * FROM articles WHERE parent_sno = ? AND is_published = 1 ORDER BY sort_order ASC"
    )
    .all(rootSno);

  return {
    parent: parentRow ? mapRow(parentRow) : null,
    siblingsAndChildren: childRows.map(mapRow),
  };
}

export async function resolveLegacySnoUrl(sno: number): Promise<string> {
  if (SPECIAL_SNO_ROUTES[sno]) {
    return SPECIAL_SNO_ROUTES[sno];
  }
  const db = getDb();
  const row = db
    .prepare("SELECT slug FROM articles WHERE sno = ? AND is_published = 1")
    .get(sno) as { slug: string } | undefined;
  return row ? `/topics/${row.slug}` : "/";
}
