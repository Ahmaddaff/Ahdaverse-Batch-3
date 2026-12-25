"use client";

import * as React from "react";

export type SfxName =
  | "jump"
  | "coin"
  | "error";

interface SfxContextValue {
  enabled: boolean;
  setEnabled: (value: boolean) => void;
  toggle: () => void;
  play: (name: SfxName) => void;
}

const SfxContext = React.createContext<SfxContextValue | null>(null);

export function useSfx(): SfxContextValue {
  const ctx = React.useContext(SfxContext);
  if (!ctx) throw new Error("useSfx must be used inside <SfxProvider>");
  return ctx;
}

const STORAGE_KEY = "ahdaverse-sfx-enabled";

/** One oscillator voice: a short frequency glide with a percussive envelope. */
interface Tone {
  type: OscillatorType;
  from: number;
  to?: number;
  /** seconds */
  dur: number;
  gain?: number;
  /** seconds, offset inside the cue */
  delay?: number;
}

/** Retro 8-bit cue sheet — minigame sounds only, built from square/triangle voices. */
const CUES: Record<SfxName, Tone[]> = {
  jump: [
    { type: "square", from: 300, to: 620, dur: 0.11, gain: 0.045 },
    { type: "triangle", from: 480, to: 760, dur: 0.09, gain: 0.02, delay: 0.02 },
  ],
  coin: [
    { type: "square", from: 988, dur: 0.05, gain: 0.05 },
    { type: "square", from: 1319, dur: 0.14, gain: 0.05, delay: 0.05 },
  ],
  error: [{ type: "sawtooth", from: 220, to: 80, dur: 0.2, gain: 0.05 }],
};

function readStoredPreference(): boolean {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === null) return true;
    return stored === "1";
  } catch {
    return true;
  }
}

/**
 * Chiptune SFX engine (WebAudio, no assets) + the navbar toggle.
 *
 * Sounds are reserved exclusively for the minigame (jump, coin, hit). Browsing
 * and scrolling stay completely silent; only explicit minigame calls play audio.
 */
export function SfxProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabledState] = React.useState(true);
  const ctxRef = React.useRef<AudioContext | null>(null);
  const masterRef = React.useRef<GainNode | null>(null);
  const enabledRef = React.useRef(true);

  React.useEffect(() => {
    const stored = readStoredPreference();
    setEnabledState(stored);
    enabledRef.current = stored;
  }, []);

  const setEnabled = React.useCallback((value: boolean) => {
    setEnabledState(value);
    enabledRef.current = value;
    try {
      localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
    } catch {
      /* private mode */
    }
  }, []);

  const toggle = React.useCallback(() => {
    setEnabled(!enabledRef.current);
  }, [setEnabled]);

  const ensureContext = React.useCallback(() => {
    if (typeof window === "undefined") return null;
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    if (!ctxRef.current) {
      try {
        const ctx = new Ctor();
        const master = ctx.createGain();
        master.gain.value = 0.9;
        master.connect(ctx.destination);
        ctxRef.current = ctx;
        masterRef.current = master;
      } catch {
        return null;
      }
    }
    const ctx = ctxRef.current;
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  }, []);

  const play = React.useCallback(
    (name: SfxName) => {
      if (!enabledRef.current) return;
      const cue = CUES[name];
      if (!cue) return;
      const ctx = ensureContext();
      const master = masterRef.current;
      if (!ctx || !master) return;

      const now = ctx.currentTime;
      cue.forEach((tone) => {
        const start = now + (tone.delay ?? 0);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = tone.type;
        osc.frequency.setValueAtTime(tone.from, start);
        if (tone.to !== undefined) {
          osc.frequency.exponentialRampToValueAtTime(
            Math.max(1, tone.to),
            start + tone.dur
          );
        }
        const peak = tone.gain ?? 0.05;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(peak, start + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + tone.dur);
        osc.connect(gain);
        gain.connect(master);
        osc.start(start);
        osc.stop(start + tone.dur + 0.02);
      });
    },
    [ensureContext]
  );

  const value = React.useMemo<SfxContextValue>(
    () => ({ enabled, setEnabled, toggle, play }),
    [enabled, setEnabled, toggle, play]
  );

  return <SfxContext.Provider value={value}>{children}</SfxContext.Provider>;
}
