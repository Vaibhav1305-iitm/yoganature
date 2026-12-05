export interface CoverPreset {
  id: string;
  label: string;
  url: string;
  tone: string;
}

export function makeEditorialCover(
  bg1: string,
  bg2: string,
  accent: string,
  motif: "lotus" | "leaf" | "wave" | "sun"
): string {
  let art = "";
  if (motif === "lotus") {
    art = `<path d="M160 55 C175 80 185 100 160 120 C135 100 145 80 160 55 Z" fill="${accent}" opacity="0.55"/>
      <path d="M160 120 C132 115 110 95 118 72 C136 82 148 98 160 120 Z" fill="${accent}" opacity="0.38"/>
      <path d="M160 120 C188 115 210 95 202 72 C184 82 172 98 160 120 Z" fill="${accent}" opacity="0.38"/>
      <circle cx="160" cy="134" r="3" fill="${accent}" opacity="0.65"/>`;
  } else if (motif === "leaf") {
    art = `<path d="M118 128 C122 76 168 54 205 56 C198 106 168 128 118 128 Z" fill="${accent}" opacity="0.45"/>
      <path d="M118 128 Q158 92 205 56" stroke="${accent}" stroke-width="2" fill="none" opacity="0.7"/>`;
  } else if (motif === "wave") {
    art = `<path d="M40 112 Q100 76 160 108 T280 96" stroke="${accent}" stroke-width="2.5" fill="none" opacity="0.55"/>
      <path d="M40 128 Q100 92 160 124 T280 112" stroke="${accent}" stroke-width="2" fill="none" opacity="0.35"/>
      <circle cx="220" cy="64" r="18" fill="${accent}" opacity="0.35"/>`;
  } else {
    art = `<circle cx="160" cy="90" r="34" stroke="${accent}" stroke-width="2" fill="none" opacity="0.45"/>
      <circle cx="160" cy="90" r="20" fill="${accent}" opacity="0.3"/>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
    <rect width="320" height="180" fill="url(#g)"/>
    ${art}
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const COVER_PRESETS: CoverPreset[] = [
  {
    id: "yoga-lotus",
    label: "Yoga Studio",
    tone: "#3f4f44",
    url: makeEditorialCover("#2e3830", "#1d241f", "#eab308", "lotus"),
  },
  {
    id: "ayurveda-leaf",
    label: "Ayurvedic Herbs",
    tone: "#2c4a3e",
    url: makeEditorialCover("#21392d", "#13241c", "#34d399", "leaf"),
  },
  {
    id: "hydro-wave",
    label: "Hydrotherapy",
    tone: "#374151",
    url: makeEditorialCover("#1e3242", "#13202b", "#38bdf8", "wave"),
  },
  {
    id: "meditation-sun",
    label: "Meditation",
    tone: "#524438",
    url: makeEditorialCover("#3c3128", "#231c17", "#fbbf24", "sun"),
  },
];
