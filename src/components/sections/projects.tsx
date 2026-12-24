"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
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

/** One project card with a cursor-following spotlight + 3D tilt on the cover. */
function ProjectCard({
  project,
  cover,
  index,
}: {
  project: (typeof projects)[number];
  cover: string;
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const mx = useMotionValue(50);
  const my = useMotionValue(50);
  const rx = useSpring(useMotionValue(0), { stiffness: 180, damping: 22 });
  const ry = useSpring(useMotionValue(0), { stiffness: 180, damping: 22 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    mx.set(nx * 100);
    my.set(ny * 100);
    rx.set((0.5 - ny) * 8);
    ry.set((nx - 0.5) * 8);
  };
  const onLeave = () => {
    setHovered(false);
    rx.set(0);
    ry.set(0);
  };

  const sheen = useTransform([mx, my] as const, ([x, y]: number[]) =>
    `radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.22), rgba(47,179,189,0.10) 32%, transparent 64%)`
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay: (index % 2) * 0.08 }}
      className="group flex flex-col"
    >
      {/* HD cover banner with cursor spotlight + gentle 3D tilt + orbital ring */}
      <motion.div
        ref={ref}
        onMouseMove={onMove}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={onLeave}
        style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
        className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-arcade-line bg-[#0E7C86] shadow-[0_10px_30px_-18px_rgba(26,27,25,0.25)]"
      >
        <Image
          src={cover}
          alt={`${project.title} cover`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 600px"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          priority={index < 2}
        />
        {/* cursor-following light sheen */}
        <motion.div
          aria-hidden="true"
          style={{ background: sheen, opacity: hovered ? 1 : 0 }}
          transition={{ opacity: { duration: 0.3 } }}
          className="pointer-events-none absolute inset-0 z-10"
        />
        {/* subtle orbital ring drifting across the cover */}
        <motion.div
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ duration: 26, ease: "linear", repeat: Infinity }}
          className="pointer-events-none absolute -right-16 -top-16 z-10 h-40 w-40 rounded-full border border-dashed border-[#E9C446]/40 opacity-70"
        >
          <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#E9C446]" />
        </motion.div>
        {/* bottom hairline glow on hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-0.5 bg-gradient-to-r from-transparent via-[#E9C446] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      </motion.div>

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
          <motion.span
            key={tag}
            whileHover={{ y: -2 }}
            className="cursor-default rounded-full border border-arcade-line bg-arcade-card px-2.5 py-1 text-[11px] font-medium text-[#5F625C] transition-colors hover:border-[#0E7C86]/50 hover:text-[#0E7C86]"
          >
            {tag}
          </motion.span>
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
}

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
        <SectionHeading title="Projects" />

        <motion.div style={{ y: cardsY }} className="mt-12 grid gap-10 sm:grid-cols-2">
          {projects.map((project, i) => (
            <ProjectCard
              key={project.title}
              project={project}
              cover={coverImages[i % coverImages.length]}
              index={i}
            />
          ))}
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
