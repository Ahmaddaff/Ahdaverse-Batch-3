"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { certificates, skDocuments } from "@/data/site-data";
import { backpackFrontSvgContent } from "@/lib/runner-gear";

const ALL_DOCS = [
  ...certificates.map((c) => c.image),
  ...skDocuments.map((s) => s.pages[0]),
];

const STEP = 0.13;
const FLY_DUR = 1.1;

/**
 * Interactive finish of the rescue: a close-up of the exact same backpack
 * Dafanda wore. Tap it -> flap opens -> all 14 documents leave the bag one by
 * one, break out of the game frame and fly all the way down, then the archive
 * page fades in.
 */
export function BagOpening({ onComplete }: { onComplete: () => void }) {
  const [opened, setOpened] = useState(false);
  const [origin, setOrigin] = useState({ x: 0, y: 0 });
  const doneRef = useRef(false);

  const handleOpen = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (opened) return;
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin({ x: r.left + r.width / 2, y: r.top + r.height * 0.28 });
    setOpened(true);
    const totalMs = (ALL_DOCS.length - 1) * STEP * 1000 + FLY_DUR * 1000 + 320;
    window.setTimeout(() => {
      if (doneRef.current) return;
      doneRef.current = true;
      onComplete();
    }, totalMs);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.55 }}
        className="absolute inset-0 z-50 flex items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_55%,rgba(255,253,246,0.92),rgba(242,241,237,0.96)_60%,rgba(233,231,223,0.98)_100%)]"
      >
        {/* soft light halo behind the bag */}
        <motion.div
          animate={
            opened
              ? { scale: [1, 1.7, 1.2], opacity: [0.4, 0.9, 0.25] }
              : { scale: [0.95, 1.06, 0.95], opacity: [0.3, 0.55, 0.3] }
          }
          transition={{ duration: opened ? 1.2 : 2.6, repeat: opened ? 0 : Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute h-[320px] w-[320px] rounded-full bg-[radial-gradient(closest-side,rgba(233,196,70,0.45),rgba(14,124,134,0.14),transparent_72%)] blur-xl"
        />

        {/* tap pulse ring — visual affordance only, no caption */}
        {!opened ? (
          <motion.span
            aria-hidden="true"
            animate={{ scale: [0.85, 1.25, 0.85], opacity: [0.55, 0, 0.55] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute h-[240px] w-[240px] rounded-full border-2 border-[#0E7C86]/40"
          />
        ) : null}

        {/* front view of the same backpack, zoomed in */}
        <button
          type="button"
          onClick={handleOpen}
          aria-label="Buka tas ransel Dafanda"
          className="relative z-20 cursor-pointer rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7C86]"
        >
          <motion.div
            animate={
              opened
                ? { scale: [1, 1.06, 0.96], y: [0, -6, 8], rotate: [0, -2, 2] }
                : { scale: [1, 1.035, 1], y: [0, -5, 0] }
            }
            transition={{
              duration: opened ? 0.75 : 2.4,
              repeat: opened ? 0 : Infinity,
              ease: "easeInOut",
            }}
          >
            <svg viewBox="0 0 160 220" className="h-[min(56vh,330px)] w-auto drop-shadow-[0_24px_32px_rgba(26,27,25,0.22)]">
              <AnimatePresence mode="sync">
                <motion.g
                  key={opened ? "open" : "closed"}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  dangerouslySetInnerHTML={{ __html: backpackFrontSvgContent({ open: opened }) }}
                />
              </AnimatePresence>
            </svg>
          </motion.div>
        </button>
      </motion.div>

      {/* documents leave the bag one by one and fly past the game frame downward */}
      {opened && typeof document !== "undefined"
        ? createPortal(
            <div className="pointer-events-none fixed inset-0 z-[90] overflow-visible">
              {ALL_DOCS.map((src, i) => {
                const spread = ((i % 7) - 3) * 62 + (i % 3) * 16;
                const fall = window.innerHeight - origin.y + 260;
                return (
                  <motion.div
                    key={`fly-${i}`}
                    aria-hidden="true"
                    initial={{ x: 0, y: 0, scale: 0.18, opacity: 0, rotate: 0 }}
                    animate={{
                      x: [0, spread * 0.45, spread],
                      y: [0, -56, fall],
                      scale: [0.18, 1, 0.72],
                      opacity: [0, 1, 1, 0],
                      rotate: (i % 2 === 0 ? -1 : 1) * (18 + (i % 5) * 14),
                    }}
                    transition={{
                      duration: FLY_DUR,
                      delay: 0.08 + i * STEP,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{ left: origin.x - 64, top: origin.y - 64 }}
                    className="absolute -ml-16 -mt-16 h-32 w-36 overflow-hidden rounded-lg border-[3px] border-[#FAFAF8] bg-[#FAFAF8] shadow-[0_18px_34px_rgba(26,27,25,0.24)]"
                  >
                    <Image src={src} alt="" fill sizes="144px" className="object-cover" />
                  </motion.div>
                );
              })}
            </div>,
            document.body
          )
        : null}
    </>
  );
}
