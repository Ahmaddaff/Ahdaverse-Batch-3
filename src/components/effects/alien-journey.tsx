"use client";

import { motion } from "framer-motion";
import { TypingText } from "@/components/effects/typing-text";

/**
 * Alien journey telemetry: a UFO cruises along a curved dashed flight path from
 * the right and locks onto the destination beacon on the left, which points at
 * the portrait photo in the neighbouring column.
 */
export function AlienJourney() {
  return (
    <div className="mt-6 flex flex-1 flex-col justify-center overflow-hidden rounded-2xl border border-dashed border-[#0E7C86]/25 bg-[#0E7C86]/[0.025] px-4 py-4">
      {/* flight lane */}
      <div className="relative w-full">
        <svg
          viewBox="0 0 600 118"
          className="h-[118px] w-full overflow-visible"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <path id="ufo-flight-path" d="M 566 66 C 430 8, 250 12, 86 66" />
            <linearGradient id="beamFade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E9C446" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#E9C446" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* twinkling starfield */}
          {[
            [120, 26, 1.4], [210, 96, 1.1], [310, 22, 1.6], [405, 98, 1.2],
            [500, 30, 1.3], [545, 96, 1], [160, 100, 1], [355, 78, 1.2],
            [270, 44, 1], [460, 52, 1.4], [70, 34, 1.2], [585, 60, 1],
          ].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#0E7C86">
              <animate
                attributeName="opacity"
                values="0.15;0.8;0.15"
                dur={`${2.4 + (i % 4) * 0.6}s`}
                begin={`${(i % 5) * 0.35}s`}
                repeatCount="indefinite"
              />
            </circle>
          ))}

          {/* curved dotted trajectory */}
          <path
            d="M 566 66 C 430 8, 250 12, 86 66"
            stroke="#0E7C86"
            strokeOpacity="0.3"
            strokeWidth="1.2"
            strokeDasharray="4 8"
            strokeLinecap="round"
          />
          <path
            d="M 86 66 L 26 66"
            stroke="#0E7C86"
            strokeOpacity="0.18"
            strokeWidth="1"
            strokeDasharray="2 6"
          />

          {/* destination beacon at left (aimed at the portrait) */}
          <g transform="translate(86 66)">
            <circle r="20" fill="none" stroke="#0E7C86" strokeOpacity="0.22" strokeWidth="1">
              <animate attributeName="r" values="14;26;14" dur="3.2s" repeatCount="indefinite" />
              <animate attributeName="stroke-opacity" values="0.35;0.05;0.35" dur="3.2s" repeatCount="indefinite" />
            </circle>
            <circle r="11" fill="#FAFAF8" stroke="#0E7C86" strokeOpacity="0.4" strokeWidth="1" />
            <circle r="4" fill="#0E7C86" />
            <circle r="1.6" fill="#E9C446" />
            {/* tractor beam pulsing when the UFO arrives */}
            <path d="M -12 8 L -22 46 L 22 46 L 12 8 Z" fill="url(#beamFade)">
              <animate attributeName="opacity" values="0;0.1;0.75;0.2;0" dur="7s" keyTimes="0;0.65;0.8;0.9;1" repeatCount="indefinite" />
            </path>
          </g>

          {/* the UFO travelling the path toward the portrait */}
          <g>
            <animateMotion dur="7s" repeatCount="indefinite" rotate="0" keyPoints="0;1;1" keyTimes="0;0.78;1" calcMode="linear">
              <mpath href="#ufo-flight-path" />
            </animateMotion>
            <image href="/images/ufo.svg" x="-26" y="-22" width="52" height="44" />
          </g>
        </svg>

        {/* destination caption pointing to the portrait on the left */}
        <div className="pointer-events-none absolute -left-1 top-1 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#0E7C86]/80">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#0E7C86]" />
          Tujuan: Foto Profil
        </div>
        <div className="pointer-events-none absolute right-1 top-1 font-mono text-[9px] uppercase tracking-[0.16em] text-[#5F625C]/70">
          Misi: Abduction
        </div>
      </div>

      {/* mission log */}
      <div className="mt-2 font-mono text-[11px] leading-relaxed text-[#5F625C]">
        <p className="text-[#0E7C86]">
          <TypingText text="$ ahdaverse --status" speed={70} pause={2600} />
        </p>
        <motion.p
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="mt-1.5"
        >
          ORBIT: Web Development · IoT &amp; Embedded · Leadership
        </motion.p>
        <div className="mt-2 flex items-center gap-1.5">
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.span
              key={i}
              animate={{ opacity: [0.25, 1, 0.25], scale: [0.85, 1.15, 0.85] }}
              transition={{ duration: 1.8, delay: i * 0.18, repeat: Infinity, ease: "easeInOut" }}
              className="h-1.5 w-1.5 rounded-full bg-[#0E7C86]"
            />
          ))}
          <span className="ml-2 text-[10px] uppercase tracking-[0.2em] text-[#0E7C86]/80">
            signal aktif
          </span>
        </div>
      </div>
    </div>
  );
}
