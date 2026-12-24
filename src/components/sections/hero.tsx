"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import {
  ArrowUpRight,
  Crown,
  Download,
  MapPin,
  MessageCircle,
  Share2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { profile, socials, stats } from "@/data/site-data";
import { useUnlock } from "@/components/providers/unlock-provider";

/* three compact info lines, Rin Layheang style */
const quickLines = [
  { icon: MapPin, text: `DARI ${profile.location.toUpperCase()}` },
  { icon: Share2, text: "WEB DEVELOPER · IoT ENGINEER" },
  { icon: Crown, text: "KETUA UMUM SENAT MAHASISWA 2026" },
];

export function Hero() {
  const { unlocked } = useUnlock();
  const parallaxX = useMotionValue(0);
  const parallaxY = useMotionValue(0);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);
  const [hovered, setHovered] = useState(false);
  const springConfig = { stiffness: 60, damping: 20, mass: 0.6 };
  const photoX = useSpring(parallaxX, springConfig);
  const photoY = useSpring(parallaxY, springConfig);
  const rotateX = useSpring(tiltX, { stiffness: 90, damping: 18, mass: 0.5 });
  const rotateY = useSpring(tiltY, { stiffness: 90, damping: 18, mass: 0.5 });
  const { scrollYProgress } = useScroll();
  const scrollLift = useTransform(scrollYProgress, [0, 0.18], [0, -36]);
  const portraitY = useTransform([photoY, scrollLift] as const, ([mouse, lift]: number[]) => mouse + lift);
  const glow = useTransform([glowX, glowY] as const, ([x, y]: number[]) =>
    `radial-gradient(circle at ${x}% ${y}%, rgba(14,124,134,0.16), rgba(233,196,70,0.14) 35%, transparent 68%)`
  );

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onMove = (event: MouseEvent) => {
      const nx = (event.clientX / window.innerWidth - 0.5) * 2;
      const ny = (event.clientY / window.innerHeight - 0.5) * 2;
      parallaxX.set(-nx * 10);
      parallaxY.set(-ny * 10);
      tiltX.set(-ny * 5);
      tiltY.set(nx * 6);
      glowX.set(50 + nx * 28);
      glowY.set(50 + ny * 28);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [parallaxX, parallaxY, tiltX, tiltY, glowX, glowY]);

  return (
    <section
      id="home"
      className="relative flex items-center overflow-hidden bg-background pb-2 pt-28"
    >
      <div className="container relative z-10 grid items-center gap-10 lg:grid-cols-[1fr_1fr] lg:items-stretch lg:gap-6">
        {/* Left: condensed uppercase name + compact info + CTA */}
        <div className="relative z-10">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="font-condensed text-[4.5rem] font-normal uppercase leading-[0.86] tracking-[0.01em] text-[#1A1B19] sm:text-7xl lg:text-[6.5rem] xl:text-[7.5rem]"
          >
            <span className="block">Ahmad</span>
            <span className="block">Dafanda</span>
          </motion.h1>

          {/* three compact info lines — mirrors the reference hero */}
          <motion.ul
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-7 space-y-2.5"
          >
            {quickLines.map((line) => (
              <li
                key={line.text}
                className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#5F625C]"
              >
                <line.icon className="h-3.5 w-3.5 shrink-0 text-[#0E7C86]" />
                <span>{line.text}</span>
              </li>
            ))}
          </motion.ul>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16 }}
            className="mt-6 max-w-md text-sm leading-relaxed text-[#5F625C]"
          >
            {profile.tagline}
          </motion.p>

          {/* CTA cluster: ink pill + teal pill + outline */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22 }}
            className="mt-7 flex flex-wrap items-center gap-2.5"
          >
            <Button asChild size="lg" className="rounded-full px-6">
              <a href="#contact" data-cursor="TALK">
                Hubungi Saya
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </Button>
            <Button asChild size="lg" className="rounded-full bg-[#0E7C86] px-6 text-[#FAFAF8] hover:bg-[#0B646D]">
              <a
                href={unlocked ? "#certificates" : "#minigame"}
                data-cursor={unlocked ? "WORK" : "PLAY"}
              >
                <MessageCircle className="h-4 w-4" />
                {unlocked ? "Lihat Sertifikat" : "Main Game"}
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full px-5">
              <a href={profile.resumeUrl} download data-cursor="GET">
                <Download className="h-4 w-4" />
                Unduh CV
              </a>
            </Button>
          </motion.div>

          {/* impact metrics — slim editorial strip */}
          <motion.dl
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-9 grid max-w-md grid-cols-3 gap-4 border-t border-arcade-line pt-5"
          >
            {stats.slice(0, 3).map((stat) => (
              <div key={stat.label}>
                <dt className="font-condensed text-3xl text-[#1A1B19]">
                  {stat.value}
                  {stat.suffix}
                </dt>
                <dd className="mt-0.5 text-[11px] leading-snug text-[#5F625C]">
                  {stat.label}
                </dd>
              </div>
            ))}
          </motion.dl>

          {/* socials */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.36 }}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            {socials.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.name}
                data-cursor="OPEN"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-arcade-line text-[#5F625C] transition hover:border-[#0E7C86] hover:text-[#0E7C86]"
              >
                <social.icon className="h-4 w-4" />
              </a>
            ))}
          </motion.div>
        </div>

        {/* Right: interactive portrait — tilt + cursor spotlight + hover lift */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.15 }}
          style={{ x: photoX, y: portraitY, perspective: 1000 }}
          className="relative mx-auto flex w-full max-w-[340px] items-stretch sm:max-w-[390px] lg:mx-0 lg:max-w-none"
        >
          {/* soft yellow editorial accent + cursor-following spotlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[72%] w-[72%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E9C446]/22 blur-3xl"
          />
          <motion.div
            aria-hidden="true"
            style={{ background: glow, opacity: hovered ? 1 : 0 }}
            transition={{ opacity: { duration: 0.5 } }}
            className="pointer-events-none absolute -inset-6 -z-10 rounded-full blur-2xl"
          />
          <motion.div
            onHoverStart={() => setHovered(true)}
            onHoverEnd={() => setHovered(false)}
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            whileHover={{ scale: 1.025 }}
            transition={{ scale: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } }}
            className="relative z-10 flex w-full items-end justify-center"
          >
            <Image
              src={profile.photo}
              alt={`${profile.name} portrait`}
              width={1664}
              height={1936}
              quality={95}
              priority
              className="portrait-fade h-auto w-full object-contain object-bottom drop-shadow-[0_18px_36px_rgba(26,27,25,0.10)] lg:h-full"
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
