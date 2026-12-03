import { MaskedTextReveal } from "@/components/animations/MaskedTextReveal";
import { GalleryLightboxClient } from "@/components/features/GalleryLightboxClient";

export default function GalleryPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-8">
      <div className="mb-10">
        <p className="font-mono text-xs tracking-widest text-amber-300 uppercase">
          Visual Archive • sno=48
        </p>
        <MaskedTextReveal
          lines={["Photo Gallery"]}
          lineClassName="mt-2 font-serif text-3xl font-semibold text-amber-50 sm:text-5xl"
        />
        <p className="mt-3 max-w-2xl text-sm text-stone-300">
          Snapshots of holistic therapies, yoga mornings, herbal preparations, and community camps. Click any card to inspect.
        </p>
      </div>

      <GalleryLightboxClient />
    </div>
  );
}
