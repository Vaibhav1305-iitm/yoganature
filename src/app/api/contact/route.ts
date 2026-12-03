import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { contactSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid contact form input." },
        { status: 400 }
      );
    }

    const { name, email, message } = parsed.data;
    const db = getDb();
    const now = new Date().toISOString();

    db.prepare(
      "INSERT INTO contact_messages (name, email, message, created_at) VALUES (?, ?, ?, ?)"
    ).run(name, email, message, now);

    return NextResponse.json(
      { ok: true, message: "Thank you for reaching out. Your message has been saved." },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Unable to send contact message." }, { status: 500 });
  }
}
