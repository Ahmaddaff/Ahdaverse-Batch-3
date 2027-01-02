"use client";

import { TypingText } from "@/components/effects/typing-text";

/**
 * A quiet, ambient universe touch: one small UFO drifts smoothly along a soft
 * fading arc toward the portrait in the neighbouring column, its gentle beam
 * travelling with it. No harsh HUD chrome — just a calm, natural motion.
 */
export function AlienJourney() {
  return (
    <div className="mt-6 flex flex-1 flex-col justify-center overflow-hidden rounded-2xl border border-[#0E7C86]/15 bg-[#0E7C86]/[0.02] px-4 py-4">
      {/* flight lane */}
      <div className="relative w-full">
        <svg
          viewBox="0 0 600 122"
          className="h-[122px] w-full overflow-visible"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            {/* smooth gliding arc from the right toward the portrait on the left */}
            <path id="ufo-flight-path" d="M 560 78 C 440 26, 250 22, 118 70" />
            {/* trajectory fades softly at both ends so it doesn't look like a wire */}
            <linearGradient id="trailFade" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stopColor="#0E7C86" stopOpacity="0" />
              <stop offset="22%" stopColor="#0E7C86" stopOpacity="0.28" />
              <stop offset="78%" stopColor="#0E7C86" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#0E7C86" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="destGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#E9C446" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#E9C446" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ufoBeam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E9C446" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#E9C446" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* a few soft, slowly breathing stars */}
          {[
            [150, 30, 1.2], [235, 92, 1], [320, 26, 1.3], [410, 96, 1],
            [495, 40, 1.1], [545, 96, 0.9], [190, 100, 0.9], [370, 68, 1],
          ].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#0E7C86">
              <animate
                attributeName="opacity"
                values="0.12;0.55;0.12"
                dur={`${3.4 + (i % 4) * 0.7}s`}
                begin={`${(i % 5) * 0.4}s`}
                repeatCount="indefinite"
              />
            </circle>
          ))}

          {/* faint, fading trajectory */}
          <path
            d="M 560 78 C 440 26, 250 22, 118 70"
            stroke="url(#trailFade)"
            strokeWidth="1.2"
            strokeDasharray="3 9"
            strokeLinecap="round"
          />

          {/* soft destination glow near the portrait — breathes gently */}
          <g transform="translate(112 70)">
            <circle r="30" fill="url(#destGlow)">
              <animate attributeName="opacity" values="0.4;0.9;0.4" dur="4.5s" repeatCount="indefinite" />
            </circle>
            <circle r="9" fill="none" stroke="#0E7C86" strokeOpacity="0.22" strokeWidth="1">
              <animate attributeName="r" values="8;14;8" dur="4.5s" repeatCount="indefinite" />
              <animate attributeName="stroke-opacity" values="0.3;0.06;0.3" dur="4.5s" repeatCount="indefinite" />
            </circle>
            <circle r="2.6" fill="#0E7C86" fillOpacity="0.55" />
          </g>

          {/* the UFO drifts along the arc; its beam travels with it */}
          <g>
            <animateMotion
              dur="9s"
              repeatCount="indefinite"
              rotate="0"
              keyPoints="0;1;1"
              keyTimes="0;0.82;1"
              calcMode="spline"
              keySplines="0.42 0 0.22 1; 0 0 1 1"
            >
              <mpath href="#ufo-flight-path" />
            </animateMotion>
            <g>
              {/* gentle hover + banking */}
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 0; 0 -4; 0 0"
                dur="3.2s"
                repeatCount="indefinite"
              />
              {/* soft beam emanating from the saucer itself */}
              <path d="M -5 6 L -16 40 L 16 40 L 5 6 Z" fill="url(#ufoBeam)">
                <animate attributeName="opacity" values="0.5;0.9;0.5" dur="3.2s" repeatCount="indefinite" />
              </path>
              <image href="/images/ufo.svg" x="-23" y="-19" width="46" height="38" />
            </g>
          </g>
        </svg>

        {/* understated hint pointing toward the portrait */}
        <span className="pointer-events-none absolute bottom-0 left-1 font-mono text-[9px] lowercase tracking-[0.12em] text-[#0E7C86]/55">
          menuju foto profil
        </span>
      </div>

      {/* quiet mission log */}
      <div className="mt-2 font-mono text-[11px] leading-relaxed text-[#5F625C]">
        <p className="text-[#0E7C86]">
          <TypingText text="$ ahdaverse --status" speed={70} pause={3200} />
        </p>
        <p className="mt-1.5 text-[#5F625C]/85">
          Web Development · IoT &amp; Embedded · Leadership
        </p>
      </div>
    </div>
  );
}
