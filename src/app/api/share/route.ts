import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { shareSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = shareSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid share input." },
        { status: 400 }
      );
    }

    const { articleSno, senderName, senderEmail, recipientEmail, note } = parsed.data;
    const db = getDb();
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO share_logs (article_sno, sender_name, sender_email, recipient_email, note, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(articleSno, senderName, senderEmail, recipientEmail, note ?? "", now);

    return NextResponse.json(
      {
        ok: true,
        message: `Page link prepared and logged for ${recipientEmail}.`,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Unable to share page." }, { status: 500 });
  }
}
