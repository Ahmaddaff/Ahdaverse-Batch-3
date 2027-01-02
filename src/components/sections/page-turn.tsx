"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";

const WORD = "AHDAVERSE".split("");

/*
 * Timeline (fraction of total PageTurn scroll):
 *   0.00 - 0.07 : the wordmark settles in together, gently
 *   0.07 - 0.24 : LONG HOLD — you scroll and scroll, nothing moves yet
 *   0.24 - 0.96 : UFO abducts one letter per very generous scroll slot, slowly
 *   0.96 - 1.00 : the dark curtain softly dissolves into the second page
 */
const APPEAR_START = 0.004;
const APPEAR_STEP = 0.005;
const APPEAR_DUR = 0.05;
const ABDUCT_START = 0.24;
const ABDUCT_STEP = 0.075;
const ABDUCT_DUR = 0.12;

/** One letter of the wordmark: rises into place, then gets beamed up smoothly. */
function WordLetter({
  char,
  index,
  p,
}: {
  char: string;
  index: number;
  p: MotionValue<number>;
}) {
  const appear = APPEAR_START + index * APPEAR_STEP;
  const abduct = ABDUCT_START + index * ABDUCT_STEP;
  const d = ABDUCT_DUR;

  // S-curve lift: eases off the baseline, rises gently, then settles as it fades
  const y = useTransform(
    p,
    [
      0, appear, appear + APPEAR_DUR,
      abduct,
      abduct + d * 0.2, abduct + d * 0.55, abduct + d * 0.8, abduct + d,
      1,
    ],
    ["115%", "115%", "0%", "0%", "-8%", "-55%", "-120%", "-150%", "-150%"]
  );
  // stays legible while lifting, then dissolves softly instead of snapping out
  const opacity = useTransform(
    p,
    [
      0, appear, appear + APPEAR_DUR * 0.8,
      abduct,
      abduct + d * 0.35, abduct + d * 0.7, abduct + d,
      1,
    ],
    [0, 0, 1, 1, 0.92, 0.38, 0, 0]
  );
  const rotate = useTransform(
    p,
    [abduct, abduct + d * 0.4, abduct + d],
    [0, -3, -10]
  );
  const scale = useTransform(
    p,
    [abduct, abduct + d * 0.5, abduct + d],
    [1, 0.92, 0.74]
  );
  const blur = useTransform(
    p,
    [0, appear, appear + APPEAR_DUR, abduct, abduct + d * 0.55, abduct + d, 1],
    [6, 6, 0, 0, 1.2, 4, 4]
  );
  const filter = useTransform(blur, (b) => `blur(${b}px)`);

  return (
    <motion.span
      style={{ y, opacity, rotate, scale, filter }}
      className="inline-block will-change-transform"
    >
      {char}
    </motion.span>
  );
}

/**
 * Scroll-driven "page turn" between sections. The big AHDAVERSE wordmark is
 * assembled letter by letter as you scroll down, then an alien UFO sweeps across
 * and abducts the letters one by one before the dark curtain wipes away into the
 * light second page. Every transform is derived from scroll progress, so
 * scrolling back up plays the exact reverse of scrolling down.
 */
