"use client";

import { motion } from "framer-motion";
import { Award, FileText, Landmark, Trophy } from "lucide-react";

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
    detail: "Pengabdian masyarakat & kepemimpinan",
  },
];

export function Achievements() {
  return (
    <motion.section
      id="achievements"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative scroll-mt-24 overflow-hidden bg-background py-24"
    >
      <div className="container">
        <SectionHeading title="Pencapaian" />

        {/* impact numbers */}
        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: (i % 6) * 0.05 }}
              className="rounded-2xl border border-arcade-line bg-arcade-card px-4 py-6 text-center"
            >
              <p className="font-condensed text-4xl uppercase leading-none text-[#0E7C86] sm:text-5xl">
                {s.value}
                {s.suffix}
              </p>
              <p className="mt-3 text-[11px] leading-snug text-[#5F625C]">
                {s.label}
              </p>
            </motion.div>
          ))}
        </div>

        {/* selected highlights */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {highlights.map((h, i) => (
            <motion.div
              key={h.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: (i % 2) * 0.07 }}
              className="flex items-center gap-4 rounded-2xl border border-arcade-line bg-arcade-card/70 px-5 py-4"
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
