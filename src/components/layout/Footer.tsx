import Link from "next/link";

const FOOTER_ROW_1 = [
  { label: "Home", href: "/" },
  { label: "Yoga", href: "/topics/yoga" },
  { label: "Naturopathy", href: "/topics/naturopathy" },
  { label: "Ayurveda", href: "/topics/ayurveda" },
  { label: "Homeopathy", href: "/topics/homeopathy" },
  { label: "Other Therapies", href: "/topics/other-therapies" },
  { label: "Events", href: "/topics/events" },
  { label: "Research", href: "/topics/research" },
  { label: "Products", href: "/products" },
];

const FOOTER_ROW_2 = [
  { label: "Photo Gallery", href: "/gallery" },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Healing Help", href: "/healing-help" },
  { label: "Courses", href: "/courses" },
  { label: "About Us", href: "/topics/about-us" },
  { label: "Contact Us", href: "/contact" },
  { label: "Guestbook", href: "/guestbook" },
  { label: "Disclaimer", href: "/topics/disclaimer" },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-amber-500/20 bg-[#06050a] py-10 text-center text-xs text-stone-400 print:hidden">
      <div className="mx-auto max-w-5xl space-y-3 px-4">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
          {FOOTER_ROW_1.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-amber-300"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
          {FOOTER_ROW_2.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-amber-300"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <p className="pt-3 font-mono text-[11px] text-stone-500">
          &copy; YogaNature.net — Modernized Holistic Wellness Architecture
        </p>
      </div>
    </footer>
  );
}
