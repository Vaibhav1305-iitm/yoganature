"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X, Expand } from "lucide-react";
import { GALLERY_ITEMS } from "@/lib/showcase-data";

export function GalleryLightboxClient() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const active = activeIndex !== null ? GALLERY_ITEMS[activeIndex] : null;

  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {GALLERY_ITEMS.map((item, idx) => (
          <motion.button
            key={item.title}
            type="button"
            onClick={() => setActiveIndex(idx)}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: idx * 0.06 }}
            className="group relative overflow-hidden rounded-3xl border border-white/15 bg-white/[0.03] text-left transition-all hover:border-amber-400/50"
          >
            <div
              className={`flex h-52 flex-col justify-between bg-gradient-to-br ${item.gradient} p-6`}
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full border border-white/20 bg-black/30 px-3 py-1 font-mono text-[10px] text-amber-200 uppercase">
                  {item.category}
                </span>
                <Expand className="h-4 w-4 text-white/70 transition-transform group-hover:scale-110" />
              </div>

              <div>
                <h2 className="font-serif text-xl font-semibold text-white">
                  {item.title}
                </h2>
                <p className="mt-1 text-xs text-stone-200/85">{item.caption}</p>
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
              className={`relative w-full max-w-xl overflow-hidden rounded-3xl border border-amber-300/30 bg-gradient-to-br ${active.gradient} p-8 shadow-2xl`}
            >
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close lightbox"
                className="absolute top-4 right-4 rounded-full bg-black/40 p-2 text-white hover:bg-black/70"
              >
                <X className="h-4 w-4" />
              </button>
              <span className="font-mono text-xs text-amber-300 uppercase">
                {active.category}
              </span>
              <h3 className="mt-2 font-serif text-3xl font-semibold text-white">
                {active.title}
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-stone-100">
                {active.caption}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
