import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";

const MAX_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_FOLDERS = new Set(["courses", "topics", "media", "instructors"]);

const MIME_TO_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") ?? "courses");
    const folder = ALLOWED_FOLDERS.has(folderRaw) ? folderRaw : "courses";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    if (file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image must be between 1 byte and 5 MB." },
        { status: 400 }
      );
    }

    const ext = MIME_TO_EXT[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Unsupported format. Please upload PNG, JPG, WebP, or GIF." },
        { status: 400 }
      );
    }

    const dir = path.join(process.cwd(), "data", "uploads", folder);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const filename = `${crypto.randomUUID()}.${ext}`;
    const targetPath = path.join(dir, filename);
    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(targetPath, buffer);

    return NextResponse.json(
      { url: `/api/uploads/${folder}/${filename}` },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Image upload failed." }, { status: 500 });
  }
}
