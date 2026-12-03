import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { HeartHandshake } from "lucide-react";
import { verifyTermsToken } from "@/lib/terms-token";
import { ConsultFormClient } from "@/components/features/ConsultFormClient";

async function VerifiedConsultGate() {
  const cookieStore = await cookies();
  const token = cookieStore.get("yn_terms_agreed")?.value;
  const verified = verifyTermsToken(token);

  if (!verified.valid) {
    redirect("/healing-help");
  }

  return (
    <div className="rounded-3xl border border-emerald-400/25 bg-white/[0.04] p-7 backdrop-blur-md sm:p-10">
      <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1 font-mono text-xs text-emerald-200">
        <HeartHandshake className="h-4 w-4" />
        <span>Step 2 of 2 • yogaConsulting</span>
      </div>
      <h1 className="font-serif text-3xl font-semibold text-amber-50">
        Ask Our Panel of Experts
      </h1>
      <p className="mt-2 text-sm text-stone-300">
        Your acceptance of the medical disclaimer is verified. Share your holistic wellness question below.
      </p>

      <ConsultFormClient />
    </div>
  );
}

/** Step 2 of Healing Help (preserves yogaConsulting.jsp protected by Agree=1). */
export default function HealingHelpConsultPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-28 pb-20 sm:px-8">
      <Suspense
        fallback={
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-sm text-stone-400">
            Verifying consultation terms...
          </div>
        }
      >
        <VerifiedConsultGate />
      </Suspense>
    </div>
  );
}
