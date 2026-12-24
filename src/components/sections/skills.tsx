"use client";

import { motion } from "framer-motion";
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
  return (
    <motion.section
      id="skills"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7 }}
      className="relative scroll-mt-24 bg-background py-24"
    >
      <div className="container">
        <SectionHeading
          title="Skills"
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {skillCategories.map((category, i) => {
            const Icon = iconMap[category.icon] ?? Wrench;
            return (
              <motion.div
                key={category.title}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.4, delay: (i % 3) * 0.07 }}
                className="flex flex-col rounded-2xl border border-arcade-line bg-[#F2F5F3] p-6 transition-colors hover:border-[#0E7C86]/40"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0E7C86]/10 text-[#0E7C86]">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-condensed text-2xl uppercase leading-tight tracking-wide text-[#1A1B19]">
                  {category.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5F625C]">
                  {descriptions[category.title] ?? ""}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {category.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 rounded-md bg-white/90 px-2.5 py-1 text-xs font-medium text-[#333632] ring-1 ring-arcade-line"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#0E7C86]" />
                      {skill}
                    </span>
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
