"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { navLinks } from "@/data/site-data";
import { useScrollSpy } from "@/hooks/use-scroll-spy";
import { LetterLink } from "@/components/effects/letter-link";
import {
  STAGE_BY_HREF,
  useUnlock,
} from "@/components/providers/unlock-provider";
import { SfxToggle } from "@/components/gamification/sfx-toggle";

/* DOM order matters: useScrollSpy picks the last section at/above the offset. */
const ALL_IDS = [
  "home",
  "about",
  "skills",
  "experience",
  "projects",
  "minigame",
  "certificates",
  "contact",
];

/* Two concepts split by the big "AHDAVERSE" page-turn:
 * concept 1 = profile (Home..Experience), concept 2 = work & play (Projects..Contact). */
const PAGE_HREFS: readonly (readonly string[])[] = [
  ["#home", "#about", "#skills", "#experience"],
  ["#projects", "#minigame", "#certificates", "#contact"],
];
const PAGE_OF_ID: Record<string, 0 | 1> = {
  home: 0,
  about: 0,
  skills: 0,
  experience: 0,
  projects: 1,
  minigame: 1,
  certificates: 1,
  contact: 1,
};

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [navPage, setNavPage] = useState<0 | 1>(0);
  const { isStageOpen } = useUnlock();

  const spyIds = useMemo(
    () =>
      ALL_IDS.filter((id) => {
        const stage = STAGE_BY_HREF[`#${id}`];
        return stage === undefined || isStageOpen(stage);
      }),
    [isStageOpen]
  );
  const links = useMemo(
    () =>
      navLinks.filter((link) => {
        const stage = STAGE_BY_HREF[link.href];
        return stage === undefined || isStageOpen(stage);
      }),
    [isStageOpen]
  );
  const active = useScrollSpy(spyIds, 160);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.4,
  });

  /* silently switch the shown concept as the visitor crosses the page-turn */
  useEffect(() => {
    setNavPage(PAGE_OF_ID[active] ?? 0);
  }, [active]);

  const visibleLinks = useMemo(
    () =>
      PAGE_HREFS[navPage]
        .map((href) => links.find((link) => link.href === href))
        .filter((link): link is (typeof links)[number] => Boolean(link)),
    [links, navPage]
  );

  /* Brand click jumps to the big AHDAVERSE wordmark moment of the page-turn,
     matching the full-screen dark transition rather than the hero. */
  const goToPageTurn = () => {
    const el = document.getElementById("page-turn");
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const range = Math.max(1, el.offsetHeight - window.innerHeight);
    window.scrollTo({ top: top + range * 0.32, behavior: "smooth" });
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-arcade-line bg-arcade-bg/90 backdrop-blur-md">
      <nav className="container relative flex h-16 items-center justify-between">
        <button
          type="button"
          onClick={goToPageTurn}
          data-cursor="GO"
          className="group flex items-center gap-3"
          aria-label="Ke AHDAVERSE"
        >
          <span className="font-condensed text-lg uppercase tracking-[0.18em] text-[#5F625C] transition group-hover:text-[#0E7C86]">
            AHDAVERSE
          </span>
        </button>

        {/* centered menu — one concept at a time, split by the page-turn */}
        <div className="absolute left-1/2 hidden -translate-x-1/2 md:block">
          <AnimatePresence mode="wait">
            <motion.ul
              key={navPage}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="flex items-center gap-0.5"
            >
              {visibleLinks.map((link) => {
                const isActive = active === link.href.slice(1);
                return (
                  <li key={link.href}>
                    <LetterLink
                      href={link.href}
                      text={link.label}
                      data-cursor="GO"
                      className={`group relative rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors ${
                        isActive
                          ? "text-[#0E7C86]"
                          : "text-[#5F625C] hover:text-[#1A1B19]"
                      }`}
                    >
                      <span
                        className={`absolute left-1/2 -bottom-0.5 h-1 w-1 -translate-x-1/2 rounded-full bg-[#0E7C86] transition-opacity duration-300 ${
                          isActive ? "opacity-100" : "opacity-0 group-hover:opacity-60"
                        }`}
                      />
                    </LetterLink>
                  </li>
                );
              })}
            </motion.ul>
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-1.5">
          <SfxToggle />
          <span aria-hidden="true" className="mx-1 hidden h-5 w-px bg-arcade-line sm:block" />
          <Button asChild size="sm" className="hidden rounded-full bg-[#1A1B19] px-4 text-[#FAFAF8] hover:bg-[#333632] sm:inline-flex">
            <a href="#contact" data-cursor="GO">
              Hubungi Saya
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </nav>

      {/* scroll progress indicator */}
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[#0E7C86]"
      />

      {/* mobile menu */}
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-b border-arcade-line bg-arcade-bg/95 backdrop-blur-xl md:hidden"
          >
            <ul className="container flex flex-col gap-1 py-4">
              {links.map((link) => {
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#4E514B] transition hover:bg-arcade-purple/10 hover:text-arcade-cyan"
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
              <li className="pt-2">
                <a
                  href="#contact"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-full bg-arcade-purple px-3 py-2.5 text-sm font-medium text-[#FAFAF8] transition-all hover:bg-[#333632]"
                >
                  Hubungi Saya
                </a>
              </li>
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
