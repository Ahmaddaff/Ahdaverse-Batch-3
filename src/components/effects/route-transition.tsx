"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { navLinks } from "@/data/site-data";

type Phase = "idle" | "covering" | "launching" | "revealing";

const COVER_MS = 480; // space curtain swallows the screen + destination label appears
const LAUNCH_MS = 720; // rocket ignites and flies to the target page
const REVEAL_MS = 560; // curtain lifts to uncover the destination

const prefersReduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* deterministic starfield for the transit space */
const STARS = Array.from({ length: 42 }, (_, i) => ({
  left: `${(i * 67 + 13) % 100}%`,
  top: `${(i * 43 + 7) % 100}%`,
  size: i % 6 === 0 ? 2.2 : 1.2,
  delay: (i % 8) * 0.06,
  warm: i % 9 === 0,
}));

/**
 * Universe navigation transition: clicking any in-page anchor opens a
 * deep-space curtain with the destination name, then a rocket ignites and
 * streaks upward carrying the visitor to that section. The page jump happens
 * while the screen is covered, so the rocket "delivers" them to the target.
 * Reduced-motion users get an instant jump.
 */
export function RouteTransition() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [origin, setOrigin] = useState({ x: 0, y: 0 });
  const [target, setTarget] = useState("#home");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const busy = useRef(false);

  const jumpTo = useCallback((hash: string) => {
    const el = document.querySelector(hash);
    if (el) {
      el.scrollIntoView({ behavior: "instant", block: "start" });
      history.replaceState(null, "", hash);
    }
  }, []);

  const start = useCallback((hash: string, x: number, y: number) => {
    if (busy.current) return;
    busy.current = true;
    setTarget(hash);
    setOrigin({ x, y });
    setPhase("covering");
    document.body.style.overflow = "hidden";
  }, []);

  // restore scroll on unmount (HMR safety)
  useEffect(
    () => () => {
      document.body.style.overflow = "";
    },
    []
  );

  // global interception of in-page anchor clicks
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const el = (event.target as HTMLElement | null)?.closest?.("a[href^='#']");
      if (!(el instanceof HTMLAnchorElement)) return;
      const hash = el.getAttribute("href");
      if (!hash || hash === "#" || hash.length < 2) return;
      if (!document.querySelector(hash)) return; // unknown target: leave alone
      event.preventDefault();

      if (prefersReduced()) {
        jumpTo(hash);
        return;
      }
      const rect = el.getBoundingClientRect();
      const x = event.clientX || rect.left + rect.width / 2;
      const y = event.clientY || rect.top + rect.height / 2;
      start(hash, x, y);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [jumpTo, start]);

  // phase progression: cover -> launch (jump mid-flight) -> reveal -> idle
  useEffect(() => {
    if (phase === "covering") {
      timer.current = setTimeout(() => setPhase("launching"), COVER_MS);
    } else if (phase === "launching") {
      // jump to destination while the rocket is streaking across the screen
      timer.current = setTimeout(() => {
        jumpTo(target);
        timer.current = setTimeout(() => setPhase("revealing"), LAUNCH_MS * 0.45);
      }, LAUNCH_MS * 0.35);
    } else if (phase === "revealing") {
      timer.current = setTimeout(() => {
        setPhase("idle");
        busy.current = false;
        document.body.style.overflow = "";
      }, REVEAL_MS);
    }
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [phase, target, jumpTo]);

  const label =
    navLinks.find((l) => l.href === target)?.label ??
    target.slice(1).toUpperCase();

  const launching = phase === "launching";
  const revealing = phase === "revealing";

  return (
    <AnimatePresence>
      {phase !== "idle" ? (
        <motion.div
          key="route-overlay"
          className="arcade-overlay fixed inset-0 z-[97] flex items-center justify-center overflow-hidden bg-[#0B0E10]"
          initial={{ clipPath: `circle(0% at ${origin.x}px ${origin.y}px)` }}
          animate={{
            clipPath:
              phase === "covering"
                ? `circle(150% at ${origin.x}px ${origin.y}px)`
                : "circle(150% at 50% 50%)",
            opacity: revealing ? 0 : 1,
          }}
          transition={{
            clipPath: {
              duration: COVER_MS / 1000,
              ease: [0.65, 0, 0.35, 1],
            },
            opacity: { duration: REVEAL_MS / 1000, ease: "easeOut" },
          }}
        >
          {/* nebula glow */}
          <div
            aria-hidden
            className="pointer-events-none absolute h-[70vmax] w-[70vmax] rounded-full bg-[radial-gradient(closest-side,rgba(14,124,134,0.28),rgba(233,196,70,0.08),transparent_70%)] blur-3xl"
          />

          {/* starfield streaks downward as the rocket climbs */}
          {STARS.map((s, i) => (
            <motion.span
              key={i}
              aria-hidden
              className={`absolute rounded-full ${s.warm ? "bg-[#E9C446]" : "bg-[#FAFAF8]"}`}
              style={{ left: s.left, top: s.top, width: s.size, height: s.size }}
              animate={
                launching
                  ? { y: [0, 190], opacity: [0.2, 0.9, 0] }
                  : { opacity: [0.2, 0.85, 0.2] }
              }
              transition={
                launching
                  ? { duration: 0.7, delay: s.delay, ease: "easeIn" }
                  : { duration: 2.2, delay: s.delay, repeat: Infinity, ease: "easeInOut" }
              }
            />
          ))}

          {/* destination label — appears first, then lifts away as the rocket goes */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={
              launching
                ? { opacity: 0, y: -28, scale: 0.96 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            transition={{ duration: 0.36, ease: "easeOut" }}
            className="relative z-10 px-6 text-center"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.4em] text-[#2FB3BD]">
              Mengarah ke
            </p>
            <p className="mt-2 font-condensed text-5xl uppercase tracking-[0.02em] text-[#FAFAF8] sm:text-7xl">
              {label}
            </p>
          </motion.div>

          {/* rocket: ignites below, streaks upward off-screen to deliver the page */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute bottom-[-12%] left-1/2 z-20 -translate-x-1/2"
            initial={{ y: 120, opacity: 0, scale: 0.7 }}
            animate={
              launching
                ? { y: "-145vh", opacity: [0, 1, 1, 0], scale: [0.7, 1, 1.05] }
                : { y: 120, opacity: 0, scale: 0.7 }
            }
            transition={
              launching
                ? { duration: LAUNCH_MS / 1000, ease: [0.55, 0, 0.85, 0.35] }
                : { duration: 0.2 }
            }
          >
            <div className="relative flex flex-col items-center">
              {/* exhaust plume */}
              <motion.div
                animate={
                  launching
                    ? { scaleY: [0.6, 1.5, 1.3], opacity: [0.7, 1, 0.8] }
                    : { scaleY: 0.3, opacity: 0 }
                }
                transition={{ duration: 0.35, repeat: launching ? Infinity : 0 }}
                className="mt-[-4px] h-24 w-7 origin-top rounded-b-full bg-gradient-to-b from-[#E9C446] via-[#2FB3BD] to-transparent blur-[3px]"
              />
              {/* rocket body */}
              <svg viewBox="0 0 64 96" className="h-24 w-16 drop-shadow-[0_0_16px_rgba(47,179,189,0.7)]">
                <path
                  d="M32 4 C21 18 16 34 16 54 L16 74 L24 70 L32 76 L40 70 L48 74 L48 54 C48 34 43 18 32 4 Z"
                  fill="#FAFAF8"
                />
                <path
                  d="M32 4 C32 22 32 44 32 76 L40 70 L48 74 L48 54 C48 34 43 18 32 4 Z"
                  fill="#D8DCDB"
                />
                <circle cx="32" cy="36" r="7" fill="#0E7C86" stroke="#0B0E10" strokeWidth="2" />
                <circle cx="30" cy="34" r="2" fill="#FAFAF8" opacity="0.8" />
                <path d="M16 56 L6 72 L16 68 Z" fill="#E9C446" />
                <path d="M48 56 L58 72 L48 68 Z" fill="#E9C446" />
                <path d="M24 74 L32 84 L40 74 Z" fill="#0E7C86" />
              </svg>
            </div>
          </motion.div>

          {/* launch ignition flash */}
          <motion.div
            aria-hidden
            animate={launching ? { opacity: [0, 0.35, 0] } : { opacity: 0 }}
            transition={{ duration: 0.5, times: [0, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(closest-side_at_50%_80%,rgba(233,196,70,0.4),rgba(14,124,134,0.2),transparent_60%)]"
          />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
