"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowRight, Sparkles, BookOpen, HeartHandshake, Compass } from "lucide-react";
import { AnimatedDiya } from "./AnimatedDiya";
import { ParticleCanvas } from "./ParticleCanvas";

const PORTAL_CARDS = [
  {
    title: "Holistic Wisdom",
    subtitle: "Yoga, Ayurveda, Naturopathy & Homeopathy",
    description:
      "Read structured, distraction-free guides rooted in Patanjali's Yoga Sutras, Tridosha balance, and nature cure.",
    href: "/topics/yoga",
    cta: "Explore Topics",
    icon: BookOpen,
    tilt: "md:[transform:perspective(1100px)_rotateY(12deg)] md:hover:[transform:perspective(1100px)_rotateY(0deg)_translateY(-6px)]",
    glow: "from-amber-500/20 to-orange-600/5",
  },
  {
    title: "21 Holistic Courses",
    subtitle: "Panchakarma, Dietetics, Yoga, Mud Therapy & More",
    description:
      "Browse all 21 classical training tracks from Ayurvedic Nutrition and Acupressure to Tabla and Indian Cooking.",
    href: "/courses",
    cta: "View Courses",
    icon: Sparkles,
    tilt: "md:[transform:perspective(1100px)_translateZ(18px)] md:hover:[transform:perspective(1100px)_translateZ(24px)_translateY(-6px)]",
    glow: "from-emerald-500/20 to-teal-600/5",
  },
  {
    title: "Healing Help & Guestbook",
    subtitle: "Expert Guidance + Community Reflections",
    description:
      "Consult our Panel of Experts after reviewing the medical terms, or share your practice notes in the public Guestbook.",
    href: "/healing-help",
    cta: "Seek Guidance",
    icon: HeartHandshake,
    tilt: "md:[transform:perspective(1100px)_rotateY(-12deg)] md:hover:[transform:perspective(1100px)_rotateY(0deg)_translateY(-6px)]",
    glow: "from-sky-500/20 to-indigo-600/5",
  },
];

const QUICK_TOPICS = [
  { label: "Yoga", href: "/topics/yoga", tag: "sno=4" },
  { label: "Ayurveda", href: "/topics/ayurveda", tag: "sno=2" },
  { label: "Naturopathy", href: "/topics/naturopathy", tag: "sno=3" },
  { label: "Homeopathy", href: "/topics/homeopathy", tag: "sno=5" },
  { label: "Other Therapies", href: "/topics/other-therapies", tag: "sno=14" },
  { label: "Research", href: "/topics/research", tag: "sno=18" },
  { label: "Products", href: "/products", tag: "sno=9" },
  { label: "Photo Gallery", href: "/gallery", tag: "sno=48" },
  { label: "Testimonials", href: "/testimonials", tag: "sno=77" },
  { label: "Events", href: "/topics/events", tag: "sno=6" },
  { label: "Guestbook", href: "/guestbook", tag: "yogaguest" },
  { label: "Contact Us", href: "/contact", tag: "mailsend" },
];

