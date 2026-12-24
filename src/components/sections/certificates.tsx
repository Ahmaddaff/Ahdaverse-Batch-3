"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Award,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Maximize2,
  X,
} from "lucide-react";

import { SectionHeading } from "@/components/section-heading";
import { certificates, skDocuments } from "@/data/site-data";

const SK_DRIVE_URL =
  "https://drive.google.com/drive/folders/16wNWmMRjNktheVtFz0Yx2LsaRXDYyOKr?usp=sharing";

type CardDoc = {
  title: string;
  issuer: string;
  year: string;
  category?: string;
  number?: string;
  images: string[];
  driveUrl?: string;
};

const certCards: CardDoc[] = certificates.map((c) => ({
  title: c.title,
  issuer: c.issuer,
  year: c.year,
  category: c.category,
  images: [c.image],
}));

/* SK: only the front page is previewed; clicking opens the Google Drive folder. */
const skCards: CardDoc[] = skDocuments.map((s) => ({
  title: s.title,
  issuer: s.issuer,
  year: s.year,
  number: s.number,
  images: [s.pages[0]],
  driveUrl: SK_DRIVE_URL,
}));

/** Interactive card: tilted + floating when inactive, straightens & lifts on
 *  hover/active, with a subtle 3D pointer tilt (reference concept). */
