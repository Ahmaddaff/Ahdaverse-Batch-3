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
import { HeroHudCards } from "@/components/effects/hero-hud-cards";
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
  const desktopLift = useMotionValue(0);
  const [hovered, setHovered] = useState(false);
  const springConfig = { stiffness: 60, damping: 20, mass: 0.6 };
  const photoX = useSpring(parallaxX, springConfig);
  const photoY = useSpring(parallaxY, springConfig);
  const rotateX = useSpring(tiltX, { stiffness: 90, damping: 18, mass: 0.5 });
  const rotateY = useSpring(tiltY, { stiffness: 90, damping: 18, mass: 0.5 });
  const { scrollYProgress } = useScroll();
  const scrollLift = useTransform(scrollYProgress, [0, 0.18], [0, -36]);
  const portraitY = useTransform(
    [photoY, scrollLift, desktopLift] as const,
    ([mouse, lift, dl]: number[]) => mouse + lift + dl
  );
  const glow = useTransform([glowX, glowY] as const, ([x, y]: number[]) =>
    `radial-gradient(circle at ${x}% ${y}%, rgba(14,124,134,0.16), rgba(233,196,70,0.14) 35%, transparent 68%)`
  );

  useEffect(() => {
    // on desktop, raise the portrait so the hair aligns with the top of "AHMAD"
    const syncLift = () => desktopLift.set(window.innerWidth >= 1024 ? -156 : 0);
    syncLift();
    window.addEventListener("resize", syncLift, { passive: true });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => window.removeEventListener("resize", syncLift);
    }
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
    return () => {
      window.removeEventListener("resize", syncLift);
      window.removeEventListener("mousemove", onMove);
    };
  }, [parallaxX, parallaxY, tiltX, tiltY, glowX, glowY, desktopLift]);

  return (
    <section
      id="home"
      className="relative flex items-center overflow-hidden bg-background pb-2 pt-28"
    >
      {/* daytime gibbous moon — tucked right into the top-right corner */}
      <motion.div
        aria-hidden="true"
        animate={{ y: [0, -10, 0], opacity: [0.9, 1, 0.9] }}
        transition={{ duration: 10, ease: "easeInOut", repeat: Infinity }}
        className="pointer-events-none absolute -right-8 -top-10 z-0 hidden w-44 sm:block lg:-right-10 lg:-top-14 lg:w-60"
      >
        <Image
          src="/images/moon-gibbous.png"
          alt=""
          width={976}
          height={668}
          priority
          className="h-auto w-full drop-shadow-[0_0_42px_rgba(233,196,70,0.30)]"
        />
      </motion.div>
      {/* faint orbital arc around the corner moon */}
      <motion.div
        aria-hidden="true"
        animate={{ rotate: 360 }}
        transition={{ duration: 60, ease: "linear", repeat: Infinity }}
        className="pointer-events-none absolute -right-12 -top-14 z-0 hidden h-56 w-56 sm:block lg:-right-14 lg:-top-20 lg:h-72 lg:w-72"
      >
        <span className="absolute inset-0 rounded-full border border-dashed border-[#0E7C86]/20" />
        <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#0E7C86]/50" />
      </motion.div>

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

          {/* CTA cluster: compact pills aligned with the impact strip below */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22 }}
            className="mt-7 flex flex-wrap items-center gap-2"
          >
            <Button asChild size="sm" className="h-9 rounded-full px-4 text-xs">
              <a href="#contact" data-cursor="TALK">
                Hubungi Saya
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </Button>
            <Button asChild size="sm" className="h-9 rounded-full bg-[#0E7C86] px-4 text-xs text-[#FAFAF8] hover:bg-[#0B646D]">
              <a
                href={unlocked ? "#certificates" : "#minigame"}
                data-cursor={unlocked ? "WORK" : "PLAY"}
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {unlocked ? "Lihat Sertifikat" : "Main Game"}
              </a>
            </Button>
            <Button asChild size="sm" variant="outline" className="h-9 rounded-full px-4 text-xs">
              <a href={profile.resumeUrl} download data-cursor="GET">
                <Download className="h-3.5 w-3.5" />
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
          {/* large crossed orbital rings echoing the reference HUD backdrop */}
          <svg
            aria-hidden="true"
            viewBox="0 0 640 860"
            fill="none"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible"
          >
            <motion.g
              animate={{ rotate: 360 }}
              transition={{ duration: 90, ease: "linear", repeat: Infinity }}
              style={{ transformOrigin: "320px 430px" }}
            >
              <ellipse
                cx="320"
                cy="430"
                rx="320"
                ry="150"
                transform="rotate(-24 320 430)"
                stroke="#0E7C86"
                strokeOpacity="0.28"
                strokeWidth="1"
              />
              <ellipse
                cx="320"
                cy="430"
                rx="300"
                ry="138"
                transform="rotate(26 320 430)"
                stroke="#E9C446"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <ellipse
                cx="320"
                cy="430"
                rx="260"
                ry="120"
                transform="rotate(-24 320 430)"
                stroke="#0E7C86"
                strokeOpacity="0.12"
                strokeWidth="0.8"
                strokeDasharray="3 9"
              />
              {/* small satellites orbiting along the tilted rings */}
              <circle r="4" fill="#0E7C86">
                <animateMotion dur="12s" repeatCount="indefinite" path="M 92 430 A 228 72 -24 1 0 548 430 A 228 72 -24 1 0 92 430" />
              </circle>
              <circle r="3.5" fill="#E9C446">
                <animateMotion dur="16s" repeatCount="indefinite" path="M 20 430 A 300 138 26 1 0 620 430 A 300 138 26 1 0 20 430" />
              </circle>
            </motion.g>
          </svg>

          {/* slow sweeping radar arc around the portrait */}
          <motion.div
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{ duration: 14, ease: "linear", repeat: Infinity }}
            className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-[92%] w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background:
                "conic-gradient(from 0deg, transparent 0deg, transparent 285deg, rgba(14,124,134,0.10) 350deg, rgba(47,179,189,0.22) 360deg)",
              maskImage: "radial-gradient(closest-side, transparent 38%, #000 100%)",
              WebkitMaskImage: "radial-gradient(closest-side, transparent 38%, #000 100%)",
            }}
          />

          {/* drifting ambient data sparks */}
          {[
            { left: "20%", top: "34%", dur: 5.2, delay: 0 },
            { left: "78%", top: "58%", dur: 6.4, delay: 1.3 },
            { left: "32%", top: "80%", dur: 4.8, delay: 2.1 },
            { left: "70%", top: "22%", dur: 5.9, delay: 0.7 },
          ].map((sp, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              animate={{ y: [0, -18, 0], opacity: [0.2, 0.85, 0.2], scale: [0.8, 1.3, 0.8] }}
              transition={{ duration: sp.dur, delay: sp.delay, ease: "easeInOut", repeat: Infinity }}
              style={{ left: sp.left, top: sp.top }}
              className={`pointer-events-none absolute z-0 h-1.5 w-1.5 rounded-full ${i % 2 ? "bg-[#E9C446]" : "bg-[#0E7C86]"}`}
            />
          ))}

          {/* animated universe HUD around the portrait */}
          <motion.div
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{ duration: 44, ease: "linear", repeat: Infinity }}
            className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-[86%] w-[86%] -translate-x-1/2 -translate-y-1/2"
          >
            <span className="absolute inset-0 rounded-full border border-dashed border-[#0E7C86]/20" />
            <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#0E7C86]/60 shadow-[0_0_12px_rgba(14,124,134,0.6)]" />
            <span className="absolute bottom-[14%] -left-1 h-2.5 w-2.5 rounded-full bg-[#E9C446]/80 shadow-[0_0_12px_rgba(233,196,70,0.7)]" />
          </motion.div>

          {/* floating cosmic HUD cards */}
          <HeroHudCards />
          {/* twinkling starfield dots around the portrait */}
          {[
            { left: "6%", top: "18%", delay: 0 },
            { left: "92%", top: "30%", delay: 0.8 },
            { left: "12%", top: "72%", delay: 1.5 },
            { left: "88%", top: "76%", delay: 2.2 },
            { left: "50%", top: "14%", delay: 1.1 },
          ].map((star, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              animate={{ opacity: [0.15, 0.8, 0.15], scale: [0.8, 1.25, 0.8] }}
              transition={{ duration: 3.2, delay: star.delay, ease: "easeInOut", repeat: Infinity }}
              style={{ left: star.left, top: star.top }}
              className="pointer-events-none absolute z-0 h-1.5 w-1.5 rounded-full bg-[#0E7C86]"
            />
          ))}
          <motion.div
            aria-hidden="true"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 6, ease: "easeInOut", repeat: Infinity }}
            className="pointer-events-none absolute right-2 top-[22%] z-20 hidden h-9 w-9 items-center justify-center rounded-full border border-[#0E7C86]/30 bg-[#FAFAF8]/80 backdrop-blur-sm sm:flex"
          >
            <Image src="/images/ufo.svg" alt="" width={24} height={20} className="h-[20px] w-[24px]" />
          </motion.div>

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
              height={2352}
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
