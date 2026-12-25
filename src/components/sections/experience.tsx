"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { Check } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/section-heading";
import { experiences } from "@/data/site-data";

export function Experience() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 85%", "end 65%"],
  });
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 28,
    mass: 0.4,
  });
  // UFO hovers along the leading tip of the timeline beam
  const ufoTop = useTransform(scaleY, (v) => `${v * 100}%`);
  const ufoTilt = useTransform(scaleY, (v) => `${-6 + v * 12}deg`);

  return (
    <motion.section
      id="experience"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative scroll-mt-24 bg-background py-24"
    >
      <div className="container">
        <SectionHeading
          title="Experience"
        />

        <div ref={ref} className="relative mx-auto mt-16 max-w-3xl">
          {/* beam track */}
          <div className="absolute bottom-2 left-[15px] top-2 w-[2px] bg-arcade-line" />
          <motion.div
            style={{ scaleY }}
            className="absolute bottom-2 left-[15px] top-2 w-[2px] origin-top bg-gradient-to-b from-[#0E7C86] via-[#0E7C86] to-[#E9C446] shadow-[0_0_14px_rgba(14, 124, 134,0.65)]"
          />
          {/* UFO hovering along the beam tip */}
          <motion.div
            style={{ top: ufoTop, x: "-50%", y: "-50%", rotate: ufoTilt }}
            className="pointer-events-none absolute left-[16px] z-20"
          >
            <Image
              src="/images/ufo.svg"
              alt=""
              width={46}
              height={38}
              className="h-[38px] w-[46px] drop-shadow-[0_0_12px_rgba(14,124,134,0.7)]"
            />
          </motion.div>

          <div className="space-y-10">
            {experiences.map((exp, index) => (
              <motion.div
                key={`${exp.org}-${exp.role}-${exp.period}`}
                initial={{ opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                className="relative pl-14"
              >
                {/* timeline node: space station docked on the beam */}
                <span className="absolute -left-1 top-1 z-10 flex h-10 w-10 items-center justify-center">
                  <span className="absolute inset-1 animate-ping rounded-full bg-[#0E7C86]/20" />
                  <Image
                    src="/images/space-station.svg"
                    alt=""
                    width={40}
                    height={40}
                    className="relative h-10 w-10 drop-shadow-[0_0_10px_rgba(14,124,134,0.45)]"
                  />
                </span>

                <Card className="p-5 transition-all duration-300 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-[#1A1B19]">
                      {exp.org}
                    </h3>
                    <Badge
                      variant="secondary"
                      className="shrink-0 font-mono text-[11px]"
                    >
                      {exp.period}
                    </Badge>
                  </div>

                  <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm font-medium text-cyan-600/90">
                    <span className="font-mono text-xs text-[#5F625C]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[#5F625C]">/</span>
                    {exp.role}
                  </p>

                  <ul className="mt-4 space-y-2">
                    {exp.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex gap-2.5 text-sm leading-relaxed text-[#5F625C]"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-cyan-500/70" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {exp.tags.map((tag) => (
                      <Badge key={tag} variant="outline">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
