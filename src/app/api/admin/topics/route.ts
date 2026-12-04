import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { topicCreateSchema } from "@/lib/admin-validation";
import { getAllArticlesForAdmin } from "@/lib/articles";
import { getDb } from "@/lib/db";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const articles = getAllArticlesForAdmin();
  return NextResponse.json({ articles });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = topicCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid topic article." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const db = getDb();

    const clash = db
      .prepare("SELECT id FROM articles WHERE sno = ? OR slug = ?")
      .get(d.sno, d.slug);
    if (clash) {
      return NextResponse.json(
        { error: "A topic with that sno or slug already exists." },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO articles (
        sno, parent_sno, slug, title, category_label, excerpt, theme_accent,
        cover_image_url, content_json, sort_order, is_published, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      d.sno,
      d.parentSno,
      d.slug,
      d.title,
      d.categoryLabel,
      d.excerpt,
      d.themeAccent,
      d.coverImageUrl,
      JSON.stringify(d.sections),
      d.sortOrder,
      d.isPublished ? 1 : 0,
      now
    );

    revalidateTag("articles", { expire: 0 });
    revalidatePath(`/topics/${d.slug}`);
    revalidatePath("/topics/[slug]", "page");

    return NextResponse.json({ articles: getAllArticlesForAdmin() }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create topic." }, { status: 500 });
  }
}
