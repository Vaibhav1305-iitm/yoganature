import type { DatabaseSync } from "node:sqlite";

export interface SeedArticle {
  sno: number;
  parentSno: number | null;
  slug: string;
  title: string;
  categoryLabel: string;
  excerpt: string;
  themeAccent: string;
  sections: { heading?: string; paragraphs: string[] }[];
  sortOrder: number;
}

export const SEED_ARTICLES: SeedArticle[] = [
  {
    sno: 4,
    parentSno: null,
    slug: "yoga",
    title: "Yoga — Union of Body, Mind & Breath",
    categoryLabel: "Yoga",
    excerpt:
      "Classical Ashtanga Yoga principles, daily asana discipline, and overcoming inner obstacles on the yogic path.",
    themeAccent: "#d97706",
    sortOrder: 1,
    sections: [
      {
        heading: "The Living Science of Yoga",
        paragraphs: [
          "Yoga is not merely physical stretching; it is a holistic discipline uniting breath (Pranayama), posture (Asana), ethical balance (Yama & Niyama), and meditative clarity (Dhyana).",
          "In YogaNature.net's approach, yoga restores harmony between the nervous system, digestion, and mental calmness before disease can take root.",
        ],
      },
      {
        heading: "Daily Foundations",
        paragraphs: [
          "Begin with gentle spine mobilization, mindful diaphragmatic breathing, and moderation in daily diet, sleep, work, and recreation.",
          "Explore the sub-topic in the sidebar to study Patanjali's nine classic obstacles in the path of Yoga.",
        ],
      },
    ],
  },
  {
    sno: 70,
    parentSno: 4,
    slug: "obstacles-in-yoga",
    title: "Obstacles in the Path of Yoga",
    categoryLabel: "Yoga",
    excerpt:
      "Patanjali's Yoga Sutras (1.30) categorize the nine Antarayas (intruders) and Gita 6.16–17 guidance on moderation.",
    themeAccent: "#d97706",
    sortOrder: 2,
    sections: [
      {
        heading: "Two Groups According to Patanjali's Yoga Sutras",
        paragraphs: [
          "1. ANTARAYAS — Intruders to the path of Yoga.",
          "2. VIKSEPASAHABHUVAH — Conditions co-existing with mental distraction.",
        ],
      },
      {
        heading: "The Nine Antarayas (Yoga Sutras 1.30)",
        paragraphs: [
          "1. Vyadhi (physical disease) • 2. Styana (mental laziness) • 3. Samshaya (doubt) • 4. Pramada (heedlessness) • 5. Alasya (physical laziness)",
          "6. Avirati (absence of dispassion) • 7. Bhrantidarshana (false perception) • 8. Alabdha-bhumikatva (non-attainment of yogic states) • 9. Anavasthitatva (slipping away from attained states).",
        ],
      },
      {
        heading: "1. Vyadhi (Physical Disease) & Moderation",
        paragraphs: [
          "Ayurveda looks at physical disease as an imbalance of three doshas — Vata (wind), Pitta (bile), and Kapha (phlegm). Because a disturbed body unsettles the mind, restoring health through diet, sanitation, and asanas is essential.",
          "In the Bhagavad Gita (6.16–17), Lord Krishna advises moderation in Eating, Sleeping, Recreation, and Work—overindulgence in any of these draws you away from yogic balance.",
        ],
      },
    ],
  },
  {
    sno: 2,
    parentSno: null,
    slug: "ayurveda",
    title: "Ayurveda — The Vedic Science of Life",
    categoryLabel: "Ayurveda",
    excerpt:
      "Understanding Vata, Pitta, and Kapha doshas, digestive fire (Agni), and seasonal alignment for preventive health.",
    themeAccent: "#059669",
    sortOrder: 3,
    sections: [
      {
        heading: "Holistic Balance of Doshas",
        paragraphs: [
          "Ayurveda ('Knowledge of Life') views every individual as a unique constitution (Prakriti) governed by Vata, Pitta, and Kapha.",
          "Rather than suppressing isolated symptoms, Ayurveda strengthens digestion (Agni), clears toxins (Ama), and aligns daily routines with nature.",
        ],
      },
    ],
  },
  {
    sno: 19,
    parentSno: 2,
    slug: "concept-of-health-ayurveda",
    title: "Concept of Health in Ayurveda",
    categoryLabel: "Ayurveda",
    excerpt:
      "Sama-dosha, Sama-agni, and serene senses (Prasannatmendriya-manah) define true health in classical Ayurveda.",
    themeAccent: "#059669",
    sortOrder: 4,
    sections: [
      {
        heading: "What Makes a Person Truly Healthy?",
        paragraphs: [
          "Classical Ayurveda defines health not merely as the absence of pain, but as balanced doshas, steady digestive fire, healthy tissue nourishment, unobstructed elimination, and a peaceful, joyful mind.",
          "Preventive care rests on Dinacharya (daily routine), Ritucharya (seasonal routine), and wholesome fresh food.",
        ],
      },
    ],
  },
  {
    sno: 20,
    parentSno: 2,
    slug: "concept-of-sex-ayurveda",
    title: "Concept of Vitality & Brahmacharya in Ayurveda",
    categoryLabel: "Ayurveda",
    excerpt:
      "Ojas, Shukra Dhatu, and mindful preservation of vital energy in classical Ayurvedic lifestyle teachings.",
    themeAccent: "#059669",
    sortOrder: 5,
    sections: [
      {
        heading: "Vitality (Ojas) and Balanced Living",
        paragraphs: [
          "Ayurveda places disciplined vitality alongside nourishment (Ahara) and restorative sleep (Nidra) as the three pillars of life (Trayopastambha).",
          "Moderation, respectful partnership, and seasonal awareness preserve Ojas—the subtle essence supporting immunity, clarity, and longevity.",
        ],
      },
    ],
  },
  {
    sno: 3,
    parentSno: null,
    slug: "naturopathy",
    title: "Naturopathy — Healing Through Natural Laws",
    categoryLabel: "Naturopathy",
    excerpt:
      "Stimulating the body's self-healing power through earth, water, air, sunlight, and natural nutrition.",
    themeAccent: "#0284c7",
    sortOrder: 6,
    sections: [
      {
        heading: "Nature Cure Principles",
        paragraphs: [
          "Naturopathy treats the whole person—never just a localized symptom—by removing chemical, physical, and mental obstructions that block normal organ harmony.",
          "Explore Hydrotherapy, Steam Bath, Sauna Bath, and Massage in the sidebar.",
        ],
      },
    ],
  },
  {
    sno: 21,
    parentSno: 3,
    slug: "hydrotherapy-jacuzzi",
    title: "Hydrotherapy — Jacuzzi & Water Cure",
    categoryLabel: "Naturopathy",
    excerpt:
      "Therapeutic temperature contrast and gentle hydro-massage to boost circulation and release muscular tension.",
    themeAccent: "#0284c7",
    sortOrder: 7,
    sections: [
      {
        heading: "Therapeutic Power of Water",
        paragraphs: [
          "Hydrotherapy uses controlled water temperature and pressure to stimulate blood flow, soothe sore joints, and calm autonomic stress.",
        ],
      },
    ],
  },
  {
    sno: 22,
    parentSno: 3,
    slug: "steam-bath",
    title: "Steam Bath Therapy",
    categoryLabel: "Naturopathy",
    excerpt:
      "Moist heat detoxification to open pores, clear respiratory passages, and relax deep muscular stiffness.",
    themeAccent: "#0284c7",
    sortOrder: 8,
    sections: [
      {
        heading: "Moist Heat & Detoxification",
        paragraphs: [
          "A controlled herbal steam bath induces gentle perspiration, supporting lymphatic circulation and easing bronchial congestion when paired with proper hydration.",
        ],
      },
    ],
  },
  {
    sno: 23,
    parentSno: 3,
    slug: "sauna-bath",
    title: "Sauna Bath Therapy",
    categoryLabel: "Naturopathy",
    excerpt:
      "Dry radiant warmth for cardiovascular conditioning, deep relaxation, and metabolic rejuvenation.",
    themeAccent: "#0284c7",
    sortOrder: 9,
    sections: [
      {
        heading: "Dry Heat Conditioning",
        paragraphs: [
          "Sauna sessions alternate gentle dry heat with cooling rest periods to improve peripheral circulation and promote restful sleep.",
        ],
      },
    ],
  },
  {
    sno: 24,
    parentSno: 3,
    slug: "massage",
    title: "Therapeutic Massage (Abhyanga & Nature Massage)",
    categoryLabel: "Naturopathy",
    excerpt:
      "Targeted rhythmic bodywork to release neuromuscular knots, nourish skin, and restore pranic flow.",
    themeAccent: "#0284c7",
    sortOrder: 10,
    sections: [
      {
        heading: "Restorative Touch",
        paragraphs: [
          "Therapeutic massage enhances venous return, calms Vata-aggravated tension, and prepares the body for deeper yogic relaxation.",
        ],
      },
    ],
  },
  {
    sno: 5,
    parentSno: null,
    slug: "homeopathy",
    title: "Homeopathy — Gentle Individualized Remedies",
    categoryLabel: "Homeopathy",
    excerpt:
      "Non-toxic micro-dose remedies matched to each person's physical and emotional constitution.",
    themeAccent: "#7c3aed",
    sortOrder: 11,
    sections: [
      {
        heading: "Similia Similibus Curentur",
        paragraphs: [
          "Homeopathy selects safe, diluted remedies based on the total symptom picture—mental, emotional, and physical—to nudge the body's own vital force toward recovery.",
        ],
      },
    ],
  },
  {
    sno: 14,
    parentSno: null,
    slug: "other-therapies",
    title: "Other Holistic Therapies",
    categoryLabel: "Other Therapies",
    excerpt:
      "Complementary modalities including Aromatherapy, Acupressure, Mud Therapy, and Magnetotherapy.",
    themeAccent: "#db2777",
    sortOrder: 12,
    sections: [
      {
        heading: "Integrating Gentle Modalities",
        paragraphs: [
          "No single system stands alone. Complementary therapies such as Aromatherapy, Mud Therapy, and Acupressure support recovery alongside core Yoga and Naturopathy habits.",
        ],
      },
    ],
  },
  {
    sno: 25,
    parentSno: 14,
    slug: "aromatherapy",
    title: "Aromatherapy",
    categoryLabel: "Other Therapies",
    excerpt:
      "Pure botanical essential oils to uplift mood, ease nervous exhaustion, and support respiratory clarity.",
    themeAccent: "#db2777",
    sortOrder: 13,
    sections: [
      {
        heading: "Botanical Essence Healing",
        paragraphs: [
          "Aromatherapy harnesses steam-distilled plant essences via diffusion or diluted topical application to calm anxiety and support deeper breathing.",
        ],
      },
    ],
  },
  {
    sno: 18,
    parentSno: null,
    slug: "research",
    title: "Holistic Health Research",
    categoryLabel: "Research",
    excerpt:
      "Clinical observations combining modern diagnostics with Yoga, Naturopathy, and lifestyle modification.",
    themeAccent: "#0d9488",
    sortOrder: 14,
    sections: [
      {
        heading: "Bridging Modern Diagnostics & Ancient Wisdom",
        paragraphs: [
          "YogaNature advocates accurate modern diagnostic evaluation followed by safe, non-suppressive lifestyle and natural interventions.",
        ],
      },
    ],
  },
  {
    sno: 26,
    parentSno: 18,
    slug: "heart-disease",
    title: "Heart Disease & Yogic Lifestyle",
    categoryLabel: "Research",
    excerpt:
      "Stress reduction, whole-food nutrition, and gentle Pranayama in supporting cardiovascular resilience.",
    themeAccent: "#0d9488",
    sortOrder: 15,
    sections: [
      {
        heading: "Calm Mind, Resilient Heart",
        paragraphs: [
          "Chronic stress, processed diets, and sedentary routines drive cardiovascular risk. Gentle yoga, meditation, and plant-rich nutrition help regulate blood pressure and autonomic balance.",
        ],
      },
    ],
  },
  {
    sno: 13,
    parentSno: null,
    slug: "about-us",
    title: "About YogaNature.net",
    categoryLabel: "About Us",
    excerpt:
      "Good health is earned through natural living—not bought across a chemist's counter.",
    themeAccent: "#ea580c",
    sortOrder: 16,
    sections: [
      {
        heading: "Why Peace & Natural Living Matter",
        paragraphs: [
          "An old man once asked his son to list everything essential for life. The son listed money, house, car, and job. The father drew a line above them and wrote one word in bold: PEACE.",
          "In chasing status and speed, we drift away from nature and our own digestion. Rather than 'popping a pill' for every small ailment, YogaNature helps everyday people earn lasting health through nutrition, exercise, rest, and holistic awareness.",
        ],
      },
    ],
  },
  {
    sno: 30,
    parentSno: 13,
    slug: "panel-of-experts",
    title: "Panel of Experts",
    categoryLabel: "About Us",
    excerpt:
      "Multidisciplinary practitioners of Yoga, Ayurveda, Naturopathy, and Homeopathy guiding our community.",
    themeAccent: "#ea580c",
    sortOrder: 17,
    sections: [
      {
        heading: "Guidance Backed by Experience",
        paragraphs: [
          "Founded and nurtured by Sachin, Erika, and collaborating holistic physicians and yoga teachers, our panel responds to wellness questions submitted through Healing Help.",
        ],
      },
    ],
  },
  {
    sno: 105,
    parentSno: 13,
    slug: "concept-of-health",
    title: "Concept of Health",
    categoryLabel: "About Us",
    excerpt:
      "Physical vitality, mental stillness, and harmony with the fundamental laws of rest, exercise, and diet.",
    themeAccent: "#ea580c",
    sortOrder: 18,
    sections: [
      {
        heading: "The Fundamental Laws of Health",
        paragraphs: [
          "True wellness balances pure air, clean water, sunlight, wholesome food, purposeful movement, and restorative mental quiet.",
        ],
      },
    ],
  },
  {
    sno: 106,
    parentSno: 13,
    slug: "vedic-concept-of-health",
    title: "Vedic Concept of Health",
    categoryLabel: "About Us",
    excerpt:
      "Seeing the human being across five koshas—physical, pranic, mental, wisdom, and bliss layers.",
    themeAccent: "#ea580c",
    sortOrder: 19,
    sections: [
      {
        heading: "Pancha Kosha Harmony",
        paragraphs: [
          "Vedic health honors the interdependence of body, breath, mind, intellect, and inner joy—addressing root causes rather than surface discomfort alone.",
        ],
      },
    ],
  },
  {
    sno: 107,
    parentSno: 13,
    slug: "our-activities",
    title: "Our Activities",
    categoryLabel: "About Us",
    excerpt:
      "Workshops, holistic training courses, community camps, and open wellness education.",
    themeAccent: "#ea580c",
    sortOrder: 20,
    sections: [
      {
        heading: "Community & Training",
        paragraphs: [
          "From introductory yoga camps and cooking demonstrations to 21 structured holistic courses, YogaNature connects learners with practical daily wellness skills.",
        ],
      },
    ],
  },
  {
    sno: 6,
    parentSno: null,
    slug: "events",
    title: "Events & Wellness Workshops",
    categoryLabel: "Events",
    excerpt:
      "Seasonal yoga retreats, naturopathy camps, and holistic living seminars.",
    themeAccent: "#eab308",
    sortOrder: 21,
    sections: [
      {
        heading: "Community Gatherings",
        paragraphs: [
          "Seasonal sunrise yoga immersions, Ayurvedic cooking sessions, and holistic stress-management workshops are hosted regularly for practitioners and beginners alike.",
        ],
      },
    ],
  },
  {
    sno: 93,
    parentSno: null,
    slug: "disclaimer",
    title: "Medical & Educational Disclaimer",
    categoryLabel: "Disclaimer",
    excerpt:
      "Educational wellness content on YogaNature.net is not a substitute for professional medical diagnosis or treatment.",
    themeAccent: "#64748b",
    sortOrder: 22,
    sections: [
      {
        heading: "Educational Purpose Notice",
        paragraphs: [
          "All articles, therapies, and Healing Help guidance on YogaNature.net are provided for educational and holistic well-being purposes only and do not substitute for advice from a qualified physician.",
        ],
      },
    ],
  },
];

