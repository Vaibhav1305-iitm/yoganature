import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { mediaCreateSchema } from "@/lib/admin-validation";
import { getDb } from "@/lib/db";
import { getAllMediaItems } from "@/lib/media";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  return NextResponse.json({ items: getAllMediaItems() });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = mediaCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid media item." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const db = getDb();
    db.prepare(
      `INSERT INTO media_items (
        kind, legacy_id, sno, title, category_or_tagline, description, highlights_json,
        image_url, gradient, is_published, sort_order, updated_at
      ) VALUES (?, NULL, ?, ?, ?, ?, ?, ?, 'from-stone-700 to-stone-900', ?, ?, ?)`
    ).run(
      d.kind,
      d.kind === "gallery" ? 48 : 9,
      d.title,
      d.categoryOrTagline,
      d.description,
      JSON.stringify(d.highlights),
      d.imageUrl,
      d.isPublished ? 1 : 0,
      d.sortOrder,
      new Date().toISOString()
    );

    revalidateTag("media", { expire: 0 });
    revalidatePath("/gallery");
    revalidatePath("/products");

    return NextResponse.json({ items: getAllMediaItems() }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to add media item." }, { status: 500 });
  }
}
