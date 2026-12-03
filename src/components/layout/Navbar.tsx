"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { MenuOverlay } from "./MenuOverlay";

const NAV_LINKS = [
  { label: "Topics", href: "/topics/yoga" },
  { label: "Courses", href: "/courses" },
  { label: "Healing Help", href: "/healing-help" },
  { label: "Guestbook", href: "/guestbook" },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[60] border-b border-white/10 bg-black/40 backdrop-blur-md print:hidden">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
          <Link href="/" className="group flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-400/40 bg-amber-500/15 text-amber-300 transition-transform duration-300 group-hover:scale-105">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <span className="font-serif text-base font-semibold tracking-wider text-amber-50">
                YogaNature
              </span>
              <span className="ml-1 font-mono text-[10px] text-amber-300/75">.net</span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide text-stone-200 transition-colors hover:bg-white/10 hover:text-amber-300"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/contact"
              className="hidden rounded-full border border-white/20 bg-black/30 px-4 py-1.5 text-xs font-medium text-stone-200 transition-colors hover:border-amber-300/50 hover:bg-white/10 sm:inline-flex"
            >
              Contact
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-black/40 px-4 py-1.5 text-xs font-medium tracking-wider text-amber-100 backdrop-blur-sm transition-colors hover:bg-white/10"
            >
              <span>{menuOpen ? "CLOSE" : "MENU"}</span>
              {/* Rotating icon inspired by iitmbs.org's 90deg menu button */}
              <span
                className={`inline-flex h-4 w-4 items-center justify-center transition-transform duration-300 ${
                  menuOpen ? "rotate-90 text-amber-300" : "rotate-0"
                }`}
              >
                <span className="text-base leading-none">*</span>
              </span>
            </button>
          </div>
        </div>
      </header>

      <MenuOverlay isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