export const SEED_GUESTBOOK = [
  {
    name: "Janice Cleary",
    email: "casanandayoga@earthlink.net",
    comment:
      "Dear Sachin & Erika, enjoyed reviewing your website. Complete with all you've been sharing with me. Very nicely laid out and presented. Clear, clean, fresh, and informative. Joy & Blessings to you.",
    createdAt: "2004-03-02T10:30:00.000Z",
  },
  {
    name: "Val Stark",
    email: "vals@mstar2.net",
    comment:
      "Hey Sachin & Erika, Thanks for everything! You are great people and I feel fortunate to have rubbed shoulders with you. This website will be a valuable tool to both broaden and deepen my practise. Thanks.",
    createdAt: "2003-11-30T15:00:00.000Z",
  },
  {
    name: "Aarav Mehta",
    email: "aarav.mehta@example.org",
    comment:
      "The section on Patanjali's nine obstacles and Gita moderation tips gave me a super clear starting point for daily practice.",
    createdAt: "2026-01-14T08:20:00.000Z",
  },
  {
    name: "Meera Nair",
    email: "meera.nair@example.org",
    comment:
      "Love how the modern rebuild keeps the peaceful spirit of YogaNature while making every article effortless to read on mobile.",
    createdAt: "2026-02-18T11:45:00.000Z",
  },
];

export function seedDatabase(db: DatabaseSync) {
  const countRow = db.prepare("SELECT COUNT(*) as count FROM articles").get() as
    | { count: number }
    | undefined;

  if (!countRow || countRow.count === 0) {
    const insertArticle = db.prepare(`
      INSERT INTO articles (
        sno, parent_sno, slug, title, category_label, excerpt, theme_accent, content_json, sort_order, is_published, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);
    const now = new Date().toISOString();
    for (const a of SEED_ARTICLES) {
      insertArticle.run(
        a.sno,
        a.parentSno,
        a.slug,
        a.title,
        a.categoryLabel,
        a.excerpt,
        a.themeAccent,
        JSON.stringify(a.sections),
        a.sortOrder,
        now
      );
    }
  }

  const guestCount = db.prepare("SELECT COUNT(*) as count FROM guestbook_entries").get() as
    | { count: number }
    | undefined;

  if (!guestCount || guestCount.count === 0) {
    const insertGuest = db.prepare(`
      INSERT INTO guestbook_entries (name, email, comment, created_at)
      VALUES (?, ?, ?, ?)
    `);
    for (const g of SEED_GUESTBOOK) {
      insertGuest.run(g.name, g.email, g.comment, g.createdAt);
    }
  }
}
