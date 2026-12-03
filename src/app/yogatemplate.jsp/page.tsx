import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { resolveLegacySnoUrl } from "@/lib/articles";

async function LegacyRedirector({
  searchParams,
}: {
  searchParams: Promise<{ sno?: string }>;
}) {
  await connection();
  const { sno } = await searchParams;
  const parsed = Number(sno);
  if (Number.isInteger(parsed) && parsed > 0) {
    const target = await resolveLegacySnoUrl(parsed);
    return redirect(target);
  }
  return redirect("/topics/yoga");
}

export default function LegacyYogaTemplateRedirect({
  searchParams,
}: {
  searchParams: Promise<{ sno?: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-24 text-center text-sm">Redirecting...</div>}>
      <LegacyRedirector searchParams={searchParams} />
    </Suspense>
  );
}
