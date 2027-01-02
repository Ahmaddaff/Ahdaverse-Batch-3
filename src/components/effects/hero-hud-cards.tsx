"use client";

import { motion } from "framer-motion";
import { Zap } from "lucide-react";

const float = (delay: number, distance = 8) => ({
  animate: { y: [0, -distance, 0] },
  transition: { duration: 5.5 + delay, delay, ease: "easeInOut" as const, repeat: Infinity },
});

const cardCls =
  "pointer-events-none absolute z-20 hidden rounded-xl border border-[#E3E1DA] bg-white/95 px-3.5 py-2.5 shadow-[0_12px_32px_-12px_rgba(26,27,25,0.18)] backdrop-blur-sm sm:block";

/** Floating cosmic HUD cards around the hero portrait (editorial palette). */
export function HeroHudCards() {
  return (
    <>
      {/* top-left: COSMIC RADAR / Signal Locked — kept clear of the fixed navbar after desktop portrait lift */}
      <motion.div style={{ left: "-2%", top: "23%" }} className={cardCls} {...float(0, 6)}>
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#0E7C86]/30 bg-[#0E7C86]/[0.06]">
            <span className="absolute inset-1.5 rounded-full border border-[#0E7C86]/35" />
            <span className="absolute inset-1.5 origin-center animate-[spin_4s_linear_infinite] rounded-full border-t-2 border-[#0E7C86]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#0E7C86]" />
          </div>
          <div className="leading-tight">
            <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-[#0E7C86]">
              Cosmic Radar
            </p>
            <p className="mt-0.5 text-xs font-bold text-[#1A1B19]">Signal Locked</p>
          </div>
        </div>
      </motion.div>

      {/* mid-right: FREQUENCY 432 Hz + animated bar chart */}
      <motion.div style={{ right: "-3%", top: "38%" }} className={cardCls} {...float(1.1, 7)}>
        <div className="flex items-center justify-between gap-3">
          <div className="leading-tight">
            <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-[#D08A2B]">
              Frequency
            </p>
            <p className="mt-0.5 font-mono text-[10px] text-[#5F625C]">432 Hz</p>
          </div>
          <div className="flex h-7 items-end gap-[3px]">
            {[9, 15, 22, 13, 26, 18, 24, 12, 20].map((h, i) => (
              <motion.span
                key={i}
                animate={{ height: [h * 0.55, h, h * 0.7] }}
                transition={{
                  duration: 1.6 + (i % 3) * 0.35,
                  delay: i * 0.12,
                  ease: "easeInOut",
                  repeat: Infinity,
                }}
                className={`w-[3px] rounded-full ${i % 3 === 1 ? "bg-[#E9C446]" : "bg-[#0E7C86]"}`}
              />
            ))}
          </div>
        </div>
      </motion.div>

      {/* bottom-left: CORE ENERGY / Batik x Cyber */}
      <motion.div style={{ left: "-4%", bottom: "17%" }} className={cardCls} {...float(2.0, 10)}>
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E9C446]/20 text-[#D08A2B]">
            <Zap className="h-4 w-4 fill-[#E9C446]" />
          </div>
          <div className="leading-tight">
            <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-[#5F625C]">
              Core Energy
            </p>
            <p className="mt-0.5 text-xs font-bold text-[#1A1B19]">Batik x Cyber</p>
          </div>
        </div>
      </motion.div>

      {/* bottom-right: coordinates */}
      <motion.div style={{ right: "-2%", bottom: "8%" }} className={cardCls} {...float(0.7, 6)}>
        <div className="flex items-center gap-2 font-mono text-[9px] text-[#5F625C]">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)]" />
          <span>ID: 7.15° S, 110.14° E</span>
        </div>
      </motion.div>
    </>
  );
}