function DocCard({
  doc,
  active,
  index,
  onOpen,
}: {
  doc: CardDoc;
  active: boolean;
  index: number;
  onOpen: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 160, damping: 18, mass: 0.4 });
  const rotateY = useSpring(ry, { stiffness: 160, damping: 18, mass: 0.4 });
  const restTilt = index % 2 === 0 ? -4 : 4;
  const focused = active || hovered;

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rx.set(-ny * 8);
    ry.set(nx * 9);
  };
  const onMouseLeave = () => {
    setHovered(false);
    rx.set(0);
    ry.set(0);
  };

  const open = () => {
    if (doc.driveUrl) {
      window.open(doc.driveUrl, "_blank", "noopener,noreferrer");
    } else {
      onOpen();
    }
  };

  return (
    <motion.div
      onMouseEnter={() => setHovered(true)}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      animate={{
        scale: focused ? 1 : 0.9,
        opacity: focused ? 1 : 0.6,
        rotate: focused ? 0 : restTilt,
        y: focused ? -8 : 10,
      }}
      transition={{ type: "spring", stiffness: 170, damping: 20, mass: 0.5 }}
      className="group relative flex w-[80vw] max-w-[340px] shrink-0 snap-center flex-col overflow-hidden rounded-2xl border border-arcade-line bg-white shadow-[0_22px_50px_-24px_rgba(26,27,25,0.26)]"
    >
      <button
        type="button"
        onClick={open}
        aria-label={doc.driveUrl ? `Buka ${doc.title} di Google Drive` : `Perbesar ${doc.title}`}
        className="relative flex h-[230px] sm:h-[250px] w-full items-center justify-center overflow-hidden bg-[#FAFAF8] p-3"
      >
        <Image
          src={doc.images[0]}
          alt={doc.title}
          fill
          sizes="(max-width: 640px) 80vw, 340px"
          className="object-contain p-3 transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#1A1B19]/75 text-[#FAFAF8] opacity-0 transition group-hover:opacity-100">
          {doc.driveUrl ? <ExternalLink className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </span>
      </button>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        {doc.category || doc.number ? (
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#0E7C86]">
            {doc.category ?? doc.number}
          </p>
        ) : null}
        <h3 className="mt-1 font-condensed text-xl uppercase leading-tight tracking-wide text-[#1A1B19]">
          {doc.title}
        </h3>
        <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-[#5F625C]">
          {doc.issuer} · {doc.year}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#7A7C74]">
            {doc.driveUrl ? "Google Drive" : doc.year}
          </span>
          <button
            type="button"
            onClick={open}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0E7C86] px-4 py-1.5 text-xs font-medium text-[#FAFAF8] transition hover:bg-[#0B646D]"
          >
            {doc.driveUrl ? "Buka di Drive" : "Lihat"}
            {doc.driveUrl ? (
              <ExternalLink className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function Certificates() {
  const [tab, setTab] = useState<"certificates" | "sk">("certificates");
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const recenterTimer = useRef<number | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.4,
  });
  const glowY = useTransform(smoothScroll, [0, 1], ["14%", "-14%"]);
  const glowOpacity = useTransform(
    smoothScroll,
    [0, 0.4, 0.7, 1],
    [0, 0.85, 0.85, 0]
  );
  const carouselY = useTransform(smoothScroll, [0, 1], [22, -22]);

  const cards = tab === "certificates" ? certCards : skCards;
  const n = cards.length;
  /* Three copies so a full set of cards sits on both the left and the right
     from the very first frame — no empty side at the start. */
  const looped = useMemo(() => [...cards, ...cards, ...cards], [cards]);
  const mid = n; // physical index of the first card in the middle copy
  const [pos, setPos] = useState(mid); // physical index currently centered
  const active = ((pos % n) + n) % n;
  const activeDoc = cards[active];

  /* Scroll to a physical card index, centering it in the track. */
  const scrollToPos = useCallback((physical: number, behavior: ScrollBehavior = "smooth") => {
    const track = trackRef.current;
    const child = track?.children[physical] as HTMLElement | undefined;
    if (!track || !child) return;
    const trackRect = track.getBoundingClientRect();
    const childRect = child.getBoundingClientRect();
    const offset = childRect.left - trackRect.left + childRect.width / 2 - track.clientWidth / 2;
    track.scrollTo({ left: track.scrollLeft + offset, behavior });
  }, []);

  /* Start centered on the middle copy's first card whenever the tab changes. */
  useEffect(() => {
    setPos(mid);
    const raf = requestAnimationFrame(() => scrollToPos(mid, "auto"));
    return () => cancelAnimationFrame(raf);
  }, [tab, mid, scrollToPos]);

  /* After any scroll settles, if we drifted into an outer copy, jump silently
     to the equivalent card in the middle copy so the loop is endless. */
  const onTrackScroll = useCallback(() => {
    if (recenterTimer.current) window.clearTimeout(recenterTimer.current);
    recenterTimer.current = window.setTimeout(() => {
      const track = trackRef.current;
      if (!track || !track.children.length) return;
      const trackRect = track.getBoundingClientRect();
      const center = trackRect.left + track.clientWidth / 2;
      let closest = mid;
      let best = Infinity;
      for (let i = 0; i < track.children.length; i++) {
        const el = track.children[i] as HTMLElement;
        const r = el.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - center);
        if (d < best) {
          best = d;
          closest = i;
        }
      }
      const canonical = mid + (((closest % n) + n) % n);
      if (closest !== canonical) {
        scrollToPos(canonical, "auto");
      }
      setPos(canonical);
    }, 140);
  }, [mid, n, scrollToPos]);

  useEffect(() => () => {
    if (recenterTimer.current) window.clearTimeout(recenterTimer.current);
  }, []);

  const step = useCallback(
    (delta: number) => {
      const next = pos + delta;
      setPos(next);
      scrollToPos(next, "smooth");
    },
    [pos, scrollToPos]
  );

  const goToIndex = useCallback(
    (i: number) => {
      const target = mid + i;
      setPos(target);
      scrollToPos(target, "smooth");
    },
    [mid, scrollToPos]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  const [lightbox, setLightbox] = useState(false);

  const switchTab = (next: "certificates" | "sk") => {
    setTab(next);
    setLightbox(false);
  };

  return (
    <motion.section
      ref={sectionRef}
      id="certificates"
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="relative scroll-mt-24 overflow-hidden bg-background py-20"
    >
      <motion.div
        aria-hidden="true"
        style={{ y: glowY, opacity: glowOpacity }}
        className="pointer-events-none absolute left-1/2 top-1/2 -z-0 h-[70vmax] w-[70vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(233,196,70,0.10),rgba(14,124,134,0.06),transparent_70%)] blur-3xl"
      />
      <div className="container relative z-10">
        <SectionHeading title="Dokumen Pencapaian" />

        {/* tab pill — mirrors Projects / Certificates / Awards */}
        <div className="mt-10 flex justify-center">
          <div
            role="tablist"
            aria-label="Kategori dokumen"
            className="inline-flex items-center gap-1 rounded-2xl border border-arcade-line bg-white p-1.5 shadow-[0_12px_32px_-20px_rgba(26,27,25,0.2)]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "certificates"}
              onClick={() => switchTab("certificates")}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-all ${
                tab === "certificates"
                  ? "bg-[#1A1B19] text-[#FAFAF8] shadow-sm"
                  : "text-[#5F625C] hover:bg-arcade-card hover:text-[#1A1B19]"
              }`}
            >
              <Award className="h-4 w-4" />
              Sertifikat
              <span className={`font-mono text-[10px] ${tab === "certificates" ? "text-[#E9C446]" : "text-[#7A7C74]"}`}>
                {certCards.length}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "sk"}
              onClick={() => switchTab("sk")}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-all ${
                tab === "sk"
                  ? "bg-[#1A1B19] text-[#FAFAF8] shadow-sm"
                  : "text-[#5F625C] hover:bg-arcade-card hover:text-[#1A1B19]"
              }`}
            >
              <FileText className="h-4 w-4" />
              Surat Keputusan
              <span className={`font-mono text-[10px] ${tab === "sk" ? "text-[#E9C446]" : "text-[#7A7C74]"}`}>
                {skCards.length}
              </span>
            </button>
          </div>
        </div>

        {/* infinite looping carousel */}
        <motion.div style={{ y: carouselY }} className="relative mt-10">
          <div
            ref={trackRef}
            onScroll={onTrackScroll}
            className="flex snap-x snap-mandatory gap-6 overflow-x-auto px-[calc(50%-40vw)] py-10 sm:px-[calc(50%-170px)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            style={{ perspective: 1200 }}
          >
            {looped.map((doc, i) => (
              <DocCard
                key={`${tab}-${i}`}
                doc={doc}
                active={i === pos}
                index={i % n}
                onOpen={() => setLightbox(true)}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Sebelumnya"
            className="absolute left-1 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#0E7C86] text-[#FAFAF8] shadow-[0_10px_26px_-10px_rgba(14,124,134,0.7)] transition hover:bg-[#0B646D] hover:scale-105 sm:left-4"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Berikutnya"
            className="absolute right-1 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#0E7C86] text-[#FAFAF8] shadow-[0_10px_26px_-10px_rgba(14,124,134,0.7)] transition hover:bg-[#0B646D] hover:scale-105 sm:right-4"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </motion.div>

        {/* counter */}
        <div className="mt-2 flex items-center justify-center gap-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5F625C]">
            {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </span>
          <div className="flex items-center gap-1.5">
            {cards.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Ke dokumen ${i + 1}`}
                onClick={() => goToIndex(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === active ? "w-5 bg-[#0E7C86]" : "w-1.5 bg-[#CECEC7] hover:bg-[#0E7C86]/60"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* lightbox — certificates only */}
      <AnimatePresence>
        {lightbox && activeDoc && !activeDoc.driveUrl ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1A1B19]/85 p-4 backdrop-blur-sm sm:p-8"
          >
            <button
              type="button"
              onClick={() => setLightbox(false)}
              aria-label="Tutup"
              className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-[#FAFAF8]/25 bg-[#1A1B19]/60 text-[#FAFAF8] transition hover:bg-[#FAFAF8] hover:text-[#1A1B19]"
            >
              <X className="h-5 w-5" />
            </button>
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[88vh] w-full max-w-5xl flex-col items-center gap-3"
            >
              <div className="relative aspect-[3/2] w-full max-h-[80vh]">
                <Image
                  src={activeDoc.images[0]}
                  alt={activeDoc.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 1000px"
                  className="object-contain"
                />
              </div>
              <p className="text-center font-condensed text-lg uppercase tracking-wide text-[#FAFAF8]">
                {activeDoc.title}
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.section>
  );
}
