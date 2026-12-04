import { Suspense } from "react";
import { getPublishedGallery } from "@/lib/media";
import { GalleryLightboxClient } from "@/components/features/GalleryLightboxClient";

async function GalleryGrid() {
  const items = await getPublishedGallery();
  return <GalleryLightboxClient items={items} />;
}

export default function GalleryPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-8">
      <div className="mb-10">
        <p className="font-mono text-xs tracking-widest text-amber-300 uppercase">
          Visual Archive • sno=48
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-amber-50 sm:text-5xl">
          Photo Gallery
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-stone-300">
          Snapshots of holistic therapies, yoga mornings, herbal preparations, and community camps. Click any card to inspect.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-sm text-stone-400">
            Loading gallery...
          </div>
        }
      >
        <GalleryGrid />
      </Suspense>
    </div>
  );
}
