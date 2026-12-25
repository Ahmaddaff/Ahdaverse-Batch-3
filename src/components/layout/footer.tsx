"use client";

import Link from "next/link";
import { ArrowUp } from "lucide-react";

import { navLinks, profile, socials } from "@/data/site-data";
import {
  STAGE_BY_HREF,
  useUnlock,
} from "@/components/providers/unlock-provider";

export function Footer() {
  const { isStageOpen } = useUnlock();
  // pages still sealed behind the game are not listed at all
  const links = navLinks.filter((link) => {
    const stage = STAGE_BY_HREF[link.href];
    return stage === undefined || isStageOpen(stage);
  });

  return (
    <footer className="relative border-t border-arcade-line bg-arcade-card/60">
      <div className="container py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          {/* brand + identity — centered so left/right space matches */}
          <div className="flex flex-col items-center text-center">
            <button
              type="button"
              onClick={() => window.location.reload()}
              data-cursor="GO"
              className="inline-block text-center"
              aria-label="Muat ulang website"
            >
              <span className="font-condensed text-2xl uppercase tracking-[0.06em] text-[#1A1B19] transition hover:text-[#0E7C86]">
                AHDAVERSE
              </span>
            </button>
            <p className="mt-4 text-sm font-medium text-[#333632]">
              {profile.title}
            </p>
            <p className="mt-1 text-sm text-[#5F625C]">
              {profile.university}
            </p>
            <p className="mt-1 text-sm text-[#5F625C]">
              {profile.location}
            </p>
          </div>

          {/* navigation */}
          <div>
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0E7C86]">
              Navigasi
            </h4>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    data-cursor="GO"
                    className="text-sm text-[#5F625C] transition-colors hover:text-[#0E7C86]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* socials */}
          <div>
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0E7C86]">
              Terhubung
            </h4>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {socials.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  title={social.name}
                  data-cursor="OPEN"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-arcade-line bg-arcade-bg text-[#5F625C] transition hover:-translate-y-0.5 hover:border-[#0E7C86]/50 hover:text-[#0E7C86]"
                >
                  <social.icon className="h-[18px] w-[18px]" />
                  <span className="sr-only">{social.name}</span>
                </a>
              ))}
            </div>
            <a
              href="#home"
              data-cursor="TOP"
              className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-full border border-arcade-line bg-arcade-bg px-4 py-2 text-xs font-medium text-[#5F625C] transition hover:border-[#0E7C86]/50 hover:text-[#0E7C86]"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              Kembali ke atas
            </a>
          </div>
        </div>

        <div className="mt-12 flex items-center justify-center border-t border-arcade-line pt-6">
          <p className="text-center text-xs text-[#5F625C]">
            &copy; {new Date().getFullYear()} {profile.name}. Seluruh hak
            cipta dilindungi.
          </p>
        </div>
      </div>
    </footer>
  );
}
