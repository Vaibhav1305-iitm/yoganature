import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { verifyTermsToken } from "@/lib/terms-token";
import { consultationSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("yn_terms_agreed")?.value;
    const verified = verifyTermsToken(token);

    if (!verified.valid || !verified.agreedAt) {
      return NextResponse.json(
        { error: "Please accept the Healing Help Terms & Conditions first." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = consultationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid consultation request." },
        { status: 400 }
      );
    }

    const { name, email, topic, question } = parsed.data;
    const db = getDb();
    const now = new Date().toISOString();

    const result = db
      .prepare(
        `INSERT INTO consultations (name, email, topic, question, terms_agreed_at, status, created_at)
         VALUES (?, ?, ?, ?, ?, 'pending', ?)`
      )
      .run(name, email, topic, question, verified.agreedAt, now);

    return NextResponse.json(
      {
        ok: true,
        consultationId: Number(result.lastInsertRowid),
        message: "Your wellness question has been logged for our Panel of Experts.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Unable to submit consultation." }, { status: 500 });
  }
}
