export interface CourseItem {
  number: number;
  title: string;
  category: "Ayurveda & Diet" | "Bodywork & Cure" | "Energy & Mind" | "Lifestyle & Arts";
  summary: string;
}

/** Exact 21 courses observed on yogatemplate.jsp?sno=27 */
export const COURSES: CourseItem[] = [
  { number: 1, title: "Nutrition and Dietetics", category: "Ayurveda & Diet", summary: "Foundations of balanced whole-food nourishment and digestive harmony." },
  { number: 2, title: "Massage and Panchakarma", category: "Bodywork & Cure", summary: "Traditional detoxification bodywork and therapeutic oil treatments." },
  { number: 3, title: "Ayurveda", category: "Ayurveda & Diet", summary: "Tridosha philosophy, Prakriti assessment, and preventive daily living." },
  { number: 4, title: "Ayurvedic Medicine Preparation", category: "Ayurveda & Diet", summary: "Classical preparation of herbal decoctions, churnas, and infused oils." },
  { number: 5, title: "Ayurvedic Concept of Diet & Nutrition", category: "Ayurveda & Diet", summary: "Eating according to season, Agni (digestive fire), and six tastes." },
  { number: 6, title: "Magnetotherapy", category: "Energy & Mind", summary: "Gentle biomagnetic support for circulation and localized recovery." },
  { number: 7, title: "Pyramid Energy Studies", category: "Energy & Mind", summary: "Sacred geometry principles in calm meditation and living spaces." },
  { number: 8, title: "Acupressure", category: "Bodywork & Cure", summary: "Meridian point stimulation for headache, fatigue, and stress relief." },
  { number: 9, title: "Hastamudra", category: "Energy & Mind", summary: "Yogic hand gestures for balancing five elements and pranic flow." },
  { number: 10, title: "Naturopathy", category: "Bodywork & Cure", summary: "Healing through water, earth, air, sunlight, and natural rest." },
  { number: 11, title: "Crystal Healing", category: "Energy & Mind", summary: "Contemplative stillness and vibrational stone placement practices." },
  { number: 12, title: "Biochemic (Twelve Tissue Salts)", category: "Bodywork & Cure", summary: "Schüssler cellular mineral salts supporting gentle tissue balance." },
  { number: 13, title: "Bach Flower Remedies", category: "Energy & Mind", summary: "Subtle botanical essences addressing emotional stress patterns." },
  { number: 14, title: "Homeopathy", category: "Bodywork & Cure", summary: "Constitutional case-taking and individualized micro-dose care." },
  { number: 15, title: "Herbal Medicine", category: "Ayurveda & Diet", summary: "Safe kitchen and garden herbs for everyday immunity and digestion." },
  { number: 16, title: "Aromatherapy", category: "Energy & Mind", summary: "Therapeutic essential oil blending for respiratory and mood support." },
  { number: 17, title: "Mud Therapy", category: "Bodywork & Cure", summary: "Cooling mineral-rich earth packs for inflammation and vitality." },
  { number: 18, title: "Yoga", category: "Energy & Mind", summary: "Asana alignment, Pranayama breathwork, and Patanjali philosophy." },
  { number: 19, title: "Tabla Playing (Indian Drums)", category: "Lifestyle & Arts", summary: "Rhythmic focus, meditative coordination, and classical percussion." },
  { number: 20, title: "Indian Cooking", category: "Lifestyle & Arts", summary: "Mindful sattvic spice pairing and wholesome home-cooked meals." },
  { number: 21, title: "Lifestyle Modification & Holistic Health", category: "Lifestyle & Arts", summary: "Integrating sleep, work, breath, and diet into sustainable habits." },
];

export interface ProductItem {
  id: string;
  sno: number;
  name: string;
  tagline: string;
  description: string;
  highlights: string[];
}

export const PRODUCTS: ProductItem[] = [
  {
    id: "rudraksha",
    sno: 50,
    name: "Sacred Rudraksha Beads",
    tagline: "Traditional meditation malas & single mukhi beads",
    description:
      "Authentic, naturally sourced Rudraksha beads traditionally worn during japa, Pranayama, and daily meditation for grounding.",
    highlights: ["Natural unpolished beads", "1 to 14 Mukhi varieties", "Care & wearing guide included"],
  },
  {
    id: "books",
    sno: 51,
    name: "Holistic Health & Yoga Books",
    tagline: "Practical guides on Naturopathy, Ayurveda & Yogic living",
    description:
      "Curated study texts covering Patanjali's Yoga Sutras, Ayurvedic dietetics, home remedies, and nature-cure principles.",
    highlights: ["Beginner & practitioner titles", "Illustrated asana references", "Dietary & herbal charts"],
  },
  {
    id: "yoga-cd",
    sno: 114,
    name: "Guided Yoga & Meditation Audio",
    tagline: "Breath-led relaxation & mantra sessions (originally Yoga CD)",
    description:
      "Step-by-step guided Pranayama, Yoga Nidra relaxation, and calming morning chants for home practice.",
    highlights: ["Guided Savasana & Yoga Nidra", "Pranayama pacing cues", "Ambient acoustic accompaniment"],
  },
];

export const TESTIMONIALS = [
  {
    name: "Janice Cleary",
    location: "Yoga Practitioner",
    quote:
      "Enjoyed reviewing your website—complete with all you've been sharing with me. Clear, clean, fresh, and informative.",
  },
  {
    name: "Val Stark",
    location: "Holistic Student",
    quote:
      "Thanks for everything, Sachin & Erika! This platform is a valuable tool to both broaden and deepen my daily practice.",
  },
  {
    name: "Dr. R. Deshmukh",
    location: "Preventive Care Advisor",
    quote:
      "Combining disciplined lifestyle education with Yoga and Naturopathy gives patients practical tools they can apply every single day.",
  },
];

export const GALLERY_ITEMS = [
  {
    title: "Sunrise Pranayama Circle",
    category: "Yoga Practice",
    caption: "Morning breath awareness and gentle spinal alignment at dawn.",
    gradient: "from-amber-500/40 via-orange-600/30 to-stone-900",
  },
  {
    title: "Ayurvedic Herbal Apothecary",
    category: "Ayurveda",
    caption: "Fresh botanical roots, spices, and classical herbal infusions.",
    gradient: "from-emerald-500/40 via-teal-700/30 to-stone-900",
  },
  {
    title: "Hydrotherapy & Nature Cure",
    category: "Naturopathy",
    caption: "Restorative water, steam, and natural mineral earth therapies.",
    gradient: "from-sky-500/40 via-cyan-700/30 to-stone-900",
  },
  {
    title: "Sattvic Culinary Workshop",
    category: "Indian Cooking",
    caption: "Preparing warm, seasonal plant-forward dishes with digestive spices.",
    gradient: "from-yellow-500/40 via-amber-700/30 to-stone-900",
  },
  {
    title: "Evening Diya Meditation",
    category: "Mindfulness",
    caption: "Trataka candle-gazing and quiet gratitude at dusk.",
    gradient: "from-rose-500/40 via-amber-700/30 to-stone-900",
  },
  {
    title: "Tabla & Nada Yoga",
    category: "Sound & Rhythm",
    caption: "Exploring meditative focus through classical Indian rhythm.",
    gradient: "from-violet-500/40 via-indigo-800/30 to-stone-900",
  },
];
