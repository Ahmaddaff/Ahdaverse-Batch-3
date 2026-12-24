"use client";

import { Volume2, VolumeX } from "lucide-react";

import { useSfx } from "@/components/providers/sfx-provider";
import { cn } from "@/lib/utils";

/** Subtle navbar toggle for the SFX engine — quiet, no glow box.
 *  `data-sfx-mute` keeps the toggle itself silent. */
export function SfxToggle() {
  const { enabled, toggle } = useSfx();

  return (
    <button
      type="button"
      data-sfx-mute
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? "Matikan efek suara" : "Nyalakan efek suara"}
      title={enabled ? "SFX: ON" : "SFX: OFF"}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-full transition-colors",
        enabled
          ? "text-[#0E7C86] hover:bg-arcade-card"
          : "text-[#7A7C74] hover:text-[#1A1B19]"
      )}
    >
      {enabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
    </button>
  );
}
