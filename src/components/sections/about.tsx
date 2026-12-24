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
import { Counter } from "@/components/effects/counter";
import { ScopePortrait } from "@/components/effects/scope-portrait";
import { SectionHeading } from "@/components/section-heading";
import { education, languages, profile, stats } from "@/data/site-data";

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
      className="relative scroll-mt-24 bg-background py-24"
    >
      <div className="container">
        <SectionHeading
          title="Tentang"
        />

        <div className="mt-14 grid min-w-0 items-start gap-8 lg:grid-cols-[0.82fr_1.18fr]">
          {/* Left: photo + quick facts */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5 }}
            className="flex flex-col gap-6"
          >
            <ScopePortrait
              alt={`${profile.name} portrait`}
              realSrc="/images/profile-real-v7.png"
              aiSrc="/images/profile-ai-v7.png"
            />

            <Card className="flex flex-1 flex-col border-arcade-line bg-arcade-card">
              <CardContent className="flex flex-1 flex-col justify-center space-y-3 p-5 text-sm">
                <p className="flex items-center gap-2.5 text-[#4E514B]">
                  <MapPin className="h-4 w-4 shrink-0 text-cyan-500" />
                  {profile.location}
                </p>
                <p className="flex items-center gap-2.5 text-[#4E514B]">
                  <GraduationCap className="h-4 w-4 shrink-0 text-cyan-500" />
                  {profile.university} | {profile.major}
                </p>
                <p className="flex items-center gap-2.5 text-[#4E514B]">
                  <Sparkles className="h-4 w-4 shrink-0 text-cyan-500" />
                  Focus: Web Development, IoT, Leadership
                </p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Right: bio */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex h-full min-w-0 flex-col"
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-md border border-arcade-line bg-arcade-bg/70 px-2.5 py-1 font-mono text-[11px] text-[#5F625C]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              AHDAVERSE
            </div>
            <div className="space-y-4 text-[15px] leading-relaxed text-[#5F625C]">
              <p className="text-justify">{profile.bio}</p>
            </div>

            <div className="mt-6 rounded-2xl border border-violet-400/20 bg-violet-500/5 p-5">
              <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-violet-300/70">
                // motivation
              </div>
              <Quote className="h-5 w-5 text-violet-300" />
              <p className="mt-2 text-justify text-sm italic leading-relaxed text-[#4E514B]">
                {profile.motivation}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-arcade-line bg-arcade-card p-4 text-center transition hover:border-cyan-400/40 hover:shadow-[0_0_24px_rgba(14, 124, 134,0.12)]"
                >
                  <p className="font-display text-3xl font-bold text-gradient text-glow">
                    <Counter to={stat.value} suffix={stat.suffix} />
                  </p>
                  <p className="mt-1 font-mono text-[10px] uppercase leading-snug tracking-wider text-[#5F625C]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            {/* focus areas — pinned to the bottom so it lines up with the left card */}
            <div className="mt-auto rounded-2xl border border-arcade-line bg-arcade-card p-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#5F625C]">
                // focus areas
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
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
        <div className="mt-12 grid gap-6 md:grid-cols-2">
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
