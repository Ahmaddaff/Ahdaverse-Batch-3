"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export function SectionHeading({ title }: { title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  // gentle parallax drift as the heading passes through the viewport
  const drift = useTransform(scrollYProgress, [0, 1], [22, -18]);
  const lineScale = useTransform(scrollYProgress, [0.15, 0.6], [0, 1]);

  return (
    <div ref={ref} className="relative inline-block">
      <motion.h2
        style={{ y: drift }}
        initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="font-condensed text-5xl font-normal uppercase leading-[0.92] tracking-[0.01em] text-[#1A1B19] sm:text-6xl lg:text-[4.5rem]"
      >
        {title}
      </motion.h2>
      {/* thin teal rule that grows as the heading scrolls in */}
      <motion.span
        style={{ scaleX: lineScale }}
        aria-hidden="true"
        className="absolute -bottom-3 left-0 h-[2px] w-16 origin-left bg-[#0E7C86]/70"
      />
    </div>
  );
}
