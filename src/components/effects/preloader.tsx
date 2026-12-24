"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";

const BRAND = "AHDAVERSE";

type Phase = "enter" | "stay" | "exit";

/* timeline (ms) */
const ENTER_MS = 1000;
const EXIT_MS = 820;
/* the counter owns the stay length: the exit only starts once the counter has
   actually reached 100, so the number can never be cut off mid-way. */
const COUNT_MS = 1450;
const HOLD_MS = 160;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  return reduced;
}

/**
 * AHDAVERSE cosmic loading screen.
 *
 * "AHDA" = Ahmad Dafanda · "VERSE" = universe. The curtain is a small universe
 * being booted up: a deep-space field of twinkling stars, a nebula glow in the
 * brand's teal + warm-yellow palette, a ringed planet core with an orbiting
 * satellite, and the wordmark revealing letter by letter. When the counter
 * hits 100 the field warps outward and the planet launches through the screen
 * to uncover the editorial site beneath.
 */
export function Preloader() {
  const [done, setDone] = useState(false);
  const [phase, setPhase] = useState<Phase>("enter");
  const reduced = usePrefersReducedMotion();
  const pctRef = useRef<HTMLSpanElement>(null);

  // lock page scroll while the curtain is up
  useEffect(() => {
    document.body.style.overflow = done ? "" : "hidden";
  }, [done]);

  // deterministic starfield (percent position, size, twinkle, warp vector)
  const stars = useMemo(
    () =>
      Array.from({ length: 74 }, (_, i) => {
        const px = ((i * 73 + 17) % 100);
        const py = ((i * 41 + 29) % 100);
        const dx = (px - 50) / 50;
        const dy = (py - 50) / 50;
        return {
          left: `${px}%`,
          top: `${py}%`,
          size: i % 9 === 0 ? 2.6 : i % 3 === 0 ? 1.8 : 1.1,
          delay: (i % 11) * 0.14,
          dur: 1.8 + (i % 6) * 0.45,
          warpX: dx * (260 + (i % 5) * 90),
          warpY: dy * (260 + (i % 5) * 90),
          warm: i % 7 === 0,
        };
      }),
    []
  );

  // phase timeline — enter, then the counter takes over and hands off to exit
  useEffect(() => {
    if (reduced) {
      const t = setTimeout(() => setDone(true), 350);
      return () => clearTimeout(t);
    }
    const t1 = setTimeout(() => setPhase("stay"), ENTER_MS);
    return () => clearTimeout(t1);
  }, [reduced]);

  // percentage counter 0 -> 100; reaching 100 is what starts the exit
  useEffect(() => {
    if (phase !== "stay") return;
    const start = performance.now();
    let raf = 0;
    let hold = 0;
    const finish = () => setPhase("exit");
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / COUNT_MS);
      if (pctRef.current) pctRef.current.textContent = String(Math.round(p * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else hold = window.setTimeout(finish, HOLD_MS);
    };
    raf = requestAnimationFrame(tick);
    // safety net: never hang on the curtain if rAF is starved
    const guard = window.setTimeout(finish, COUNT_MS + 1600);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(hold);
      clearTimeout(guard);
    };
  }, [phase]);

  // exit -> unmount
  useEffect(() => {
    if (phase !== "exit") return;
    const t = setTimeout(() => setDone(true), EXIT_MS);
    return () => clearTimeout(t);
  }, [phase]);

  if (done) return null;

  const staying = phase === "stay";
  const exiting = phase === "exit";

  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden bg-[#0B0E10]">
      {/* ---- deep-space nebula glow (brand teal + warm yellow) ---- */}
      <motion.div
        aria-hidden
        animate={
          exiting
            ? { opacity: 0.9, scale: 2.2 }
            : { opacity: [0.45, 0.7, 0.45], scale: [1, 1.08, 1] }
        }
        transition={
          exiting
            ? { duration: 0.7, ease: "easeIn" }
            : { duration: 6, repeat: Infinity, ease: "easeInOut" }
        }
        className="pointer-events-none absolute h-[80vmax] w-[80vmax] rounded-full bg-[radial-gradient(closest-side,rgba(14,124,134,0.30),rgba(14,124,134,0.08),transparent_70%)] blur-3xl"
      />
      <motion.div
        aria-hidden
        animate={exiting ? { opacity: 0, scale: 0.2 } : { opacity: [0.25, 0.45, 0.25] }}
        transition={
          exiting
            ? { duration: 0.5 }
            : { duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }
        }
        className="pointer-events-none absolute -right-[18vmax] -top-[18vmax] h-[55vmax] w-[55vmax] rounded-full bg-[radial-gradient(closest-side,rgba(233,196,70,0.22),transparent_70%)] blur-3xl"
      />

      {/* ---- starfield: twinkles while loading, warps outward on exit ---- */}
      {stars.map((s, i) => (
        <motion.span
          key={i}
          aria-hidden
          className={`absolute rounded-full ${s.warm ? "bg-[#E9C446]" : "bg-[#FAFAF8]"}`}
          style={{ left: s.left, top: s.top, width: s.size, height: s.size }}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={
            exiting
              ? { x: s.warpX, y: s.warpY, opacity: 0, scale: 0.2 }
              : {
                  opacity: [0.15, 0.85, 0.15],
                  scale: 1,
                }
          }
          transition={
            exiting
              ? { duration: 0.7, ease: [0.65, 0, 0.9, 0.4] }
              : {
                  opacity: {
                    duration: s.dur,
                    delay: s.delay,
                    repeat: Infinity,
                    ease: "easeInOut",
                  },
                  scale: { duration: 0.8, delay: s.delay * 0.3 },
                }
          }
        />
      ))}

      {/* ---- central stage: ringed planet core + orbiting satellite ---- */}
      <div className="relative flex h-56 w-56 items-center justify-center sm:h-64 sm:w-64">
        {/* atmosphere halo */}
        <motion.div
          aria-hidden
          initial={{ opacity: 0, scale: 0.5 }}
          animate={exiting ? { opacity: 0, scale: 0.1 } : { opacity: 1, scale: 1 }}
          transition={{ duration: exiting ? 0.35 : 1.2, ease: "easeOut" }}
          className="absolute h-44 w-44 rounded-full bg-[radial-gradient(closest-side,rgba(14,124,134,0.55),rgba(233,196,70,0.14),transparent_72%)] blur-xl"
        />

        {/* tilted orbital rings + orbiting satellite */}
        <motion.div
          aria-hidden
          initial={{ opacity: 0, scale: 0.7 }}
          animate={
            exiting
              ? { opacity: 0, scale: 1.8 }
              : { opacity: staying ? 1 : 0.7, scale: 1 }
          }
          transition={{ duration: exiting ? 0.5 : 1, ease: "easeOut" }}
          className="absolute h-56 w-56 -rotate-[22deg]"
        >
          <svg viewBox="0 0 224 224" className="h-full w-full">
            <defs>
              <linearGradient id="orbitA" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#0E7C86" stopOpacity="0.1" />
                <stop offset="45%" stopColor="#0E7C86" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#E9C446" stopOpacity="0.25" />
              </linearGradient>
            </defs>
            <ellipse
              cx="112"
              cy="112"
              rx="102"
              ry="38"
              fill="none"
              stroke="url(#orbitA)"
              strokeWidth="1.4"
              strokeDasharray="180 60"
            />
            <ellipse
              cx="112"
              cy="112"
              rx="86"
              ry="28"
              fill="none"
              stroke="rgba(250,250,248,0.22)"
              strokeWidth="0.9"
              strokeDasharray="3 10"
            />
          </svg>
          {/* satellite travelling along the outer orbit */}
          <motion.div
            className="absolute inset-0"
            animate={{ rotate: 360 }}
            transition={{ duration: 5.5, repeat: Infinity, ease: "linear" }}
          >
            <span className="absolute left-1/2 top-[6px] h-2 w-2 -translate-x-1/2 rounded-full bg-[#E9C446] shadow-[0_0_12px_3px_rgba(233,196,70,0.8)]" />
          </motion.div>
        </motion.div>

        {/* the planet core */}
        <motion.div
          aria-hidden
          initial={{ opacity: 0, scale: 0.35 }}
          animate={
            exiting
              ? { opacity: 0, scale: 3.4 }
              : { opacity: 1, scale: staying ? [1, 1.03, 1] : 1 }
          }
          transition={
            exiting
              ? { duration: 0.62, ease: [0.7, 0, 0.9, 0.35] }
              : staying
              ? { scale: { duration: 3.6, repeat: Infinity, ease: "easeInOut" }, opacity: { duration: 0.9 } }
              : { duration: 0.9, ease: [0.22, 1, 0.36, 1] }
          }
          className="relative h-24 w-24 rounded-full bg-[radial-gradient(circle_at_32%_28%,#1E6E76,#0E4046_55%,#091B1E_100%)] shadow-[inset_-8px_-10px_22px_rgba(0,0,0,0.55),0_0_36px_rgba(14,124,134,0.45)]"
        >
          {/* subtle terminator / rim light */}
          <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_28%_24%,rgba(250,250,248,0.35),transparent_42%)]" />
        </motion.div>

        {/* tiny "AHDA" moon */}
        <motion.span
          aria-hidden
          className="absolute rounded-full bg-[#FAFAF8]/80 shadow-[0_0_8px_rgba(250,250,248,0.7)]"
          style={{ width: 5, height: 5 }}
          animate={{ rotate: -360 }}
          transition={{ duration: 11, repeat: Infinity, ease: "linear" }}
        >
          <span className="absolute -top-20 left-1/2 -translate-x-1/2" />
        </motion.span>
      </div>

      {/* ---- wordmark: AHDA (teal) + VERSE (off-white), letter by letter ---- */}
      <motion.div
        animate={{ opacity: exiting ? 0 : 1, y: exiting ? -18 : 0 }}
        transition={{ duration: exiting ? 0.3 : 0.2 }}
        className="mt-6 flex items-center font-display text-2xl font-extrabold sm:text-3xl"
        style={{ letterSpacing: "0.34em", marginRight: "-0.34em" }}
      >
        {BRAND.split("").map((ch, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: 10, filter: "brightness(2.6)" }}
            animate={{ opacity: 1, y: 0, filter: "brightness(1)" }}
            transition={{ delay: 0.5 + i * 0.055, duration: 0.45, ease: "easeOut" }}
            className={`inline-block ${i < 4 ? "text-[#2FB3BD]" : "text-[#FAFAF8]"}`}
          >
            {ch}
          </motion.span>
        ))}
      </motion.div>

      {/* ---- meaning line: the universe behind the name ---- */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: exiting ? 0 : 1 }}
        transition={{ delay: 1.05, duration: 0.5 }}
        className="mt-3 font-mono text-[9px] uppercase tracking-[0.28em] text-[#8A9190] sm:text-[10px]"
      >
        ahda = ahmad dafanda &nbsp;·&nbsp; verse = universe
      </motion.p>

      {/* ---- telemetry: progress bar + counter ---- */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: exiting ? 0 : 1 }}
        transition={{ delay: 0.9, duration: 0.4 }}
        className="mt-9 flex flex-col items-center gap-2.5"
      >
        <div className="h-[2px] w-[min(64vw,320px)] overflow-hidden rounded-full bg-white/10">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: exiting ? 1 : staying ? 1 : 0 }}
            transition={{ duration: staying ? COUNT_MS / 1000 : 0.3, ease: "linear" }}
            className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#0E7C86] via-[#2FB3BD] to-[#E9C446] shadow-[0_0_12px_rgba(47,179,189,0.8)]"
          />
        </div>
        <p className="font-mono text-[10px] tracking-[0.3em] text-[#2FB3BD]">
          MEMUAT UNIVERSE &nbsp; <span ref={pctRef}>0</span>%
        </p>
      </motion.div>

      {/* ---- EXIT: launch flash ---- */}
      <motion.div
        aria-hidden
        animate={exiting ? { opacity: [0, 0.85, 0] } : { opacity: 0 }}
        transition={
          exiting
            ? { duration: 0.55, times: [0, 0.45, 1], ease: "easeOut" }
            : { duration: 0.2 }
        }
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(closest-side,rgba(250,250,248,0.9),rgba(47,179,189,0.45),transparent_60%)]"
      />
    </div>
  );
}
