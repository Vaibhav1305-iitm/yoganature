import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { topicUpdateSchema } from "@/lib/admin-validation";
import { getAllArticlesForAdmin } from "@/lib/articles";
import { getDb } from "@/lib/db";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ sno: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { sno: snoParam } = await params;
  const sno = Number(snoParam);
  if (!Number.isInteger(sno) || sno <= 0) {
    return NextResponse.json({ error: "Invalid topic sno." }, { status: 400 });
  }

  const db = getDb();
  const existing = db.prepare("SELECT * FROM articles WHERE sno = ?").get(sno);
  if (!existing) {
    return NextResponse.json({ error: "Topic not found." }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = topicUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid topic update." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const oldSlug = String(existing.slug);
    const nextSlug = d.slug ?? oldSlug;

    if (nextSlug !== oldSlug) {
      const clash = db
        .prepare("SELECT id FROM articles WHERE slug = ? AND sno != ?")
        .get(nextSlug, sno);
      if (clash) {
        return NextResponse.json({ error: "That slug is already in use." }, { status: 409 });
      }
    }

    const now = new Date().toISOString();
    db.prepare(
      `UPDATE articles SET
        parent_sno = ?,
        slug = ?,
        title = ?,
        category_label = ?,
        excerpt = ?,
        theme_accent = ?,
        cover_image_url = ?,
        content_json = ?,
        sort_order = ?,
        is_published = ?,
        updated_at = ?
       WHERE sno = ?`
    ).run(
      d.parentSno !== undefined ? d.parentSno : existing.parent_sno,
      nextSlug,
      d.title ?? String(existing.title),
      d.categoryLabel ?? String(existing.category_label),
      d.excerpt ?? String(existing.excerpt),
      d.themeAccent ?? String(existing.theme_accent),
      d.coverImageUrl !== undefined ? d.coverImageUrl : String(existing.cover_image_url ?? ""),
      d.sections ? JSON.stringify(d.sections) : String(existing.content_json),
      d.sortOrder ?? Number(existing.sort_order),
      d.isPublished !== undefined ? (d.isPublished ? 1 : 0) : Number(existing.is_published),
      now,
      sno
    );

    revalidateTag("articles", { expire: 0 });
    revalidatePath(`/topics/${oldSlug}`);
    revalidatePath(`/topics/${nextSlug}`);
    revalidatePath("/topics/[slug]", "page");

    return NextResponse.json({ articles: getAllArticlesForAdmin() });
  } catch {
    return NextResponse.json({ error: "Unable to update topic." }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ sno: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { sno: snoParam } = await params;
  const sno = Number(snoParam);
  if (!Number.isInteger(sno) || sno <= 0) {
    return NextResponse.json({ error: "Invalid topic sno." }, { status: 400 });
  }

  const db = getDb();
  const existing = db.prepare("SELECT slug FROM articles WHERE sno = ?").get(sno) as
    | { slug: string }
    | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Topic not found." }, { status: 404 });
  }

  db.prepare("DELETE FROM articles WHERE sno = ?").run(sno);

  revalidateTag("articles", { expire: 0 });
  revalidatePath(`/topics/${existing.slug}`);
  revalidatePath("/topics/[slug]", "page");

  return NextResponse.json({ articles: getAllArticlesForAdmin() });
}
