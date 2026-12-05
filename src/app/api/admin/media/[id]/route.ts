import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { mediaUpdateSchema } from "@/lib/admin-validation";
import { getDb } from "@/lib/db";
import { getAllMediaItems } from "@/lib/media";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const mediaId = Number(id);
  if (!Number.isInteger(mediaId) || mediaId <= 0) {
    return NextResponse.json({ error: "Invalid media ID." }, { status: 400 });
  }

  const db = getDb();
  const existing = db.prepare("SELECT * FROM media_items WHERE id = ?").get(mediaId);
  if (!existing) {
    return NextResponse.json({ error: "Media item not found." }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = mediaUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid media update." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    db.prepare(
      `UPDATE media_items SET
        title = ?,
        category_or_tagline = ?,
        description = ?,
        highlights_json = ?,
        image_url = ?,
        is_published = ?,
        sort_order = ?,
        updated_at = ?
       WHERE id = ?`
    ).run(
      d.title ?? String(existing.title),
      d.categoryOrTagline ?? String(existing.category_or_tagline ?? ""),
      d.description ?? String(existing.description ?? ""),
      d.highlights ? JSON.stringify(d.highlights) : String(existing.highlights_json ?? "[]"),
      d.imageUrl !== undefined ? d.imageUrl : String(existing.image_url ?? ""),
      d.isPublished !== undefined ? (d.isPublished ? 1 : 0) : Number(existing.is_published ?? 1),
      d.sortOrder ?? Number(existing.sort_order ?? 0),
      new Date().toISOString(),
      mediaId
    );

    revalidateTag("media", { expire: 0 });
    revalidatePath("/gallery");
    revalidatePath("/products");

    return NextResponse.json({ items: getAllMediaItems() });
  } catch {
    return NextResponse.json({ error: "Unable to update media item." }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const mediaId = Number(id);
  if (!Number.isInteger(mediaId) || mediaId <= 0) {
    return NextResponse.json({ error: "Invalid media ID." }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM media_items WHERE id = ?").run(mediaId);

  revalidateTag("media", { expire: 0 });
  revalidatePath("/gallery");
  revalidatePath("/products");

  return NextResponse.json({ items: getAllMediaItems() });
}
