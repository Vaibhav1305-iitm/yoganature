import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "./db";

export interface MediaItemRecord {
  id: number;
  kind: "gallery" | "product";
  legacyId: string | null;
  sno: number | null;
  title: string;
  categoryOrTagline: string;
  description: string;
  highlights: string[];
  imageUrl: string;
  gradient: string;
  isPublished: boolean;
  sortOrder: number;
  updatedAt: string;
}

function mapMediaRow(row: Record<string, unknown>): MediaItemRecord {
  let highlights: string[] = [];
  try {
    highlights = JSON.parse(String(row.highlights_json ?? "[]")) as string[];
  } catch {
    highlights = [];
  }

  return {
    id: Number(row.id),
    kind: String(row.kind) as "gallery" | "product",
    legacyId: row.legacy_id === null ? null : String(row.legacy_id),
    sno: row.sno === null ? null : Number(row.sno),
    title: String(row.title),
    categoryOrTagline: String(row.category_or_tagline ?? ""),
    description: String(row.description ?? ""),
    highlights,
    imageUrl: String(row.image_url ?? ""),
    gradient: String(row.gradient ?? "from-stone-700 to-stone-900"),
    isPublished: Number(row.is_published ?? 1) === 1,
    sortOrder: Number(row.sort_order ?? 0),
    updatedAt: String(row.updated_at),
  };
}

export async function getPublishedGallery(): Promise<MediaItemRecord[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("media");
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM media_items WHERE kind = 'gallery' AND is_published = 1 ORDER BY sort_order ASC, id ASC")
    .all();
  return rows.map(mapMediaRow);
}

export async function getPublishedProducts(): Promise<MediaItemRecord[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("media");
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM media_items WHERE kind = 'product' AND is_published = 1 ORDER BY sort_order ASC, id ASC")
    .all();
  return rows.map(mapMediaRow);
}

export function getAllMediaItems(): MediaItemRecord[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM media_items ORDER BY kind ASC, sort_order ASC, id ASC")
    .all();
  return rows.map(mapMediaRow);
}
