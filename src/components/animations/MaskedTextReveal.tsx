"use client";

import { motion } from "motion/react";

interface MaskedTextRevealProps {
  lines: string[];
  className?: string;
  lineClassName?: string;
}

/** Overflow-hidden masked line-by-line text reveal inspired by iitmbs.org. */
export function MaskedTextReveal({
  lines,
  className = "",
  lineClassName = "",
}: MaskedTextRevealProps) {
  return (
    <div className={className}>
      {lines.map((line, index) => (
        <div key={line} className="overflow-hidden">
          <motion.p
            initial={{ y: "100%", opacity: 0, rotate: 1.2 }}
            whileInView={{ y: "0%", opacity: 1, rotate: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{
              duration: 0.7,
              delay: index * 0.1,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={lineClassName}
          >
            {line}
          </motion.p>
        </div>
      ))}
    </div>
  );
}
