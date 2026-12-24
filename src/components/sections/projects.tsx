"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, Github } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/section-heading";
import { projects } from "@/data/site-data";

/* HD project covers (1200x750, 16:10) shipped in public/images/project-covers */
const coverImages = [
  "/images/project-covers/cover-1.webp",
  "/images/project-covers/cover-2.webp",
  "/images/project-covers/cover-3.webp",
  "/images/project-covers/cover-4.webp",
];

export function Projects() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.4,
  });
  const cardsY = useTransform(smooth, [0, 1], [26, -26]);
  const glowY = useTransform(smooth, [0, 1], ["12%", "-12%"]);
  const glowOpacity = useTransform(smooth, [0, 0.4, 0.7, 1], [0, 0.85, 0.85, 0]);

  return (
    <motion.section
      ref={ref}
      id="projects"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative scroll-mt-24 overflow-hidden bg-background py-24"
    >
      <motion.div
        aria-hidden="true"
        style={{ y: glowY, opacity: glowOpacity }}
        className="pointer-events-none absolute left-1/2 top-1/2 -z-0 h-[70vmax] w-[70vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(14,124,134,0.09),rgba(233,196,70,0.05),transparent_70%)] blur-3xl"
      />
      <div className="container relative z-10">
        <SectionHeading
          title="Projects"
        />

        <motion.div style={{ y: cardsY }} className="mt-12 grid gap-10 sm:grid-cols-2">
          {projects.map((project, i) => {
            return (
              <motion.article
                key={project.title}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: (i % 2) * 0.08 }}
                className="group flex flex-col"
              >
                {/* HD cover banner */}
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-arcade-line bg-[#0E7C86] transition-transform duration-500 group-hover:-translate-y-1">
                  <Image
                    src={coverImages[i % coverImages.length]}
                    alt={`${project.title} cover`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 600px"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    priority={i < 2}
                  />
                </div>

                {/* meta + title + description + pills */}
                <p className="mt-4 font-mono text-[11px] uppercase tracking-wider text-[#0E7C86]">
                  {project.category}
                </p>
                <h3 className="mt-1 font-condensed text-2xl uppercase leading-tight tracking-wide text-[#1A1B19]">
                  {project.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#5F625C]">
                  {project.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-arcade-line bg-arcade-card px-2.5 py-1 text-[11px] font-medium text-[#5F625C]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  {project.demo ? (
                    <Button asChild size="sm" className="rounded-full bg-[#0E7C86] px-4 text-[#FAFAF8] hover:bg-[#0B646D]">
                      <a
                        href={project.demo}
                        target="_blank"
                        rel="noreferrer"
                        data-cursor="VIEW"
                      >
                        {project.demoLabel ?? "Live Demo"}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </Button>
                  ) : null}
                  {project.demo2 ? (
                    <Button asChild size="sm" className="rounded-full bg-[#0E7C86] px-4 text-[#FAFAF8] hover:bg-[#0B646D]">
                      <a
                        href={project.demo2}
                        target="_blank"
                        rel="noreferrer"
                        data-cursor="VIEW"
                      >
                        {project.demo2Label ?? "Live Demo"}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </Button>
                  ) : null}
                  {project.repo ? (
                    <Button asChild size="sm" variant="outline" className="rounded-full px-4">
                      <a
                        href={project.repo}
                        target="_blank"
                        rel="noreferrer"
                        data-cursor="CODE"
                      >
                        <Github className="h-3.5 w-3.5" />
                        GitHub
                      </a>
                    </Button>
                  ) : null}
                </div>
              </motion.article>
            );
          })}
        </motion.div>

        <div className="mt-14 text-center">
          <Button asChild variant="outline" className="rounded-full px-6">
            <a
              href="https://github.com/Ahmaddaff"
              target="_blank"
              rel="noreferrer"
              data-cursor="CODE"
            >
              <Github className="h-4 w-4" />
              Lihat lebih banyak di GitHub
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </Button>
        </div>
      </div>
    </motion.section>
  );
}
