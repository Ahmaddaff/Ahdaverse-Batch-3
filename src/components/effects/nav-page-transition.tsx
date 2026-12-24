"use client";

import { AnimatePresence, motion } from "framer-motion";

export type NavPage = 0 | 1;

const META = [
  { letter: "A", tag: "01 / PROFIL", pills: ["Home", "About", "Skills", "Contact"] },
  { letter: "P", tag: "02 / KARYA", pills: ["Home", "About", "Portfolio", "Contact"] },
] as const;

/**
 * TikTok-inspired big-letter page transition: a dark ink curtain wipes up
 * while a giant condensed letter (A for page 1, P for page 2 — echoing the
 * reference's "Portfolio" P) fills the screen, with a slim pill nav above it.
 * Played only when the visitor flips the navbar between its two pages.
 */
export function NavPageTransition({
  page,
  show,
  onDone,
}: {
  page: NavPage;
  show: boolean;
  onDone: () => void;
}) {
  const meta = META[page];
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <AnimatePresence onExitComplete={onDone}>
      {show && !reduced ? (
        <motion.div
          key={`nav-page-${page}`}
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-hidden bg-[#1A1B19]"
          initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.52, ease: [0.76, 0, 0.24, 1] }}
        >
          {/* slim pill nav — mirrors the reference's Home / About / Portfolio / Contact */}
          <div className="absolute left-1/2 top-[14%] z-20 flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#FAFAF8]/10 p-1.5 backdrop-blur-sm">
            {meta.pills.map((pill, i) => (
              <span
                key={pill}
                className={`rounded-full px-4 py-1.5 text-xs font-medium ${
                  (page === 0 && i === 0) || (page === 1 && i === 2)
                    ? "bg-[#0E7C86] text-[#FAFAF8]"
                    : "text-[#FAFAF8]/60"
                }`}
              >
                {pill}
              </span>
            ))}
          </div>

          {/* giant condensed letter behind the pill nav */}
          <motion.span
            aria-hidden="true"
            initial={{ scale: 1.35, y: 60, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: -40, opacity: 0 }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none select-none font-condensed text-[52vw] leading-none text-[#FAFAF8] sm:text-[40vw]"
          >
            {meta.letter}
          </motion.span>

          {/* small tag */}
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.12, duration: 0.35 }}
            className="absolute bottom-10 font-mono text-[11px] uppercase tracking-[0.4em] text-[#FAFAF8]/60"
          >
            {meta.tag}
          </motion.span>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
