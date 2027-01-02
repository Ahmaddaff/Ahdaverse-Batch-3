"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

type Props = {
  alt: string;
  realSrc: string;
  aiSrc: string;
};

const SCOPE = 150;

/**
 * ScopePortrait — a small, soft organic window follows the cursor and cross-fades
 * from photo 1 (campus/SEMA) to photo 2 (AI/HUD look). It is a transition, not a
 * zoom: both images share the exact same frame, aspect and abstract blob shape,
 * and the revealed layer is counter-translated by the window offset so the two
 * stay perfectly registered with no ghosting or doubled limbs.
 */
export function ScopePortrait({ alt, realSrc, aiSrc }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [box, setBox] = useState({ w: 300, h: 281 });

  const cx = useMotionValue(0);
  const cy = useMotionValue(0);
  const sx = useSpring(cx, { stiffness: 200, damping: 26, mass: 0.45 });
  const sy = useSpring(cy, { stiffness: 200, damping: 26, mass: 0.45 });

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width && r.height) setBox({ w: r.width, h: r.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const update = (clientX: number, clientY: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    cx.set(clientX - r.left);
    cy.set(clientY - r.top);
  };

  const onEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    update(e.clientX, e.clientY);
    setActive(true);
  };
  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (active) update(e.clientX, e.clientY);
  };
  const onTouch = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (t) update(t.clientX, t.clientY);
    setActive(true);
  };

  // Window position (centered on cursor)
  const scopeLeft = useTransform(sx, (v) => v - SCOPE / 2);
  const scopeTop = useTransform(sy, (v) => v - SCOPE / 2);
  // Revealed layer counter-translates so its pixels stay registered with photo 1
  const aiLeft = useTransform(sx, (v) => -(v - SCOPE / 2));
  const aiTop = useTransform(sy, (v) => -(v - SCOPE / 2));

  return (
    <div
      ref={ref}
      onMouseEnter={onEnter}
      onMouseMove={onMove}
      onMouseLeave={() => setActive(false)}
      onTouchStart={onTouch}
      onTouchMove={onTouch}
      onTouchEnd={() => setActive(false)}
      className="relative mx-auto aspect-[1280/1197] w-[260px] cursor-crosshair sm:w-[280px] lg:mx-0 lg:w-[300px]"
      style={{
        maskImage:
          "linear-gradient(to bottom, #000 70%, rgba(0,0,0,0.72) 84%, rgba(0,0,0,0.28) 94%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, #000 70%, rgba(0,0,0,0.72) 84%, rgba(0,0,0,0.28) 94%, transparent 100%)",
      }}
    >
      {/* soft static aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[105%] w-[115%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(14,124,134,0.14),rgba(26,27,25,0.06),transparent_72%)] blur-3xl"
      />

      {/* base: photo 1 (campus/SEMA, cropped to the exact same frame as photo 2) */}
      <Image
        src={realSrc}
        alt={alt}
        fill
        sizes="(max-width: 640px) 260px, (max-width: 1024px) 280px, 300px"
        quality={95}
        className="object-cover object-center"
      />

      {/* small organic cursor-following scope: no ring, feathered natural edge */}
      {!reduced ? (
        <motion.div
          aria-hidden="true"
          style={{ left: scopeLeft, top: scopeTop }}
          animate={{ opacity: active ? 1 : 0 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="organic-scope pointer-events-none absolute z-20 overflow-hidden"
        >
          <motion.div
            style={{ left: aiLeft, top: aiTop, width: box.w, height: box.h }}
            className="absolute"
          >
            <Image
              src={aiSrc}
              alt=""
              aria-hidden="true"
              fill
              sizes="300px"
              quality={95}
              className="object-cover object-center"
            />
          </motion.div>
        </motion.div>
      ) : null}
    </div>
  );
}
