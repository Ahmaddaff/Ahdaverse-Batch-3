"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";

/**
 * Scroll-driven "page turn" between sections. A tall outer spacer reserves
 * scroll distance while a fixed full-screen stage is shown only while that
 * spacer is in view — no sticky (broken by the ancestor's overflow-x-hidden)
 * and no scroll-jacking.
 *
 * Nothing but the big AHDAVERSE wordmark on a dark curtain, rising smoothly
 * and wiping away into the light next page.
 */
export function PageTurn({
  id = "page-turn",
  heightClass = "h-[280vh]",
}: {
  id?: string;
  heightClass?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [start, setStart] = useState<number | null>(null);
  const [range, setRange] = useState(720);
  const [inRange, setInRange] = useState(false);
  const { scrollY } = useScroll();

  useEffect(() => {
    const measure = () => {
      const el = ref.current;
      if (!el) return;
      setStart(el.getBoundingClientRect().top + window.scrollY);
      setRange(Math.max(1, el.offsetHeight - window.innerHeight));
    };
    measure();
    const t = setTimeout(measure, 300);
    window.addEventListener("resize", measure);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", measure);
    };
  }, []);

  const raw = useTransform(scrollY, (y) =>
    start === null ? 0 : Math.min(1, Math.max(0, (y - start) / range))
  );
  // soft, fluid spring — no abrupt snap, settles gently
  const p = useSpring(raw, { stiffness: 42, damping: 18, mass: 1 });

  useEffect(() => {
    const update = () => {
      if (start === null) return;
      setInRange(scrollY.get() >= start - 180 && scrollY.get() <= start + range + 240);
    };
    update();
    return scrollY.on("change", update);
  }, [scrollY, start, range]);

  // Giant wordmark: rises slowly, breathes, then drifts up and fades before the wipe
  const wordY = useTransform(p, [0.02, 0.32, 0.52], ["62%", "0%", "-10%"]);
  const wordScale = useTransform(p, [0.02, 0.32, 0.52], [0.76, 1, 1.09]);
  const wordOpacity = useTransform(p, [0.02, 0.20, 0.40, 0.52], [0, 1, 1, 0]);
  const wordBlur = useTransform(p, [0.02, 0.18, 0.42, 0.52], [10, 0, 0, 8]);
  const wordFilter = useTransform(wordBlur, (b) => `blur(${b}px)`);

  // ambient glow drifts with scroll so the dark stage feels alive
  const glowX = useTransform(p, [0, 1], ["18%", "72%"]);
  const glowY = useTransform(p, [0, 1], ["28%", "68%"]);
  const glowOpacity = useTransform(p, [0, 0.2, 0.55, 0.82], [0, 0.9, 0.9, 0]);

  // Dark curtain wipes smoothly upward to uncover the light second page
  const curtainClip = useTransform(
    p,
    [0.56, 0.98],
    ["inset(0% 0% 0% 0%)", "inset(0% 0% 100% 0%)"]
  );
  const stageOpacity = useTransform(p, [0, 0.12, 0.9, 1], [0, 1, 1, 0]);

  return (
    <div ref={ref} id={id} aria-hidden="true" className={`relative ${heightClass} bg-background`}>
      {inRange ? (
        <motion.div
          style={{ opacity: stageOpacity }}
          className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden"
        >
          {/* light second page waiting beneath the curtain */}
          <div className="absolute inset-0 z-0 bg-background" />

          {/* the dark curtain that wipes away */}
          <motion.div
            style={{ clipPath: curtainClip }}
            className="absolute inset-0 z-10 flex items-center justify-center bg-[#1A1B19]"
          >
            {/* drifting ambient glow */}
            <motion.div
              aria-hidden="true"
              style={{
                left: glowX,
                top: glowY,
                opacity: glowOpacity,
              }}
              className="pointer-events-none absolute h-[70vmax] w-[70vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(14,124,134,0.28),rgba(233,196,70,0.10),transparent_70%)] blur-3xl"
            />

            {/* universe ornaments: starfield, orbital ring, drifting planet & UFO */}
            <motion.div
              aria-hidden="true"
              style={{ opacity: wordOpacity }}
              className="pointer-events-none absolute inset-0"
            >
              {/* deterministic starfield */}
              {Array.from({ length: 46 }).map((_, i) => {
                const left = (i * 37.7 + 11) % 100;
                const top = (i * 23.3 + 7) % 100;
                const size = i % 7 === 0 ? 3 : 2;
                return (
                  <motion.span
                    key={i}
                    animate={{ opacity: [0.15, 0.7, 0.15] }}
                    transition={{
                      duration: 2.8 + (i % 5) * 0.6,
                      delay: (i % 9) * 0.3,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    style={{ left: `${left}%`, top: `${top}%`, width: size, height: size }}
                    className="absolute rounded-full bg-[#FAFAF8]"
                  />
                );
              })}
              {/* large slow orbital ring behind the wordmark */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 90, ease: "linear", repeat: Infinity }}
                className="absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#2FB3BD]/20"
              >
                <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#E9C446]/70 shadow-[0_0_12px_rgba(233,196,70,0.8)]" />
              </motion.div>
              {/* ringed planet drifting on the left */}
              <motion.div
                animate={{ y: [0, -14, 0] }}
                transition={{ duration: 7, ease: "easeInOut", repeat: Infinity }}
                className="absolute left-[8%] top-[22%] hidden sm:block"
              >
                <div className="relative h-14 w-14 rounded-full bg-[radial-gradient(circle_at_35%_30%,#2FB3BD,#0E7C86_70%,#0a5a62_100%)] opacity-80 shadow-[0_0_30px_rgba(47,179,189,0.35)]">
                  <span className="absolute left-1/2 top-1/2 h-3.5 w-24 -translate-x-1/2 -translate-y-1/2 rotate-[-22deg] rounded-full border border-[#E9C446]/55" />
                </div>
              </motion.div>
              {/* small UFO drifting on the right */}
              <motion.div
                animate={{ x: [0, -22, 0], y: [0, 8, 0] }}
                transition={{ duration: 9, ease: "easeInOut", repeat: Infinity }}
                className="absolute right-[10%] top-[70%] hidden sm:block"
              >
                <div className="relative h-4 w-10">
                  <span className="absolute inset-x-1 top-1.5 h-2 rounded-full border border-[#E9C446]/60 bg-[#0E7C86]/70" />
                  <span className="absolute left-1/2 top-0 h-3 w-5 -translate-x-1/2 rounded-t-full bg-[#2FB3BD]/70" />
                  <span className="absolute left-1/2 top-3.5 h-6 w-8 -translate-x-1/2 bg-[linear-gradient(to_bottom,rgba(47,179,189,0.22),transparent)]" />
                </div>
              </motion.div>
            </motion.div>

            {/* the only thing on screen: the wordmark */}
            <motion.span
              style={{ y: wordY, scale: wordScale, opacity: wordOpacity, filter: wordFilter }}
              className="pointer-events-none select-none whitespace-nowrap font-condensed text-[16vw] uppercase leading-none tracking-[0.01em] text-[#FAFAF8]"
            >
              AHDAVERSE
            </motion.span>
          </motion.div>
        </motion.div>
      ) : null}
    </div>
  );
}
