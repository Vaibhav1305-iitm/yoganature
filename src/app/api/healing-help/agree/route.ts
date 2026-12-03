import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createTermsToken } from "@/lib/terms-token";

export async function POST() {
  const token = createTermsToken();
  const cookieStore = await cookies();

  cookieStore.set("yn_terms_agreed", token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 30, // 30 minutes
    secure: process.env.NODE_ENV === "production",
  });

  return NextResponse.json({ ok: true, redirectTo: "/healing-help/consult" });
}
