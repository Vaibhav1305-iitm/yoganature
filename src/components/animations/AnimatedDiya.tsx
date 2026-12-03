"use client";

import React from "react";

interface AnimatedDiyaProps {
  size?: "sm" | "md" | "lg";
}

/** Modern SVG + CSS keyframe replacement for the 2005 flame.swf Flash animation. */
export function AnimatedDiya({ size = "md" }: AnimatedDiyaProps) {
  const dimensions =
    size === "sm"
      ? "w-14 h-16"
      : size === "lg"
        ? "w-32 h-36 sm:w-40 sm:h-44"
        : "w-24 h-28";

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${dimensions}`}
      aria-hidden="true"
    >
      {/* Ambient pulsing aura (like techfest palaceGlowPulse) */}
      <div className="animate-diya-glow absolute inset-0 rounded-full bg-amber-500/25 blur-2xl" />
      <div className="animate-diya-glow absolute top-1 h-1/2 w-1/2 rounded-full bg-yellow-300/30 blur-xl" />

      <svg
        viewBox="0 0 160 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 h-full w-full drop-shadow-[0_0_22px_rgba(245,158,11,0.45)]"
      >
        <defs>
          <radialGradient id="outerFlame" cx="50%" cy="65%" r="55%">
            <stop offset="0%" stopColor="#fff7cc" />
            <stop offset="40%" stopColor="#fbbf24" />
            <stop offset="80%" stopColor="#ea580c" />
            <stop offset="100%" stopColor="#9a3412" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="innerFlame" x1="80" y1="26" x2="80" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <linearGradient id="brassBowl" x1="30" y1="98" x2="130" y2="148" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fcd34d" />
            <stop offset="45%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
        </defs>

        {/* Animated outer + inner flame */}
        <g className="animate-flame">
          <path
            d="M80 14C80 14 108 50 108 76C108 91.5 95.5 103 80 103C64.5 103 52 91.5 52 76C52 50 80 14 80 14Z"
            fill="url(#outerFlame)"
          />
          <path
            d="M80 30C80 30 96 56 96 76C96 86 88.8 94 80 94C71.2 94 64 86 64 76C64 56 80 30 80 30Z"
            fill="url(#innerFlame)"
          />
        </g>

        {/* Wick */}
        <rect x="77.5" y="92" width="5" height="14" rx="2" fill="#451a03" />

        {/* Brass Diya Bowl */}
        <path
          d="M24 106C24 106 48 100 80 100C112 100 136 106 136 106C136 106 128 136 80 140C32 136 24 106 24 106Z"
          fill="url(#brassBowl)"
          stroke="#fde68a"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        <ellipse cx="80" cy="106" rx="52" ry="7" fill="#78350f" stroke="#fcd34d" strokeOpacity="0.4" />
        <ellipse cx="80" cy="107" rx="38" ry="4" fill="#b45309" opacity="0.65" />

        {/* Pedestal */}
        <path d="M62 138H98L108 154H52L62 138Z" fill="#92400e" />
        <rect x="44" y="154" width="72" height="8" rx="4" fill="#b45309" stroke="#fde68a" strokeOpacity="0.3" />
      </svg>
    </div>
  );
}
