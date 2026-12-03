import { ShieldAlert } from "lucide-react";
import { HealingGateButtons } from "@/components/features/HealingGateButtons";
import { MaskedTextReveal } from "@/components/animations/MaskedTextReveal";

/** Step 1 of 2-step Healing Help gate (preserves yogatemplate.jsp?sno=28). */
export default function HealingHelpTermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-28 pb-20 sm:px-8">
      <div className="rounded-3xl border border-amber-300/25 bg-white/[0.04] p-7 backdrop-blur-md sm:p-10">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-rose-400/30 bg-rose-500/10 px-3.5 py-1 font-mono text-xs text-rose-200">
          <ShieldAlert className="h-4 w-4" />
          <span>Step 1 of 2 • Terms &amp; Conditions (sno=28)</span>
        </div>

        <MaskedTextReveal
          lines={["Healing Help — Medical Disclaimer"]}
          lineClassName="font-serif text-3xl font-semibold text-amber-50 sm:text-4xl"
        />

        <div className="mt-6 space-y-4 text-sm leading-7 text-stone-200">
          <p>
            This service is <strong>not a substitute for professional medical advice</strong>.
            Please consult your qualified physician and follow their advice for any medical condition.
          </p>
          <p>
            Our effort is to offer a helping holistic hand based on time-tested approaches to natural
            well-being offered by our Panel of Experts across Yoga, Ayurveda, Naturopathy, and Homeopathy.
          </p>
          <p>
            Please send your questions only after reviewing these terms thoroughly. When you click
            <strong> Agree</strong>, it is confirmed that you accept these conditions.
          </p>
          <p className="text-stone-400">
            YogaNature.net assumes no liability or responsibility for injury or damage arising from
            the use of any information, instruction, or holistic suggestion provided through this site.
          </p>
        </div>

        <HealingGateButtons />
      </div>
    </div>
  );
}