export function ScrollHeroStage() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const [cardsInteractive, setCardsInteractive] = useState(false);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setCardsInteractive(latest >= 0.56);
  });

  // Mouse-driven parallax (techfest.org style)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 75, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 75, damping: 20 });

  const farX = useTransform(smoothX, [-0.5, 0.5], [-16, 16]);
  const farY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);
  const midX = useTransform(smoothX, [-0.5, 0.5], [-30, 30]);
  const midY = useTransform(smoothY, [-0.5, 0.5], [-18, 18]);
  const foreX = useTransform(smoothX, [-0.5, 0.5], [22, -22]);
  const foreY = useTransform(smoothY, [-0.5, 0.5], [14, -14]);

  // Scroll-choreographed phases (iitmbs.org + techfest.org hybrid)
  const titleScale = useTransform(scrollYProgress, [0, 0.28], [1, 0.58]);
  const titleY = useTransform(scrollYProgress, [0, 0.28], ["0vh", "-26vh"]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.55, 0.68], [1, 1, 0.12]);
  const scrollCueOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0]);
  const blurVeilOpacity = useTransform(scrollYProgress, [0, 0.22], [0.75, 0]);

  const diyaOpacity = useTransform(scrollYProgress, [0, 0.26, 0.45], [1, 0.8, 0.08]);
  const diyaScale = useTransform(scrollYProgress, [0, 0.35], [1, 1.3]);

  const mountainScale = useTransform(scrollYProgress, [0, 0.55, 1], [1, 1.14, 1.24]);
  const mountainOpacity = useTransform(scrollYProgress, [0, 0.65, 1], [0.85, 0.6, 0.35]);

  // Masked 4-line tagline (Phase 2)
  const taglineOpacity = useTransform(scrollYProgress, [0.16, 0.28, 0.52, 0.64], [0, 1, 1, 0]);
  const taglineY = useTransform(scrollYProgress, [0.16, 0.28, 0.64], [36, 0, -40]);
  const line1Y = useTransform(scrollYProgress, [0.18, 0.3], ["100%", "0%"]);
  const line2Y = useTransform(scrollYProgress, [0.22, 0.34], ["100%", "0%"]);
  const line3Y = useTransform(scrollYProgress, [0.26, 0.38], ["100%", "0%"]);
  const line4Y = useTransform(scrollYProgress, [0.3, 0.42], ["100%", "0%"]);

  // Phase 3: 3D glass cards & stats reveal
  const cardsOpacity = useTransform(scrollYProgress, [0.56, 0.72], [0, 1]);
  const cardsY = useTransform(scrollYProgress, [0.56, 0.74], [60, 0]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  return (
    <div className="relative bg-[#08070d] text-[#f6f1e7]">
      {/* Sticky Scroll-Driven Cinematic Stage */}
      <section
        ref={trackRef}
        onMouseMove={handleMouseMove}
        className={prefersReduced ? "relative min-h-screen pt-20" : "relative h-[320vh]"}
      >
        <div
          className={
            prefersReduced
              ? "relative flex min-h-screen w-full flex-col items-center justify-center gap-10 overflow-hidden px-4 py-12 sm:px-8"
              : "sticky top-0 h-screen w-full overflow-hidden"
          }
        >
          {/* Layer 0: Twilight Cosmic Sky + Ambient Glows */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 38%, rgba(245,158,11,0.24) 0%, rgba(120,53,15,0.14) 32%, rgba(8,7,13,0.98) 76%)",
            }}
          />
          <ParticleCanvas particleCount={42} className="absolute inset-0 h-full w-full opacity-65" />

          {/* Layer 1: Far Sacred Mandala / Sun Disc (Mouse Parallax) */}
          <motion.div
            style={prefersReduced ? undefined : { x: farX, y: farY }}
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            <svg
              viewBox="0 0 500 500"
              className="h-[460px] w-[460px] opacity-25 sm:h-[620px] sm:w-[620px]"
              fill="none"
            >
              <circle cx="250" cy="250" r="210" stroke="#fbbf24" strokeWidth="0.9" strokeDasharray="6 6" />
              <circle cx="250" cy="250" r="160" stroke="#f59e0b" strokeWidth="0.9" />
              <circle cx="250" cy="250" r="110" stroke="#34d399" strokeWidth="0.8" strokeDasharray="3 5" />
              <polygon
                points="250,45 425,355 75,355"
                stroke="#fcd34d"
                strokeWidth="0.8"
                opacity="0.55"
              />
              <polygon
                points="250,455 425,145 75,145"
                stroke="#fcd34d"
                strokeWidth="0.8"
                opacity="0.55"
              />
            </svg>
          </motion.div>

          {/* Layer 2: Midground Silhouette Mountains */}
          <motion.div
            style={
              prefersReduced
                ? undefined
                : { x: midX, y: midY, scale: mountainScale, opacity: mountainOpacity }
            }
            className="pointer-events-none absolute inset-x-0 bottom-0"
          >
            <svg
              viewBox="0 0 1440 420"
              preserveAspectRatio="none"
              className="h-[38vh] w-full sm:h-[46vh]"
              fill="none"
            >
              <path
                d="M0 320L180 210L340 275L540 140L720 230L920 120L1140 250L1310 175L1440 245V420H0V320Z"
                fill="url(#mtnBack)"
              />
              <path
                d="M0 360L220 265L440 330L660 225L860 315L1080 235L1280 320L1440 270V420H0V360Z"
                fill="#0b0912"
                opacity="0.95"
              />
              <defs>
                <linearGradient id="mtnBack" x1="720" y1="120" x2="720" y2="420" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#2c1810" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#08070d" stopOpacity="0.98" />
                </linearGradient>
              </defs>
            </svg>
          </motion.div>

          {/* Radial Mist Veil (opens on initial scroll) */}
          {!prefersReduced && (
            <motion.div
              style={{ opacity: blurVeilOpacity }}
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
            >
              <div
                className="h-full w-full"
                style={{
                  background:
                    "radial-gradient(circle at 50% 48%, transparent 22%, rgba(8,7,13,0.6) 80%)",
                }}
              />
            </motion.div>
          )}

          {/* PHASE 1 LAYER (Absolutely centered so Phase 3 never pushes it off-screen) */}
          <div
            className={
              prefersReduced
                ? "relative z-20 flex flex-col items-center text-center"
                : "pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-4 text-center"
            }
          >
            <motion.div
              style={
                prefersReduced
                  ? undefined
                  : { x: foreX, y: foreY, opacity: diyaOpacity, scale: diyaScale }
              }
              className="mb-3"
            >
              <AnimatedDiya size="lg" />
            </motion.div>

            <motion.div
              style={
                prefersReduced
                  ? undefined
                  : { scale: titleScale, y: titleY, opacity: titleOpacity }
              }
            >
              <p className="mb-2 font-mono text-xs tracking-[0.35em] text-amber-300/90 uppercase">
                Holistic Living • Since 2003
              </p>
              <h1 className="font-serif text-4xl font-semibold tracking-[0.14em] text-amber-50 sm:text-6xl md:text-7xl">
                YOGANATURE
              </h1>
            </motion.div>
          </div>

          {/* Scroll-to-Explore Bobbing Indicator */}
          {!prefersReduced && (
            <motion.div
              style={{ opacity: scrollCueOpacity }}
              className="pointer-events-none absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-3"
            >
              <span className="animate-pulse font-mono text-[11px] tracking-[0.32em] text-amber-200/85 uppercase">
                Scroll to Explore
              </span>
              <div className="animate-float-slow h-10 w-[2px] bg-gradient-to-b from-amber-400 to-transparent" />
            </motion.div>
          )}

          {/* PHASE 2 LAYER: Masked Line-by-Line Philosophy Text */}
          <motion.div
            style={
              prefersReduced
                ? { opacity: 1 }
                : { opacity: taglineOpacity, y: taglineY }
            }
            className={
              prefersReduced
                ? "relative z-20 mx-auto max-w-3xl text-center"
                : "pointer-events-none absolute inset-0 z-20 mx-auto flex max-w-3xl items-center justify-center px-4 text-center"
            }
          >
            <div className="space-y-2 text-2xl font-light tracking-tight text-amber-50 sm:text-4xl md:text-5xl">
              <div className="overflow-hidden">
                <motion.p style={prefersReduced ? undefined : { y: line1Y }}>
                  Peace above everything else.
                </motion.p>
              </div>
              <div className="overflow-hidden">
                <motion.p style={prefersReduced ? undefined : { y: line2Y }} className="text-amber-300">
                  Yoga, Ayurveda &amp; Naturopathy,
                </motion.p>
              </div>
              <div className="overflow-hidden">
                <motion.p style={prefersReduced ? undefined : { y: line3Y }}>
                  good health is earned daily —
                </motion.p>
              </div>
              <div className="overflow-hidden">
                <motion.p
                  style={prefersReduced ? undefined : { y: line4Y }}
                  className="text-emerald-300/90"
                >
                  never bought across a counter.
                </motion.p>
              </div>
            </div>
          </motion.div>

          {/* PHASE 3 LAYER: 3D-Angled Glassmorphic Portal Cards */}
          <motion.div
            style={prefersReduced ? undefined : { opacity: cardsOpacity, y: cardsY }}
            className={
              prefersReduced
                ? "relative z-30 mx-auto w-full max-w-6xl"
                : `absolute inset-0 z-30 mx-auto flex w-full max-w-6xl flex-col items-center justify-center px-4 pt-14 sm:px-8 ${
                    cardsInteractive ? "pointer-events-auto" : "pointer-events-none"
                  }`
            }
          >
            <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
              {PORTAL_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={card.title}
                    href={card.href}
                    className={`group relative flex flex-col justify-between rounded-2xl border border-amber-200/20 bg-white/[0.06] p-6 backdrop-blur-md transition-all duration-500 hover:border-amber-400/50 hover:bg-white/[0.1] ${card.tilt}`}
                  >
                    <div
                      className={`pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br ${card.glow} opacity-60 transition-opacity group-hover:opacity-100`}
                    />
                    <div className="relative z-10">
                      <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-amber-300/30 bg-amber-500/10 text-amber-300">
                        <Icon className="h-5 w-5" />
                      </div>
                      <p className="font-mono text-[11px] tracking-wider text-amber-300/80 uppercase">
                        {card.subtitle}
                      </p>
                      <h2 className="mt-1.5 text-xl font-semibold text-amber-50">
                        {card.title}
                      </h2>
                      <p className="mt-2.5 text-sm leading-relaxed text-stone-300">
                        {card.description}
                      </p>
                    </div>

                    <div className="relative z-10 mt-6">
                      <div className="inline-flex items-center gap-2 text-sm font-medium text-amber-300 transition-colors group-hover:text-amber-200">
                        <span>{card.cta}</span>
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                      </div>
                      <div className="mt-2 h-[2px] w-0 bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-500 group-hover:w-full" />
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Stats & Primary CTA Bar */}
            <div className="mt-6 flex w-full flex-col items-center justify-between gap-4 rounded-2xl border border-white/10 bg-black/45 px-6 py-4 backdrop-blur-md sm:flex-row">
              <div className="grid grid-cols-2 gap-6 text-center sm:flex sm:gap-10 sm:text-left">
                <div>
                  <p className="font-mono text-lg font-bold text-amber-300">21</p>
                  <p className="text-[11px] tracking-wider text-stone-400 uppercase">Courses</p>
                </div>
                <div>
                  <p className="font-mono text-lg font-bold text-emerald-300">6+</p>
                  <p className="text-[11px] tracking-wider text-stone-400 uppercase">Therapies</p>
                </div>
                <div>
                  <p className="font-mono text-lg font-bold text-sky-300">2-Step</p>
                  <p className="text-[11px] tracking-wider text-stone-400 uppercase">Healing Help</p>
                </div>
                <div>
                  <p className="font-mono text-lg font-bold text-amber-200">2003</p>
                  <p className="text-[11px] tracking-wider text-stone-400 uppercase">Original Era</p>
                </div>
              </div>

              <Link
                href="/topics/yoga"
                className="group inline-flex items-center gap-3 rounded-full border border-amber-400/50 bg-amber-500/15 px-6 py-2.5 text-sm font-semibold text-amber-200 transition-all hover:bg-amber-500/25"
              >
                <span>GET STARTED</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Complete Portal Directory (1-Click Access to Every Legacy Chunk) */}
      <section className="relative z-10 mx-auto max-w-6xl px-4 py-20 sm:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-amber-300 uppercase">
              <Compass className="h-4 w-4" />
              <span>Full Site Map</span>
            </div>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-amber-50">
              Every Section of YogaNature.net
            </h2>
          </div>
          <p className="max-w-md text-sm text-stone-400">
            All original 2005 sections preserved—upgraded from table-sliced GIFs into responsive routes.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {QUICK_TOPICS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5 transition-all hover:border-amber-400/40 hover:bg-white/[0.07]"
            >
              <div>
                <p className="text-sm font-medium text-amber-50 group-hover:text-amber-300">
                  {item.label}
                </p>
                <p className="font-mono text-[10px] text-stone-500">{item.tag}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-stone-500 transition-transform group-hover:translate-x-1 group-hover:text-amber-300" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
