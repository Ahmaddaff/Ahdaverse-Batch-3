"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Award, FileText, Landmark, Trophy } from "lucide-react";

import { Counter } from "@/components/effects/counter";
import { SectionHeading } from "@/components/section-heading";
import { certificates, skDocuments, stats } from "@/data/site-data";

const highlights = [
  {
    icon: Landmark,
    title: "Ketua Umum Senat Mahasiswa",
    detail: "Universitas Amikom Purwokerto · 2026",
  },
  {
    icon: Trophy,
    title: "Juara 3 Indoneris IoT",
    detail: "Indonesia National IT Competition · 2026",
  },
  {
    icon: Award,
    title: `${certificates.length} Sertifikat`,
    detail: "Kepanitiaan, seminar & kompetisi",
  },
  {
    icon: FileText,
    title: `${skDocuments.length} Surat Keputusan`,
    detail: "Pengabdian masyarakat & kepengurusan organisasi",
  },
];

export function Achievements() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const glowY = useTransform(scrollYProgress, [0, 1], ["10%", "-10%"]);
  const glowOpacity = useTransform(scrollYProgress, [0, 0.4, 0.7, 1], [0, 0.8, 0.8, 0]);

  return (
    <motion.section
      id="achievements"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative scroll-mt-24 overflow-hidden bg-background py-24"
    >
      <motion.div
        aria-hidden="true"
        style={{ y: glowY, opacity: glowOpacity }}
        className="pointer-events-none absolute left-1/2 top-1/2 -z-0 h-[60vmax] w-[60vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(14,124,134,0.08),rgba(233,196,70,0.04),transparent_70%)] blur-3xl"
      />
      <div ref={ref} className="container relative z-10">
        <SectionHeading title="Pencapaian" />

        {/* impact numbers — count up from 1 to target */}
        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: (i % 6) * 0.05 }}
              whileHover={{ y: -4 }}
              className="rounded-2xl border border-arcade-line bg-arcade-card px-4 py-6 text-center transition-colors hover:border-[#0E7C86]/40"
            >
              <p className="font-condensed text-4xl uppercase leading-none text-[#0E7C86] sm:text-5xl">
                <Counter to={s.value} suffix={s.suffix} from={1} />
              </p>
              <p className="mt-3 text-[11px] leading-snug text-[#5F625C]">
                {s.label}
              </p>
            </motion.div>
          ))}
        </div>

        {/* selected highlights + a live typing terminal pill */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {highlights.map((h, i) => (
            <motion.div
              key={h.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: (i % 2) * 0.07 }}
              whileHover={{ y: -3 }}
              className="flex items-center gap-4 rounded-2xl border border-arcade-line bg-arcade-card/70 px-5 py-4 transition-colors hover:border-[#0E7C86]/40"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#0E7C86]/25 bg-[#0E7C86]/10 text-[#0E7C86]">
                <h.icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h3 className="font-condensed text-lg uppercase tracking-wide text-[#1A1B19]">
                  {h.title}
                </h3>
                <p className="mt-0.5 text-xs text-[#5F625C]">{h.detail}</p>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </motion.section>
  );
}
