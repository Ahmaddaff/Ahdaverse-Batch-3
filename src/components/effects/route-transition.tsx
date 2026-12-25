"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { navLinks } from "@/data/site-data";

type Phase = "idle" | "covering" | "searching" | "revealing";

const COVER_MS = 620; // cosmic veil settles in + destination label appears
const SEARCH_MS = 3000; // UFO circles and scans while the page auto-scrolls
const REVEAL_MS = 720; // veil lifts to uncover the destination
const SCROLL_OFFSET = 80; // navbar clearance, matches scroll-padding-top

const prefersReduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* deterministic starfield for the transit space */
const STARS = Array.from({ length: 46 }, (_, i) => ({
  left: `${(i * 67 + 13) % 100}%`,
  top: `${(i * 43 + 7) % 100}%`,
  size: i % 6 === 0 ? 2.2 : 1.2,
  delay: (i % 8) * 0.08,
  warm: i % 9 === 0,
}));

/**
 * Universe navigation transition: clicking any in-page anchor opens a soft
 * cosmic veil with the destination name, then a UFO drifts in and circles the
 * field with a sweeping radar as the page smoothly auto-scrolls to the chosen
 * section. Once locked on, the veil lifts to reveal the destination.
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
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - SCROLL_OFFSET;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    history.replaceState(null, "", hash);
  }, []);

  const start = useCallback((hash: string, x: number, y: number) => {
    if (busy.current) return;
    busy.current = true;
    setTarget(hash);
    setOrigin({ x, y });
    setPhase("covering");
  }, []);

  // smooth elliptical orbit keyframes for the searching UFO
  const orbit = useMemo(() => {
    const points = Array.from({ length: 17 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
      return {
        x: Math.cos(a) * 170,
        y: Math.sin(a) * 92,
        rotate: Math.cos(a) * 11,
      };
    });
    return {
      x: points.map((p) => p.x),
      y: points.map((p) => p.y),
      rotate: points.map((p) => p.rotate),
    };
  }, []);

  // global interception of in-page anchor clicks
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const el = (event.target as HTMLElement | null)?.closest?.("a[href^='#']");
      if (!(el instanceof HTMLAnchorElement)) return;
      const hash = el.getAttribute("href");
      if (!hash || hash === "#" || hash.length < 2) return;
      if (!document.querySelector(hash)) return;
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

  // phase progression: cover -> search (smooth auto-scroll) -> reveal -> idle
  useEffect(() => {
    if (phase === "covering") {
      timer.current = setTimeout(() => {
        setPhase("searching");
        jumpTo(target);
      }, COVER_MS);
    } else if (phase === "searching") {
      timer.current = setTimeout(() => setPhase("revealing"), SEARCH_MS);
    } else if (phase === "revealing") {
      timer.current = setTimeout(() => {
        setPhase("idle");
        busy.current = false;
      }, REVEAL_MS);
    }
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [phase, target, jumpTo]);

  const label =
    navLinks.find((l) => l.href === target)?.label ??
    target.slice(1).toUpperCase();

  const searching = phase === "searching";
  const revealing = phase === "revealing";

  return (
    <AnimatePresence>
      {phase !== "idle" ? (
        <motion.div
          key="route-overlay"
          className="fixed inset-0 z-[97] flex items-center justify-center overflow-hidden bg-[#0B0E10]/90 backdrop-blur-[6px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: revealing ? 0 : 1 }}
          transition={{ opacity: { duration: revealing ? REVEAL_MS / 1000 : COVER_MS / 1000, ease: "easeInOut" } }}
        >
          {/* nebula glow */}
          <div
            aria-hidden
            className="pointer-events-none absolute h-[70vmax] w-[70vmax] rounded-full bg-[radial-gradient(closest-side,rgba(14,124,134,0.24),rgba(233,196,70,0.08),transparent_70%)] blur-3xl"
          />

          {/* gently twinkling starfield */}
          {STARS.map((s, i) => (
            <motion.span
              key={i}
              aria-hidden
              className={`absolute rounded-full ${s.warm ? "bg-[#E9C446]" : "bg-[#FAFAF8]"}`}
              style={{ left: s.left, top: s.top, width: s.size, height: s.size }}
              animate={{ opacity: [0.15, 0.85, 0.15] }}
              transition={{ duration: 2.6, delay: s.delay, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}

          {/* slow rotating radar sweep centred on the search field */}
          <motion.div
            aria-hidden
            animate={{ rotate: 360 }}
            transition={{ duration: 4.8, ease: "linear", repeat: Infinity }}
            className="pointer-events-none absolute h-[420px] w-[420px] rounded-full"
            style={{
              background:
                "conic-gradient(from 0deg, transparent 0deg, transparent 300deg, rgba(47,179,189,0.16) 355deg, rgba(47,179,189,0.28) 360deg)",
              maskImage: "radial-gradient(closest-side, transparent 12%, #000 100%)",
              WebkitMaskImage: "radial-gradient(closest-side, transparent 12%, #000 100%)",
            }}
          />

          {/* dashed orbital guide ring the UFO follows */}
          <div
            aria-hidden
            className="pointer-events-none absolute h-[184px] w-[340px] rounded-[50%] border border-dashed border-[#2FB3BD]/25"
          />

          {/* destination label */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: revealing ? 0 : 1, y: searching ? -168 : -150 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="relative z-10 px-6 text-center"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.4em] text-[#2FB3BD]">
              {searching ? "Memindai tujuan" : "Mengarah ke"}
            </p>
            <p className="mt-2 font-condensed text-5xl uppercase tracking-[0.02em] text-[#FAFAF8] sm:text-7xl">
              {label}
            </p>
          </motion.div>

          {/* UFO: drifts in, circles smoothly while scanning, then locks on */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute z-20"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={
              searching
                ? { opacity: 1, scale: 1, ...orbit }
                : revealing
                ? { opacity: 0, scale: 0.85, x: 0, y: 0, rotate: 0 }
                : { opacity: 0, scale: 0.6, x: 0, y: 0, rotate: 0 }
            }
            transition={
              searching
                ? { opacity: { duration: 0.6 }, scale: { duration: 0.6 }, x: { duration: 3.4, repeat: Infinity, ease: "linear" }, y: { duration: 3.4, repeat: Infinity, ease: "linear" }, rotate: { duration: 3.4, repeat: Infinity, ease: "linear" } }
                : { duration: 0.45, ease: "easeInOut" }
            }
          >
            <div className="relative flex flex-col items-center">
              {/* soft scanning beam beneath the saucer */}
              <motion.div
                animate={{ opacity: [0.25, 0.6, 0.25], scaleY: [0.9, 1.15, 0.9] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                className="mt-[-2px] h-16 w-10 origin-top rounded-b-full bg-gradient-to-b from-[#E9C446]/60 via-[#2FB3BD]/25 to-transparent blur-[4px]"
              />
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 8, ease: "linear", repeat: Infinity }}
                className="absolute -inset-5 rounded-full border border-dashed border-[#E9C446]/20"
              />
              <div className="relative h-16 w-20 drop-shadow-[0_0_20px_rgba(47,179,189,0.75)]">
                <div className="absolute inset-0 rounded-full bg-[radial-gradient(closest-side,rgba(233,196,70,0.35),transparent_70%)] blur-md" />
                <svg viewBox="0 0 44 36" fill="none" className="relative h-full w-full">
                  <path d="M17.5 25 L11 35 L33 35 L26.5 25 Z" fill="#E9C446" fillOpacity="0.22" />
                  <ellipse cx="22" cy="22.5" rx="19" ry="6" fill="#1A1B19" stroke="#0E7C86" strokeWidth="1.3" />
                  <circle cx="8.5" cy="22.6" r="1.5" fill="#E9C446" />
                  <circle cx="15" cy="24.4" r="1.5" fill="#E9C446" />
                  <circle cx="22" cy="25" r="1.5" fill="#E9C446" />
                  <circle cx="29" cy="24.4" r="1.5" fill="#E9C446" />
                  <circle cx="35.5" cy="22.6" r="1.5" fill="#E9C446" />
                  <ellipse cx="22" cy="20.2" rx="19" ry="5.2" fill="#0E7C86" />
                  <path d="M14.5 19.2 C14.5 12.8 17.8 9.2 22 9.2 C26.2 9.2 29.5 12.8 29.5 19.2 Z" fill="#FAFAF8" fillOpacity="0.92" stroke="#0E7C86" strokeWidth="1.2" />
                  <path d="M17.6 16.4 C17.6 13 19.3 11.1 21.4 10.8" stroke="#72B4BA" strokeWidth="1.4" strokeLinecap="round" />
                  <line x1="22" y1="9.2" x2="22" y2="5" stroke="#0E7C86" strokeWidth="1.2" strokeLinecap="round" />
                  <circle cx="22" cy="4" r="1.8" fill="#E9C446" />
                </svg>
              </div>
            </div>
          </motion.div>

          {/* lock-on flash when the destination is reached */}
          <motion.div
            aria-hidden
            animate={revealing ? { opacity: [0, 0.28, 0] } : { opacity: 0 }}
            transition={{ duration: REVEAL_MS / 1000, times: [0, 0.35, 1] }}
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(closest-side,rgba(47,179,189,0.45),transparent_65%)]"
          />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
