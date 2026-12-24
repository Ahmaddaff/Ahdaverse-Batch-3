"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import {
  Cpu,
  LayoutTemplate,
  Server,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react";

import { SectionHeading } from "@/components/section-heading";
import { skillCategories } from "@/data/site-data";

const iconMap: Record<string, LucideIcon> = {
  layout: LayoutTemplate,
  server: Server,
  cpu: Cpu,
  wrench: Wrench,
  users: Users,
  sparkles: Sparkles,
};

const descriptions: Record<string, string> = {
  Frontend: "Antarmuka web yang cepat, responsif, dan nyaman dipakai.",
  Backend: "Logika server, API, dan pengelolaan data yang rapi.",
  "IoT & Embedded": "Perangkat keras, sensor, dan telemetri real-time.",
  Tools: "Perangkat kerja harian untuk membangun dan rilis produk.",
  "Creative & Motion": "Animasi, visual 3D, dan detail interaksi yang hidup.",
  "Soft Skills": "Kolaborasi, kepemimpinan, dan komunikasi yang efektif.",
};

export function Skills() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const glowY = useTransform(scrollYProgress, [0, 1], ["12%", "-12%"]);
  const glowOpacity = useTransform(scrollYProgress, [0, 0.4, 0.7, 1], [0, 0.75, 0.75, 0]);

  return (
    <motion.section
      id="skills"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7 }}
      className="relative scroll-mt-24 overflow-hidden bg-background py-24"
    >
      <motion.div
        aria-hidden="true"
        style={{ y: glowY, opacity: glowOpacity }}
        className="pointer-events-none absolute left-1/2 top-1/2 -z-0 h-[60vmax] w-[60vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(14,124,134,0.08),rgba(233,196,70,0.04),transparent_70%)] blur-3xl"
      />
      <div ref={ref} className="container relative z-10">
        <SectionHeading title="Skills" />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {skillCategories.map((category, i) => {
            const Icon = iconMap[category.icon] ?? Wrench;
            return (
              <motion.div
                key={category.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: (i % 3) * 0.07 }}
                whileHover={{ y: -6 }}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-arcade-line bg-[#F2F5F3] p-6 transition-colors hover:border-[#0E7C86]/50 hover:shadow-[0_18px_40px_-24px_rgba(14,124,134,0.28)]"
              >
                {/* cursor-following teal spotlight */}
                <motion.div
                  aria-hidden="true"
                  whileHover={{ opacity: 1 }}
                  initial={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[radial-gradient(closest-side,rgba(14,124,134,0.16),transparent_70%)] blur-xl"
                />
                {/* animated orbit ring behind the icon */}
                <motion.span
                  aria-hidden="true"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 18 + i * 2, ease: "linear", repeat: Infinity }}
                  className="pointer-events-none absolute left-4 top-4 h-10 w-10 rounded-full border border-dashed border-[#0E7C86]/20"
                />
                <motion.span
                  initial={{ boxShadow: "0 0 0 0 rgba(14,124,134,0)" }}
                  whileHover={{ boxShadow: "0 0 22px 2px rgba(14,124,134,0.22)" }}
                  className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#0E7C86]/10 text-[#0E7C86] transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105"
                >
                  <Icon className="h-5 w-5" />
                </motion.span>
                <h3 className="mt-4 font-condensed text-2xl uppercase leading-tight tracking-wide text-[#1A1B19]">
                  {category.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5F625C]">
                  {descriptions[category.title] ?? ""}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {category.skills.map((skill, k) => (
                    <motion.span
                      key={skill}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.25, delay: k * 0.025 }}
                      whileHover={{ y: -2, borderColor: "rgba(14,124,134,0.55)" }}
                      className="inline-flex cursor-default items-center gap-1.5 rounded-md bg-white/90 px-2.5 py-1 text-xs font-medium text-[#333632] ring-1 ring-arcade-line transition-colors"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#0E7C86] transition-transform group-hover:scale-125" />
                      {skill}
                    </motion.span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