export function PageTurn({
  id = "page-turn",
  heightClass = "h-[1100vh]",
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
  // duration-based, bounce-free spring: progress glides smoothly behind the
  // scroll and settles slowly after you stop, so both directions feel long & silky
  const p = useSpring(raw, { duration: 1.4, bounce: 0 });

  useEffect(() => {
    const update = () => {
      if (start === null) return;
      setInRange(scrollY.get() >= start - 180 && scrollY.get() <= start + range + 240);
    };
    update();
    return scrollY.on("change", update);
  }, [scrollY, start, range]);

  // wordmark opacity for the surrounding ornaments
  const wordOpacity = useTransform(p, [0, 0.06, 0.94, 0.98], [0, 1, 1, 0]);

  const glowX = useTransform(p, [0, 1], ["18%", "72%"]);
  const glowY = useTransform(p, [0, 1], ["28%", "68%"]);
  const glowOpacity = useTransform(p, [0, 0.07, 0.94, 0.99], [0, 0.9, 0.9, 0]);

  // UFO only enters once the long hold ends, then slowly tracks letters one by one
  const ufoX = useTransform(
    p,
    [0.22, 0.24, 0.94, 0.98],
    ["-38vw", "-38vw", "38vw", "38vw"]
  );
  const ufoY = useTransform(p, [0.24, 0.58, 0.94], ["-16vh", "-24vh", "-16vh"]);
  const ufoOpacity = useTransform(p, [0.22, 0.24, 0.94, 0.98], [0, 1, 1, 0]);
  const ufoRotate = useTransform(p, [0.24, 0.58, 0.94], [-6, 0, 6]);

  // Dark curtain dissolves softly upward + fades out after the letters are gone
  const curtainClip = useTransform(
    p,
    [0.96, 1],
    ["inset(0% 0% 0% 0%)", "inset(0% 0% 100% 0%)"]
  );
  const curtainFade = useTransform(p, [0.96, 1], [1, 0]);
  const stageOpacity = useTransform(p, [0, 0.06, 0.985, 1], [0, 1, 1, 0]);

  return (
    <div ref={ref} id={id} aria-hidden="true" className={`relative ${heightClass} bg-background`}>
      {inRange ? (
        <motion.div
          style={{ opacity: stageOpacity }}
          className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden"
        >
          <div className="absolute inset-0 z-0 bg-background" />

          <motion.div
            style={{ clipPath: curtainClip, opacity: curtainFade }}
            className="absolute inset-0 z-10 flex items-center justify-center bg-[#1A1B19]"
          >
            {/* drifting ambient glow */}
            <motion.div
              style={{ left: glowX, top: glowY, opacity: glowOpacity }}
              className="pointer-events-none absolute h-[70vmax] w-[70vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(14,124,134,0.28),rgba(233,196,70,0.10),transparent_70%)] blur-3xl"
            />

            {/* universe ornaments */}
            <motion.div
              style={{ opacity: wordOpacity }}
              className="pointer-events-none absolute inset-0"
            >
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
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 90, ease: "linear", repeat: Infinity }}
                className="absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#2FB3BD]/20"
              >
                <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#E9C446]/70 shadow-[0_0_12px_rgba(233,196,70,0.8)]" />
              </motion.div>
              <motion.div
                animate={{ y: [0, -14, 0] }}
                transition={{ duration: 7, ease: "easeInOut", repeat: Infinity }}
                className="absolute left-[8%] top-[22%] hidden sm:block"
              >
                <div className="relative h-14 w-14 rounded-full bg-[radial-gradient(circle_at_35%_30%,#2FB3BD,#0E7C86_70%,#0a5a62_100%)] opacity-80 shadow-[0_0_30px_rgba(47,179,189,0.35)]">
                  <span className="absolute left-1/2 top-1/2 h-3.5 w-24 -translate-x-1/2 -translate-y-1/2 rotate-[-22deg] rounded-full border border-[#E9C446]/55" />
                </div>
              </motion.div>
            </motion.div>

            {/* the wordmark, assembled and abducted letter by letter */}
            <div className="pointer-events-none flex select-none whitespace-nowrap font-condensed text-[16vw] uppercase leading-none tracking-[0.01em] text-[#FAFAF8]">
              {WORD.map((char, i) => (
                <WordLetter key={i} char={char} index={i} p={p} />
              ))}
            </div>

            {/* alien UFO sweeping across to beam up the letters */}
            <motion.div
              style={{ x: ufoX, y: ufoY, opacity: ufoOpacity, rotate: ufoRotate }}
              className="pointer-events-none absolute left-1/2 top-1/2 z-20"
            >
              <div className="relative -translate-x-1/2 -translate-y-1/2">
                {/* tractor beam reaching down to the wordmark */}
                <div className="mx-auto mt-[-2px] h-[24vh] w-40 bg-[linear-gradient(to_bottom,rgba(233,196,70,0.42),rgba(47,179,189,0.16)_55%,transparent)] [clip-path:polygon(38%_0%,62%_0%,100%_100%,0%_100%)] blur-[3px]" />
                <svg
                  viewBox="0 0 44 36"
                  fill="none"
                  className="absolute left-1/2 top-1/2 h-16 w-20 -translate-x-1/2 -translate-y-[115%] drop-shadow-[0_0_22px_rgba(47,179,189,0.8)]"
                >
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
            </motion.div>
          </motion.div>
        </motion.div>
      ) : null}
    </div>
  );
}
