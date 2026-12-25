"use client";

import { motion } from "framer-motion";
import {
  GraduationCap,
  Languages as LanguagesIcon,
  MapPin,
  Quote,
  Sparkles,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { ScopePortrait } from "@/components/effects/scope-portrait";
import { SectionHeading } from "@/components/section-heading";
import { education, languages, profile } from "@/data/site-data";

const focusAreas = [
  "Web Development",
  "IoT & Embedded",
  "Leadership",
  "Public Relations",
];

export function About() {
  return (
    <motion.section
      id="about"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative scroll-mt-24 bg-background py-16"
    >
      <div className="container">
        <SectionHeading
          title="Tentang"
        />

        <div className="mt-8 grid min-w-0 items-start gap-6 lg:grid-cols-[320px_1fr]">
          {/* Left: photo + quick facts */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5 }}
            className="flex flex-col gap-4"
          >
            <ScopePortrait
              alt={`${profile.name} portrait`}
              realSrc="/images/profile-real-v9.png"
              aiSrc="/images/profile-ai-v9.png"
            />

            <Card className="border-arcade-line bg-arcade-card">
              <CardContent className="space-y-2.5 p-4 text-xs sm:text-sm">
                <p className="flex items-center gap-2 text-[#4E514B]">
                  <MapPin className="h-4 w-4 shrink-0 text-cyan-500" />
                  {profile.location}
                </p>
                <p className="flex items-start gap-2 text-[#4E514B]">
                  <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-cyan-500" />
                  <span>{profile.university} | {profile.major}</span>
                </p>
                <p className="flex items-center gap-2 text-[#4E514B]">
                  <Sparkles className="h-4 w-4 shrink-0 text-cyan-500" />
                  Focus: Web Development, IoT, Leadership
                </p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Right: bio — stacked tightly with no stretched empty gaps */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex min-w-0 flex-col justify-start gap-4"
          >
            <div>
              <div className="mb-2.5 inline-flex items-center gap-2 rounded-md border border-arcade-line bg-arcade-bg/70 px-2.5 py-1 font-mono text-[11px] text-[#5F625C]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                AHDAVERSE
              </div>
              <div className="text-[15px] leading-relaxed text-[#5F625C]">
                <p className="text-justify">{profile.bio}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-violet-400/20 bg-violet-500/5 p-5">
              <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-violet-300/70">
                <span>// motivation</span>
                <Quote className="h-4 w-4 text-violet-300" />
              </div>
              <p className="text-justify text-sm italic leading-relaxed text-[#4E514B]">
                {profile.motivation}
              </p>
            </div>

            <div className="rounded-2xl border border-arcade-line bg-arcade-card p-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#5F625C]">
                // focus areas
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {focusAreas.map((area) => (
                  <span
                    key={area}
                    className="rounded-full border border-cyan-400/20 bg-cyan-400/5 px-3 py-1.5 text-xs font-medium text-cyan-700/90 transition hover:border-cyan-400/50 hover:bg-cyan-400/10"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Education + Languages */}
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <Card className="border-arcade-line bg-arcade-card">
            <CardContent className="p-6">
              <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-[#1A1B19]">
                <GraduationCap className="h-5 w-5 text-cyan-600" />
                Education
              </h3>
              <div className="mt-5 space-y-5">
                {education.map((edu) => (
                  <div
                    key={edu.school}
                    className="relative border-l border-arcade-line pl-5"
                  >
                    <span
                      className={`absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full ${
                        edu.current
                          ? "bg-cyan-400 shadow-[0_0_10px_rgba(14, 124, 134,0.8)]"
                          : "bg-[#9A9C94]"
                      }`}
                    />
                    <p className="font-medium text-[#333632]">{edu.school}</p>
                    <p className="text-sm text-[#5F625C]">{edu.degree}</p>
                    <p className="mt-0.5 text-xs text-cyan-600/80">
                      {edu.period}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-arcade-line bg-arcade-card">
            <CardContent className="p-6">
              <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-[#1A1B19]">
                <LanguagesIcon className="h-5 w-5 text-violet-300" />
                Languages
              </h3>
              <div className="mt-5 space-y-5">
                {languages.map((lang) => (
                  <div key={lang.name}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-[#333632]">
                        {lang.name}
                      </span>
                      <span className="text-xs text-[#5F625C]">
                        {lang.level}
                      </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-arcade-card">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${lang.percent}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.section>
  );
}
