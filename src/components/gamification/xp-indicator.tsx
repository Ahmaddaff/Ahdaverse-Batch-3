"use client";

import { motion } from "framer-motion";

import { useXp } from "@/components/providers/xp-provider";

/**
 * Compact navbar XP read-out. Level + a thin progress bar keep the bar calm;
 * full numbers remain available in the tooltip and the Achievements section.
 */
export function XpIndicator() {
  const { level, title, xpInLevel, xpForNext, progress, xp } = useXp();
  const percent = Math.round(progress * 100);

  return (
    <div
      className="hidden items-center gap-2 sm:flex"
      title={`Level ${level} | ${title} · ${xpInLevel}/${xpForNext} XP · ${xp} XP total`}
    >
      <div className="flex h-8 items-center gap-2 rounded-full border border-arcade-line bg-arcade-card px-3">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#5F625C]">
          LV
        </span>
        <span className="font-display text-xs font-extrabold leading-none text-[#1A1B19]">
          {level}
        </span>
        <div
          className="h-1 w-10 overflow-hidden rounded-full bg-arcade-line"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`XP progress to level ${level + 1}`}
        >
          <motion.div
            className="h-full rounded-full bg-[#0E7C86]"
            initial={false}
            animate={{ width: `${percent}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 18 }}
          />
        </div>
      </div>
    </div>
  );
}
