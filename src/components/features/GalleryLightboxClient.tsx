"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X, Expand } from "lucide-react";
import type { MediaItemRecord } from "@/lib/media";

export function GalleryLightboxClient({ items }: { items: MediaItemRecord[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const active = activeIndex !== null ? items[activeIndex] : null;

  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, idx) => (
          <motion.button
            key={item.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: Math.min(idx * 0.06, 0.25) }}
            className="group relative overflow-hidden rounded-3xl border border-white/15 bg-white/[0.03] text-left transition-all hover:border-amber-400/50"
          >
            <div
              className={`flex h-52 flex-col justify-between p-6 ${
                item.imageUrl ? "" : `bg-gradient-to-br ${item.gradient}`
              }`}
              style={
                item.imageUrl
                  ? {
                      backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.25), rgba(0,0,0,0.75)), url("${item.imageUrl}")`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }
                  : undefined
              }
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full border border-white/20 bg-black/45 px-3 py-1 font-mono text-[10px] text-amber-200 uppercase">
                  {item.categoryOrTagline}
                </span>
                <Expand className="h-4 w-4 text-white/80 transition-transform group-hover:scale-110" />
              </div>

              <div>
                <h2 className="font-serif text-xl font-semibold text-white">
                  {item.title}
                </h2>
                <p className="mt-1 text-xs text-stone-200/90">{item.description}</p>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full max-w-xl overflow-hidden rounded-3xl border border-amber-300/30 shadow-2xl ${
                active.imageUrl ? "bg-[#0e0c16]" : `bg-gradient-to-br ${active.gradient}`
              }`}
            >
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close lightbox"
                className="absolute top-4 right-4 z-10 rounded-full bg-black/50 p-2 text-white hover:bg-black/80"
              >
                <X className="h-4 w-4" />
              </button>

              {active.imageUrl && (
                <div
                  className="h-64 w-full border-b border-white/10"
                  style={{
                    backgroundImage: `url("${active.imageUrl}")`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                />
              )}

              <div className="p-8">
                <span className="font-mono text-xs text-amber-300 uppercase">
                  {active.categoryOrTagline}
                </span>
                <h3 className="mt-2 font-serif text-3xl font-semibold text-white">
                  {active.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-stone-100">
                  {active.description}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
