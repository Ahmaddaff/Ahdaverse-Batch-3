"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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

/** Card on a smooth downward-curving reel. Positioned purely by transforms,
 *  so every click slides the whole arc with a spring — no scroll snap, no
 *  recenter jumps, no glitch. */
function DocCard({
  doc,
  offset,
  stepPx,
  onOpen,
}: {
  doc: CardDoc;
  offset: number;
  stepPx: number;
  onOpen: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 160, damping: 20, mass: 0.4 });
  const rotateY = useSpring(ry, { stiffness: 160, damping: 20, mass: 0.4 });
  const d = Math.min(3, Math.abs(offset));
  const dir = Math.sign(offset);
  // pronounced downward curve + 3D roll so the reel visibly curves down
  const arcY = 18 * d + 12 * d * d;
  const arcRotate = dir * d * 6;
  const arcRoll = -dir * d * 7;

  useEffect(() => {
    ry.set(hovered ? 0 : arcRoll);
  }, [arcRoll, hovered, ry]);

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rx.set(-ny * 6);
    ry.set(arcRoll + nx * 7);
  };
  const onMouseLeave = () => {
    setHovered(false);
    rx.set(0);
    ry.set(arcRoll);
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
      style={{
        position: "absolute",
        left: "50%",
        marginLeft: "calc(-1 * min(78vw, 340px) / 2)",
        zIndex: hovered ? 30 : 10 - d,
        pointerEvents: d > 2 ? "none" : "auto",
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      animate={{
        x: offset * stepPx,
        scale: hovered ? 1 : 1 - 0.07 * d,
        opacity: hovered ? 1 : 1 - 0.16 * d,
        rotate: hovered ? 0 : arcRotate,
        y: hovered ? arcY - 12 : arcY,
      }}
      transition={{ type: "spring", stiffness: 135, damping: 23, mass: 0.65 }}
      className="group flex w-[78vw] max-w-[340px] flex-col overflow-hidden rounded-2xl border border-arcade-line bg-white shadow-[0_22px_50px_-24px_rgba(26,27,25,0.26)]"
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
          sizes="(max-width: 640px) 78vw, 340px"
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

/** Infinite curved document carousel driven purely by an index + spring. */
function DocCarousel({
  cards,
  title,
  icon: Icon,
}: {
  cards: CardDoc[];
  title: string;
  icon: typeof Award;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [stepPx, setStepPx] = useState(360);
  const [pos, setPos] = useState(0); // unbounded index; only 7 cards are mounted
  const n = cards.length;
  const active = ((pos % n) + n) % n;
  const activeDoc = cards[active];
  const [lightbox, setLightbox] = useState(false);

  /* Keep the reel spacing proportional to the viewport. */
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      setStepPx(Math.min(360, w * 0.72 + 24));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const step = useCallback((delta: number) => setPos((prev) => prev + delta), []);

  const goToIndex = useCallback(
    (i: number) => {
      setPos((prev) => {
        const cur = ((prev % n) + n) % n;
        let delta = i - cur;
        if (delta > n / 2) delta -= n;
        if (delta < -n / 2) delta += n;
        return prev + delta;
      });
    },
    [n]
  );

  useEffect(() => {
    if (!inView) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inView, step]);

  return (
    <div ref={rootRef} className="relative">
      {/* sub-heading for this document group */}
      <div className="mb-2 flex items-center justify-center gap-2.5">
        <Icon className="h-4 w-4 text-[#0E7C86]" />
        <h3 className="font-condensed text-2xl uppercase tracking-wide text-[#1A1B19]">
          {title}
        </h3>
        <span className="font-mono text-[11px] text-[#7A7C74]">{n}</span>
      </div>

      {/* curved reel stage */}
      <div ref={stageRef} className="relative mt-6 h-[540px] overflow-hidden" style={{ perspective: 1200 }}>
        {[-3, -2, -1, 0, 1, 2, 3].map((k) => {
          const idx = pos + k;
          const doc = cards[((idx % n) + n) % n];
          return (
            <DocCard
              key={`${title}-${idx}`}
              doc={doc}
              offset={k}
              stepPx={stepPx}
              onOpen={() => setLightbox(true)}
            />
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => step(-1)}
        aria-label="Sebelumnya"
        className="absolute left-1 top-[44%] z-40 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#0E7C86] text-[#FAFAF8] shadow-[0_10px_26px_-10px_rgba(14,124,134,0.7)] transition hover:bg-[#0B646D] hover:scale-105 sm:left-4"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => step(1)}
        aria-label="Berikutnya"
        className="absolute right-1 top-[44%] z-40 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#0E7C86] text-[#FAFAF8] shadow-[0_10px_26px_-10px_rgba(14,124,134,0.7)] transition hover:bg-[#0B646D] hover:scale-105 sm:right-4"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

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

      {/* lightbox — certificates only (SK opens Drive instead) */}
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
    </div>
  );
}

export function Certificates() {
  const sectionRef = useRef<HTMLElement>(null);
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

  return (
    <motion.section
      ref={sectionRef}
      id="certificates"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative scroll-mt-24 overflow-hidden bg-background py-20"
    >
      <motion.div
        aria-hidden="true"
        style={{ y: glowY, opacity: glowOpacity }}
        className="pointer-events-none absolute left-1/2 top-1/2 -z-0 h-[70vmax] w-[70vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(233,196,70,0.10),rgba(14,124,134,0.06),transparent_70%)] blur-3xl"
      />
      <div className="container relative z-10">
        <SectionHeading title="Dokumen Pencapaian" />

        {/* Sertifikat first, then Surat Keputusan as you scroll — same carousel mechanism */}
        <motion.div style={{ y: carouselY }} className="mt-10">
          <DocCarousel cards={certCards} title="Sertifikat" icon={Award} />
        </motion.div>

        <motion.div style={{ y: carouselY }} className="mt-20">
          <DocCarousel cards={skCards} title="Surat Keputusan" icon={FileText} />
        </motion.div>
      </div>
    </motion.section>
  );
}
