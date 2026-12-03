import Link from "next/link";
import { Mail, Sparkles } from "lucide-react";
import { ContactFormClient } from "@/components/features/ContactFormClient";
import { MaskedTextReveal } from "@/components/animations/MaskedTextReveal";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-28 pb-20 sm:px-8">
      <div className="mb-10">
        <p className="font-mono text-xs tracking-widest text-amber-300 uppercase">
          Connect • mailsend &amp; sno=134
        </p>
        <MaskedTextReveal
          lines={["Contact YogaNature.net"]}
          lineClassName="mt-2 font-serif text-3xl font-semibold text-amber-50 sm:text-5xl"
        />
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="space-y-4 md:col-span-5">
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-amber-300/30 bg-amber-500/10 text-amber-300">
              <Mail className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-semibold text-amber-50">General Inquiries</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-300">
              Reach out for holistic training courses, Rudraksha &amp; book requests, or community workshops.
            </p>
          </div>

          <div className="rounded-3xl border border-emerald-400/20 bg-emerald-500/[0.06] p-6">
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-300/30 bg-emerald-500/15 text-emerald-300">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-semibold text-emerald-100">Health Consultation?</h2>
            <p className="mt-2 text-xs leading-relaxed text-stone-300">
              Health-related questions follow our 2-step Healing Help terms agreement flow.
            </p>
            <Link
              href="/healing-help"
              className="mt-3 inline-block text-xs font-semibold text-amber-300 hover:underline"
            >
              Go to Healing Help →
            </Link>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-md sm:p-8 md:col-span-7">
          <ContactFormClient />
        </div>
      </div>
    </div>
  );
}
