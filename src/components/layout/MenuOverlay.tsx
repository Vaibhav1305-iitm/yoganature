"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ParticleCanvas } from "../animations/ParticleCanvas";
import { ArrowUpRight } from "lucide-react";

interface MenuOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

const OVERLAY_BANDS = [
  {
    index: "01",
    title: "THERAPIES & WISDOM",
    subtitle: "Yoga • Ayurveda • Naturopathy • Homeopathy • Research",
    links: [
      { label: "Yoga", href: "/topics/yoga" },
      { label: "Ayurveda", href: "/topics/ayurveda" },
      { label: "Naturopathy", href: "/topics/naturopathy" },
      { label: "Homeopathy", href: "/topics/homeopathy" },
      { label: "Other Therapies", href: "/topics/other-therapies" },
      { label: "Research", href: "/topics/research" },
    ],
  },
  {
    index: "02",
    title: "COURSES & SHOWCASE",
    subtitle: "21 Holistic Training Courses • Sacred Products • Gallery • Events",
    links: [
      { label: "21 Courses", href: "/courses" },
      { label: "Products", href: "/products" },
      { label: "Photo Gallery", href: "/gallery" },
      { label: "Events", href: "/topics/events" },
      { label: "Testimonials", href: "/testimonials" },
    ],
  },
  {
    index: "03",
    title: "HEALING HELP & COMMUNITY",
    subtitle: "2-Step Expert Consultation • Public Guestbook • Contact",
    links: [
      { label: "Healing Help", href: "/healing-help" },
      { label: "Guestbook", href: "/guestbook" },
      { label: "About Us", href: "/topics/about-us" },
      { label: "Contact Us", href: "/contact" },
      { label: "Disclaimer", href: "/topics/disclaimer" },
    ],
  },
];

/** Full-screen glassmorphic overlay with particle canvas and animated SVG dividers (iitmbs.org style). */
export function MenuOverlay({ isOpen, onClose }: MenuOverlayProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[#07060b]/90 px-6 pt-24 pb-10 backdrop-blur-xl sm:px-12 print:hidden"
        >
          <ParticleCanvas particleCount={55} className="absolute inset-0 h-full w-full opacity-70" />

          <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-2">
            {OVERLAY_BANDS.map((band, idx) => (
              <div key={band.index} className="group">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.08, duration: 0.4 }}
                  className="rounded-2xl px-4 py-6 transition-colors hover:bg-white/[0.05] sm:px-8"
                >
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                    <div>
                      <span className="font-mono text-xs tracking-widest text-amber-400">
                        {band.index}
                      </span>
                      <h2 className="mt-1 font-serif text-2xl font-semibold tracking-wide text-amber-50 sm:text-3xl">
                        {band.title}
                      </h2>
                      <p className="mt-1 text-xs text-stone-400">{band.subtitle}</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {band.links.map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={onClose}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-amber-100 transition-all hover:border-amber-400/60 hover:bg-amber-500/20 hover:text-amber-200"
                        >
                          <span>{link.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
                        </Link>
                      ))}
                    </div>
                  </div>
                </motion.div>

                {/* Animated SVG stroke divider (inspired by iitmbs.org's animated SVG dividers) */}
                {idx < OVERLAY_BANDS.length - 1 && (
                  <svg viewBox="0 0 1000 12" className="h-3 w-full" preserveAspectRatio="none">
                    <motion.path
                      d="M0 6 L320 6 L340 2 L360 10 L680 6 L700 4 L1000 6"
                      fill="none"
                      stroke="rgba(245, 158, 11, 0.35)"
                      strokeWidth="1.5"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.7, delay: 0.1 + idx * 0.1, ease: "easeOut" }}
                    />
                  </svg>
                )}
              </div>
            ))}
          </div>

          <div className="relative z-10 mx-auto mt-6 flex w-full max-w-5xl items-center justify-between border-t border-white/10 pt-4 text-xs text-stone-400">
            <span>YogaNature.net — Holistic Living Architecture</span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/20 px-4 py-1.5 font-mono text-xs text-amber-200 hover:bg-white/10"
            >
              CLOSE [ESC]
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
