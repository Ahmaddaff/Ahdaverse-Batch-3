"use client";

import { useEffect, useRef, useState } from "react";

const BRAND = "AHDAVERSE";
const DURATION = 2800; // Calm, responsive, refined timing (ms)
const RX = 228;
const RY = 72;
const CX = 260;
const CY = 130;

type Phase = "idle" | "active" | "pulsing" | "exiting" | "lifted";

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * AHDAVERSE frosted-glass loading page (ported from the standalone loading HTML).
 *
 * A razor-thin tilted elliptical orbit echoes the hero portrait; a teal planet-node
 * glides along the ellipse via requestAnimationFrame while the condensed wordmark
 * reveals letter by letter from a masked baseline. On completion the node pulses,
 * the typography and orbit fade in place, and the frosted curtain dissolves slowly
 * to uncover the real dashboard beneath — which is never modified.
 */
export function Preloader() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [done, setDone] = useState(false);
  const orbitalNodeRef = useRef<SVGGElement>(null);
  const reducedRef = useRef(false);

  // lock scroll while the curtain is up
  useEffect(() => {
    document.body.style.overflow = done ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [done]);

  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const updateOrbitNode = (progress: number) => {
      const startAngle = Math.PI * 1.08;
      const endAngle = startAngle + Math.PI * 2;
      const angle = startAngle + (endAngle - startAngle) * progress;
      const x = CX + RX * Math.cos(angle);
      const y = CY + RY * Math.sin(angle);
      orbitalNodeRef.current?.setAttribute(
        "transform",
        `translate(${x.toFixed(2)}, ${y.toFixed(2)})`
      );
    };

    const timers: number[] = [];
    let rafId = 0;
    let startTime: number | null = null;

    const triggerExit = () => {
      setPhase("pulsing");
      timers.push(window.setTimeout(() => setPhase("exiting"), 300));
      // Everything fades in place, then the frosted curtain dissolves slowly into the dashboard
      timers.push(window.setTimeout(() => setPhase("lifted"), 700));
      timers.push(window.setTimeout(() => setDone(true), 2400));
    };

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const linear = Math.min(elapsed / DURATION, 1);
      updateOrbitNode(easeInOutCubic(linear));
      if (linear < 1) {
        rafId = requestAnimationFrame(animate);
      } else {
        triggerExit();
      }
    };

    const startSequence = () => {
      setPhase("idle");
      updateOrbitNode(0);
      requestAnimationFrame(() => {
        timers.push(
          window.setTimeout(() => {
            if (reducedRef.current) {
              setPhase("lifted");
              timers.push(window.setTimeout(() => setDone(true), 120));
              return;
            }
            setPhase("active");
            rafId = requestAnimationFrame(animate);
          }, 80)
        );
      });
    };

    startSequence();

    return () => {
      cancelAnimationFrame(rafId);
      timers.forEach((t) => clearTimeout(t));
    };
  }, []);

  if (done) return null;

  const cls = [
    phase === "active" ? "is-active" : "",
    phase === "pulsing" ? "is-active is-pulsing" : "",
    phase === "exiting" || phase === "lifted" ? "is-active is-exiting" : "",
    phase === "lifted" ? "is-curtain-lifted" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div id="preloader" className={cls} role="status" aria-live="polite" aria-label="Memuat AHDAVERSE">
      <div className="relative z-10 flex flex-col items-center justify-center px-6">
        <div className="orbit-stage">
          {/* Razor-thin tilted elliptical orbit echoing the hero portrait */}
          <svg
            className="orbit-svg"
            viewBox="0 0 520 260"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <filter id="tealGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <g transform="rotate(-11 260 130)">
              <ellipse
                cx="260"
                cy="130"
                rx="228"
                ry="72"
                stroke="#CBD5E1"
                strokeWidth="1"
              />
              <ellipse
                cx="260"
                cy="130"
                rx="202"
                ry="58"
                stroke="#141619"
                strokeOpacity="0.09"
                strokeWidth="0.75"
                strokeDasharray="3 8"
              />

              {/* Gliding teal/cyan planet-node */}
              <g ref={orbitalNodeRef} transform="translate(32, 130)">
                <circle id="orbital-node-halo" cx="0" cy="0" r="6" fill="#14B8A6" opacity="0.22" />
                <circle cx="0" cy="0" r="3.8" fill="#0F766E" filter="url(#tealGlow)" />
                <circle cx="0" cy="0" r="1.4" fill="#FFFFFF" />
              </g>
            </g>
          </svg>

          {/* Bold condensed masked letter-by-letter wordmark */}
          <div className="relative z-10 flex flex-col items-center">
            <h1
              className="wordmark-mask font-condensed text-5xl uppercase tracking-[0.02em] text-[#141619] select-none sm:text-7xl md:text-[84px]"
              aria-label="AHDAVERSE"
            >
              {[...BRAND].map((char, idx) => (
                <span key={idx} className="char-wrap">
                  <span
                    className="char-inner"
                    style={{ transitionDelay: `${0.12 + idx * 0.045}s` }}
                  >
                    {char}
                  </span>
                </span>
              ))}
            </h1>
          </div>
        </div>
      </div>
    </div>
  );
}
