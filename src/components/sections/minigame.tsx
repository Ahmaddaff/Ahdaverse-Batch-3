"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as RPointerEvent } from "react";
import { motion } from "framer-motion";

import { SectionHeading } from "@/components/section-heading";
import { useSfx } from "@/components/providers/sfx-provider";
import { PACK_PIVOT, gearDataUrl } from "@/lib/runner-gear";
import { DocumentRescue } from "./document-rescue";

/* ------------------------------------------------------------------ *
 *  Ahdaverse Runner — a short side-scrolling minigame (robbyleonardi-style)
 *  Character = Ahmad (photo head + canvas-drawn full body, head to toe).
 *  Auto-run, jump over bugs, grab chips. Finish the run to unlock the
 *  Certificates & SK page. The unlock lives in memory only, so a refresh
 *  locks it again and the game has to be won once more.
 * ------------------------------------------------------------------ */

type Phase = "ready" | "playing" | "crashing" | "over" | "win";

const TOTAL_LEN = 3000; // single universe run, no zones
const CRASH_TRIGGER = TOTAL_LEN - 220; // UFO swoops in just before the finish
const CRASH_MS = 2200; // fake "game rusak" crash animation before the real win
const GROUND_H = 64;
const START_LIVES = 3;
const MAX_LIVES = 3; // lives cap at 3; hearts only appear after a hit

interface SkyUfo {
  x: number;
  y: number;
  vx: number;
  vy: number;
  s: number;
  turn: number;
  ph: number;
  tilt: number;
  fireIn: number;
  charge: number;
}

interface Shot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

interface Bug {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "ground" | "air";
  bob: number;
}
interface Chip {
  x: number;
  y: number;
  taken: boolean;
  spin: number;
}
interface Heart {
  x: number;
  y: number;
  taken: boolean;
  bob: number;
}
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export function Minigame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const spriteRef = useRef<HTMLImageElement | null>(null);
  const backpackRef = useRef<HTMLImageElement | null>(null);
  const shipRef = useRef<HTMLImageElement | null>(null);
  const phaseRef = useRef<Phase>("ready");
  const [phase, setPhase] = useState<Phase>("ready");
  // after the fake crash the game is permanently broken — no replay; the board
  // switches to the scroll-driven document rescue sequence
  const [finished, setFinished] = useState(false);
  // smooth zoom-in bridge between the runner and the scroll-driven rescue
  const [transitioning, setTransitioning] = useState(false);
  const zoomTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sfx = useSfx();

  useEffect(() => {
    return () => {
      if (zoomTimer.current) clearTimeout(zoomTimer.current);
    };
  }, []);

  const g = useRef({
    w: 960,
    h: 460,
    dpr: 1,
    camX: 0,
    speed: 3.6,
    charY: 0, // offset above ground (0 = on ground)
    vy: 0,
    grounded: true,
    runT: 0,
    invincible: 0,
    shake: 0,
    score: 0,
    lives: START_LIVES,
    nextBug: 600,
    nextChip: 320,
    nextHeart: Infinity,
    bugs: [] as Bug[],
    chips: [] as Chip[],
    hearts: [] as Heart[],
    particles: [] as Particle[],
    stars: [] as { x: number; y: number; r: number; p: number }[],
    ufos: [] as SkyUfo[],
    shots: [] as Shot[],
    crashT: 0,
    raf: 0,
    running: false,
    inView: false,
    lastTs: 0,
  });

  // loop control handle (start/stop) so the RAF loop can be paused when the
  // canvas is off-screen or after the run ends, freeing the main thread.
  const loopCtl = useRef<{
    start: () => void;
    stop: () => void;
    errored: boolean;
  }>({ start: () => {}, stop: () => {}, errored: false });

  /* ---------- load character sprite sheet (8 frames, transparent bg) ---------- */
  useEffect(() => {
    const img = new Image();
    img.src = "/images/runner-spritesheet.png";
    img.onload = () => {
      spriteRef.current = img;
    };
    // identical backpack art shared with the rescue scene and the bag opening
    const pack = new Image();
    pack.src = gearDataUrl("backpack");
    pack.onload = () => {
      backpackRef.current = pack;
    };
    // same spaceship SVG used by the Experience timeline bar
    const ship = new Image();
    ship.src = "/images/spaceship.svg";
    ship.onload = () => {
      shipRef.current = ship;
    };
  }, []);

  /* The sheet holds exactly 7 figures in 266x480 cells. Each one was cut out
     with alpha connected-component labelling, so a cell can only ever contain
     its own character — the old 198px grid sliced straight through the art and
     dragged slices of the neighbouring poses into every frame.
     All cells share the same anchor: head centre at x = HEAD_X, feet on the
     baseline at y = FEET_Y, so frames never jump around while cycling. */
  const CELL_W = 266;
  const CELL_H = 480;
  const HEAD_X = 162; // head centre inside every cell
  const FEET_Y = 470; // baseline inside every cell
  const RUN_FRAMES = [0, 1, 2, 4, 5, 6]; // ground cycle
  const JUMP_FRAME = 3; // airborne stride
  const CHAR_TARGET_H = 92; // tallest figure on screen
  const REF_H = 460; // tallest figure in the sheet — one constant scale

  /* ---------- sizing ---------- */
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      g.current.w = rect.width;
      g.current.h = rect.height;
      g.current.dpr = dpr;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      const s = g.current;
      s.stars = Array.from({ length: 70 }, () => ({
        x: Math.random() * s.w * 2,
        y: Math.random() * (s.h - GROUND_H) * 0.85,
        r: Math.random() * 1.4 + 0.4,
        p: Math.random() * Math.PI * 2,
      }));
      // erratic wandering UFOs in the sky — each darts back and forth on its own
      const scales = [1.0, 0.72, 0.55, 0.85];
      s.ufos = scales.map((scale, i) => ({
        x: s.w * (0.18 + i * 0.21),
        y: s.h * (0.13 + (i % 2) * 0.12),
        vx: (Math.random() < 0.5 ? -1 : 1) * (0.7 + Math.random() * 0.9),
        vy: (Math.random() - 0.5) * 0.6,
        s: scale,
        turn: Math.random() * 1800,
        ph: Math.random() * Math.PI * 2,
        tilt: 0,
        fireIn: 800 + i * 420 + Math.random() * 900,
        charge: 0,
      }));
      // if the loop is parked (off-screen / after win), repaint once so a
      // rotation or resize doesn't leave a cleared/blank canvas.
      if (!s.running) render(performance.now());
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  /* ---------- helpers ---------- */
  const spawnBurst = (x: number, y: number, color: string, n: number) => {
    const s = g.current;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = Math.random() * 3 + 1;
      s.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 1.5,
        life: 40 + Math.random() * 30,
        maxLife: 70,
        color,
        size: Math.random() * 3 + 1.5,
      });
    }
  };

  const resetGame = useCallback(() => {
    const s = g.current;
    s.camX = 0;
    s.speed = 3.6;
    s.charY = 0;
    s.vy = 0;
    s.grounded = true;
    s.runT = 0;
    s.invincible = 0;
    s.shake = 0;
    s.score = 0;
    s.lives = START_LIVES;
    s.nextBug = 700;
    s.nextChip = 380;
    s.nextHeart = Infinity;
    s.bugs = [];
    s.chips = [];
    s.hearts = [];
    s.particles = [];
    s.shots = [];
    for (const u of s.ufos) {
      u.fireIn = 800 + Math.random() * 1400;
      u.charge = 0;
    }
    s.crashT = 0;
    phaseRef.current = "playing";
    setPhase("playing");
    loopCtl.current.start();
  }, []);

  const jump = useCallback(() => {
    const s = g.current;
    if (s.grounded) {
      s.vy = -13;
      s.grounded = false;
      sfx.play("jump");
    }
  }, [sfx]);

  const endGame = useCallback(
    (win: boolean) => {
      const s = g.current;
      phaseRef.current = win ? "win" : "over";
      setPhase(win ? "win" : "over");
      if (win) {
        // zoom into the light, then hand over to the scroll rescue which
        // unlocks the Certificates & SK archive once the docs are recovered
        setTransitioning(true);
        zoomTimer.current = setTimeout(() => {
          setFinished(true);
          setTransitioning(false);
        }, 850);
      }
    },
    []
  );

  /* ---------- update ---------- */
  const update = (dt: number) => {
    const s = g.current;
    const f = dt / 16.667; // frame-normalized factor

    // steady universe cruise
    s.speed = 4.0;
    s.camX += s.speed * f;
    s.runT += dt;

    // erratic sky UFOs: random course changes + soft screen bounds
    for (const u of s.ufos) {
      u.turn -= dt;
      if (u.turn <= 0) {
        u.turn = 350 + Math.random() * 950;
        u.vx = (Math.random() - 0.5) * 3.2;
        u.vy = (Math.random() - 0.5) * 1.6;
        if (Math.abs(u.vx) < 0.5) u.vx = (u.vx < 0 ? -1 : 1) * 0.7;
      }
      u.x += u.vx * f;
      u.y += u.vy * f;
      const pad = 50;
      if (u.x < pad) { u.x = pad; u.vx = Math.abs(u.vx); }
      if (u.x > s.w - pad) { u.x = s.w - pad; u.vx = -Math.abs(u.vx); }
      if (u.y < 44) { u.y = 44; u.vy = Math.abs(u.vy); }
      if (u.y > s.h * 0.52) { u.y = s.h * 0.52; u.vy = -Math.abs(u.vy); }
      u.tilt = Math.max(-0.3, Math.min(0.3, u.vx * 0.09));

      // telegraph then fire an energy bolt straight at Dafanda's current spot
      u.fireIn -= dt;
      u.charge = u.fireIn < 280 ? 1 - Math.max(0, u.fireIn) / 280 : 0;
      if (u.fireIn <= 0) {
        const tx = s.w * 0.16 + 28;
        const ty = s.h - GROUND_H - s.charY - 46;
        const dx = tx - u.x;
        const dy = ty - (u.y + 12 * u.s);
        const dist = Math.hypot(dx, dy) || 1;
        const sp = 5.0 + Math.random() * 1.4;
        s.shots.push({
          x: u.x,
          y: u.y + 12 * u.s,
          vx: (dx / dist) * sp,
          vy: (dy / dist) * sp,
          life: 170,
        });
        u.fireIn = 1500 + Math.random() * 1500;
        u.charge = 0;
      }
    }

    // character physics
    if (!s.grounded) {
      s.vy += 0.6 * f;
      s.charY -= s.vy * f;
      if (s.charY <= 0) {
        s.charY = 0;
        s.vy = 0;
        s.grounded = true;
      }
    }

    // running dust kicked up behind the feet
    if (
      s.grounded &&
      s.particles.length < 120 &&
      Math.random() < 0.2 * f
    ) {
      s.particles.push({
        x: s.w * 0.16 + 8 + Math.random() * 6,
        y: s.h - GROUND_H - 2,
        vx: -1.2 - Math.random() * 1.2,
        vy: -0.3 - Math.random() * 0.4,
        life: 22 + Math.random() * 14,
        maxLife: 36,
        color: "#5F625C",
        size: 2 + Math.random() * 2,
      });
    }
    if (s.invincible > 0) s.invincible -= dt;
    if (s.shake > 0) s.shake -= dt;

    // just before the finish, a rogue UFO "crashes" the screen (fake glitch,
    // actually the finish celebration) before opening Dokumen Pencapaian
    if (s.camX >= CRASH_TRIGGER) {
      s.crashT = 0;
      s.shake = 260;
      phaseRef.current = "crashing";
      setPhase("crashing");
      return;
    }

    // spawn obstacles & chips ahead of camera
    const ahead = s.camX + s.w + 60;
    while (s.nextBug < ahead) {
      const air = Math.random() < 0.26;
      const w = 26 + Math.random() * 20;
      const h = air
        ? 26 + Math.random() * 14
        : 30 + Math.random() * 24;
      s.bugs.push({
        x: s.nextBug,
        y: air ? GROUND_H + 100 + Math.random() * 30 : GROUND_H,
        w,
        h,
        kind: air ? "air" : "ground",
        bob: Math.random() * Math.PI * 2,
      });
      const gap = 500 + Math.random() * 240;
      s.nextBug += Math.max(280, gap) + w;
    }
    while (s.nextChip < ahead) {
      const high = Math.random() < 0.55;
      s.chips.push({
        x: s.nextChip,
        y: GROUND_H + (high ? 96 + Math.random() * 50 : 34 + Math.random() * 24),
        taken: false,
        spin: Math.random() * Math.PI * 2,
      });
      s.nextChip += 220 + Math.random() * 200;
    }
    while (s.nextHeart < ahead) {
      const hx = s.nextHeart;
      s.nextHeart = Infinity;
      const clash = s.bugs.some((b) => b.x < hx + 70 && b.x + b.w > hx - 30);
      s.hearts.push({
        x: clash ? hx + 110 : hx,
        y: GROUND_H + 62 + Math.random() * 30, // reachable in one jump
        taken: false,
        bob: Math.random() * Math.PI * 2,
      });
    }

    // despawn behind camera
    s.bugs = s.bugs.filter((b) => b.x + b.w > s.camX - 80);
    s.chips = s.chips.filter((c) => c.x > s.camX - 80 && !c.taken);
    s.hearts = s.hearts.filter((h) => h.x > s.camX - 80 && !h.taken);

    // collisions (match the sprite character size: 92px tall)
    const charW = 56;
    const charH = 92;
    const cx = s.w * 0.16;
    const charCx = cx + charW / 2; // character centre, screen space
    // Character and chips are both measured from the canvas bottom: the feet
    // rest on the ground line at GROUND_H, so the centre sits GROUND_H + charY
    // + charH/2 above the bottom. c.y is already in that same space.
    const charCy = GROUND_H + s.charY + charH / 2;
    const step = s.speed * f; // how far the world scrolled this frame
    const cyTop = s.h - GROUND_H - s.charY - charH;
    const cx0 = cx + 10;
    const cx1 = cx + charW - 10;
    const cy0 = cyTop + 12;
    const cy1 = cyTop + charH;

    for (const b of s.bugs) {
      const bx0 = b.x - s.camX;
      const bx1 = bx0 + b.w;
      const by0 = s.h - b.y - b.h;
      const by1 = s.h - b.y;
      if (s.invincible <= 0 && cx1 > bx0 && cx0 < bx1 && cy1 > by0 && cy0 < by1) {
        s.lives -= 1;
        s.invincible = 1600;
        s.shake = 320;
        sfx.play("error");
        spawnBurst(bx0 + b.w / 2, by0 + b.h / 2, "#E9C446", 14);
        if (s.lives <= 0) {
          endGame(false);
          return;
        }
        // losing a life queues an extra-life pickup ahead of the runner
        if (s.hearts.length < 2) {
          s.nextHeart = Math.min(s.nextHeart, s.camX + s.w + 40);
        }
      }
    }
    for (const c of s.chips) {
      if (c.taken) continue;
      const px = c.x - s.camX;
      // This used to read `Math.abs(s.charY + 46 - c.y)`, which forgot that
      // c.y is measured from the canvas bottom while charY is measured from
      // the ground line — the whole pickup band sat GROUND_H (64px) too low,
      // so chips were passed straight through without scoring.
      const dy = Math.abs(charCy - c.y);
      // swept test: the chip travels `step` px this frame, so check the
      // interval it crossed rather than a single sample point
      const overlapsX = px + step > charCx - 44 && px < charCx + 44;
      if (overlapsX && dy < 58) {
        c.taken = true;
        s.score += 10;
        sfx.play("coin");
        spawnBurst(px, s.h - c.y, "#0E7C86", 8);
      }
    }
    for (const heart of s.hearts) {
      if (heart.taken) continue;
      const px = heart.x - s.camX;
      const dy = Math.abs(charCy - heart.y);
      const overlapsX = px + step > charCx - 44 && px < charCx + 44;
      if (overlapsX && dy < 58 && s.lives < MAX_LIVES) {
        heart.taken = true;
        s.lives += 1;
        sfx.play("coin");
        spawnBurst(px, s.h - heart.y, "#EC4899", 14);
      }
    }

    // UFO laser bolts aimed at Dafanda — a hit costs one pink heart
    for (const shot of s.shots) {
      shot.x += shot.vx * f;
      shot.y += shot.vy * f;
      shot.life -= f;
      if (
        s.invincible <= 0 &&
        shot.x > cx0 - 6 && shot.x < cx1 + 6 &&
        shot.y > cy0 - 6 && shot.y < cy1 + 6
      ) {
        shot.life = 0;
        s.lives -= 1;
        s.invincible = 1600;
        s.shake = 320;
        sfx.play("error");
        spawnBurst(shot.x, shot.y, "#EC4899", 14);
        if (s.lives <= 0) {
          endGame(false);
          return;
        }
        if (s.hearts.length < 2) {
          s.nextHeart = Math.min(s.nextHeart, s.camX + s.w + 40);
        }
      }
    }
    s.shots = s.shots.filter(
      (sh) =>
        sh.life > 0 &&
        sh.x > -40 && sh.x < s.w + 40 &&
        sh.y > -40 && sh.y < s.h + 40
    );

    // particles
    for (const p of s.particles) {
      p.x += p.vx * f;
      p.y += p.vy * f;
      p.vy += 0.12 * f;
      p.life -= f;
    }
    s.particles = s.particles.filter((p) => p.life > 0);
  };

  /* particles keep flying after the run ends (win fireworks / death burst) */
  const updateParticles = (dt: number) => {
    const s = g.current;
    const f = dt / 16.667;
    for (const p of s.particles) {
      p.x += p.vx * f;
      p.y += p.vy * f;
      p.vy += 0.12 * f;
      p.life -= f;
    }
    s.particles = s.particles.filter((p) => p.life > 0);
  };

  /* fake crash: the UFO hits the screen, glitches, then reveals the real win */
  const updateCrash = (dt: number) => {
    const s = g.current;
    const f = dt / 16.667;
    s.crashT += dt;
    s.camX = Math.min(TOTAL_LEN, s.camX + s.speed * f);
    // keep the screen shaking/jittering during the crash
    s.shake = Math.max(s.shake, s.crashT < 900 ? 120 : 40);
    updateParticles(dt);
    if (s.crashT >= CRASH_MS) {
      endGame(true);
    }
  };

  /* ---------- render ---------- */
  const render = (ts: number) => {
    const canvas = canvasRef.current;
    const s = g.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { w, h, dpr } = s;
    ctx.save();
    ctx.scale(dpr, dpr);
    if (s.shake > 0) {
      ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
    }

    // background
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#FAFAF8");
    grad.addColorStop(1, "#F2F1ED");
    ctx.fillStyle = grad;
    ctx.fillRect(-10, -10, w + 20, h + 20);

    // stars (far parallax)
    const t = ts / 1000;
    for (const st of s.stars) {
      const sx = ((st.x - s.camX * 0.22) % (w * 2) + w * 2) % (w * 2);
      if (sx < w) {
        ctx.globalAlpha = 0.35 + 0.3 * Math.sin(t * 2 + st.p);
        ctx.fillStyle = "#5F625C";
        ctx.fillRect(sx, st.y, st.r, st.r);
      }
    }
    ctx.globalAlpha = 1;

    // backdrop: big AHDAVERSE wordmark drifting in parallax (universe theme)
    const wordStep = 900;
    for (let i = 0; i < 6; i++) {
      const wx = i * wordStep + 380 - s.camX * 0.35;
      if (wx > -520 && wx < w + 520) {
        ctx.font = "900 104px 'Arial Black', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "rgba(26, 27, 25,0.075)";
        ctx.fillText("AHDAVERSE", wx, h * 0.42);
      }
    }

    // erratic sky UFOs darting back and forth + charging their blasters
    for (const u of s.ufos) {
      drawUfo(ctx, u.x, u.y, u.s, u.tilt, t, u.ph);
      if (u.charge > 0) {
        ctx.save();
        ctx.fillStyle = "#E9C446";
        ctx.shadowColor = "#E9C446";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(u.x, u.y + 10 * u.s, 2 + u.charge * 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // glowing yellow laser bolts fired at Dafanda
    for (const shot of s.shots) {
      ctx.save();
      ctx.strokeStyle = "#E9C446";
      ctx.shadowColor = "#E9C446";
      ctx.shadowBlur = 14;
      ctx.lineWidth = 2.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(shot.x - shot.vx * 2.6, shot.y - shot.vy * 2.6);
      ctx.lineTo(shot.x, shot.y);
      ctx.stroke();
      ctx.fillStyle = "#FFF7CC";
      ctx.beginPath();
      ctx.arc(shot.x, shot.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // crashing UFO: swoops in from the top-right, hits the screen, glitches
    if (phaseRef.current === "crashing") {
      const cp = Math.min(1, s.crashT / CRASH_MS);
      const dive = Math.min(1, s.crashT / 700);
      const ease = 1 - Math.pow(1 - dive, 3);
      const ux = w * (1.15 - ease * 0.65) + Math.sin(s.crashT * 0.04) * 8;
      const uy = h * (-0.12 + ease * 0.46) + Math.sin(s.crashT * 0.05) * 6;
      const sc = 1.5 + ease * 1.5;
      drawUfo(ctx, ux, uy, sc, Math.sin(s.crashT * 0.02) * 0.25, t, 0);
      // impact shockwave + expanding scan ring
      if (s.crashT > 620) {
        const ring = (s.crashT - 620) / 14;
        ctx.save();
        ctx.strokeStyle = `rgba(14,124,134,${Math.max(0, 0.55 - ring / 60)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.34, ring, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      // horizontal glitch bars across the "broken" screen
      const bars = 6;
      for (let i = 0; i < bars; i++) {
        const gy2 = ((i * 97 + Math.floor(s.crashT * 0.6)) % Math.round(h));
        const gh = 2 + (i % 3) * 3;
        ctx.fillStyle = i % 2 === 0 ? "rgba(14,124,134,0.22)" : "rgba(233,196,70,0.24)";
        ctx.fillRect((Math.sin(t * 9 + i) * 0.5 + 0.5) * 40, gy2, w, gh);
      }
      // brief chromatic tint at impact
      if (s.crashT > 620 && s.crashT < 1100) {
        ctx.fillStyle = "rgba(14,124,134,0.06)";
        ctx.fillRect(0, 0, w, h);
      }
    }

    // ground
    const gy = h - GROUND_H;
    ctx.fillStyle = "#E9E7DF";
    ctx.fillRect(-10, gy, w + 20, GROUND_H + 10);
    ctx.strokeStyle = "rgba(14, 124, 134,0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, gy);
    ctx.lineTo(w + 10, gy);
    ctx.stroke();
    // chevrons
    ctx.fillStyle = "rgba(14, 124, 134,0.10)";
    const chevW = 26;
    const off = s.camX % chevW;
    for (let x = -off - chevW; x < w + chevW; x += chevW) {
      ctx.beginPath();
      ctx.moveTo(x, h - 10);
      ctx.lineTo(x + chevW / 2, gy + 12);
      ctx.lineTo(x + chevW, h - 10);
      ctx.closePath();
      ctx.fill();
    }

    // chips
    for (const c of s.chips) {
      const px = c.x - s.camX;
      if (px < -30 || px > w + 30) continue;
      const py = h - c.y;
      const sq = Math.abs(Math.cos(t * 3 + c.spin));
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(0.4 + sq * 0.6, 1);
      ctx.shadowColor = "rgba(14, 124, 134,0.8)";
      ctx.shadowBlur = 12;
      ctx.fillStyle = "#0E7C86";
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(9, 0);
      ctx.lineTo(0, 11);
      ctx.lineTo(-9, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // extra-life hearts (drop when a life is lost)
    for (const heart of s.hearts) {
      const px = heart.x - s.camX;
      if (px < -30 || px > w + 30) continue;
      const py = h - heart.y + Math.sin(t * 3 + heart.bob) * 5;
      const pulse = 1 + 0.08 * Math.sin(t * 6 + heart.bob);
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(pulse, pulse);
      ctx.shadowColor = "rgba(236, 72, 153,0.9)";
      ctx.shadowBlur = 16;
      ctx.fillStyle = "#EC4899";
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.bezierCurveTo(-16, -2, -10, -13, 0, -5);
      ctx.bezierCurveTo(10, -13, 16, -2, 0, 10);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(26, 27, 25,0.25)";
      ctx.beginPath();
      ctx.arc(-4, -5, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // aliens — living creatures: breathing body, blinking eyes, wriggling
    // antennae & tentacles, expressive mouth, pupils that track the runner
    for (const b of s.bugs) {
      const bx = b.x - s.camX;
      if (bx < -60 || bx > w + 60) continue;
      const by = h - b.y - b.h + (b.kind === "air" ? Math.sin(t * 4 + b.bob) * 6 : 0);
      const cx2 = bx + b.w / 2;
      const cy2 = by + b.h / 2;
      // all aliens are yellow — ground and air variants only differ in shade
      const baseColor = b.kind === "air" ? "#F2D34B" : "#E9C446";
      const breath = 1 + 0.07 * Math.sin(t * 3.6 + b.bob);
      const sway = Math.sin(t * 2.4 + b.bob) * 0.06;
      ctx.save();
      ctx.translate(cx2, cy2);
      ctx.rotate(sway);
      ctx.scale(breath, 2 - breath); // squash & stretch as it breathes

      // soft living aura
      ctx.shadowColor = baseColor;
      ctx.shadowBlur = 18;
      ctx.fillStyle = baseColor;
      ctx.beginPath();
      ctx.ellipse(0, 0, b.w / 2, b.h / 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // glossy highlight + alien spots
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.beginPath();
      ctx.ellipse(-b.w * 0.16, -b.h * 0.22, b.w * 0.24, b.h * 0.13, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(26,27,25,0.10)";
      ctx.beginPath();
      ctx.arc(b.w * 0.22, b.h * 0.16, 2.4, 0, Math.PI * 2);
      ctx.arc(b.w * 0.08, b.h * 0.26, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // wriggling tentacle legs
      const legPhase = t * 8 + b.bob;
      ctx.strokeStyle = baseColor;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      for (let i = -1; i <= 1; i++) {
        const swing = Math.sin(legPhase + i * 1.4) * 4;
        ctx.beginPath();
        ctx.moveTo(-b.w * 0.16, b.h * 0.3 + i * 3);
        ctx.quadraticCurveTo(-b.w * 0.22 - swing * 0.5, b.h * 0.36 + i * 3, -b.w * 0.18 - swing, b.h * 0.44 + i * 3);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(b.w * 0.16, b.h * 0.3 + i * 3);
        ctx.quadraticCurveTo(b.w * 0.22 + swing * 0.5, b.h * 0.36 + i * 3, b.w * 0.18 + swing, b.h * 0.44 + i * 3);
        ctx.stroke();
      }

      // wiggling antennae with glowing tips
      const antWig = Math.sin(t * 5 + b.bob) * 3;
      ctx.strokeStyle = "rgba(26, 27, 25,0.65)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-b.w * 0.18, -b.h * 0.42);
      ctx.quadraticCurveTo(-b.w * 0.3, -b.h * 0.64, -b.w * 0.24 + antWig, -b.h * 0.78);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(b.w * 0.18, -b.h * 0.42);
      ctx.quadraticCurveTo(b.w * 0.3, -b.h * 0.64, b.w * 0.24 - antWig, -b.h * 0.78);
      ctx.stroke();
      const tipGlow = 0.55 + 0.45 * Math.sin(t * 6 + b.bob);
      ctx.fillStyle = `rgba(233, 196, 70,${tipGlow})`;
      ctx.shadowColor = baseColor;
      ctx.shadowBlur = 7;
      ctx.beginPath();
      ctx.arc(-b.w * 0.24 + antWig, -b.h * 0.78, 2.3, 0, Math.PI * 2);
      ctx.arc(b.w * 0.24 - antWig, -b.h * 0.78, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // blinking eyes — pupils glance toward the runner (left)
      const blink = (Math.sin(t * 1.7 + b.bob * 3) > 0.96) ? 0.12 : 1;
      const eyeY = -b.h * 0.12;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * b.w * 0.18, eyeY);
        ctx.scale(1, blink);
        ctx.fillStyle = "#FAFAF8";
        ctx.beginPath();
        ctx.ellipse(0, 0, 3.6, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#1A1B19";
        ctx.beginPath();
        ctx.arc(-1.2, 0.3, 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.9)";
        ctx.beginPath();
        ctx.arc(-1.9, -0.7, 0.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // little animated mouth
      const mouthOpen = 1 + Math.sin(t * 4 + b.bob) * 0.5;
      ctx.fillStyle = "rgba(26,27,25,0.7)";
      ctx.beginPath();
      ctx.ellipse(0, b.h * 0.12, 2.6, 1.4 * mouthOpen, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // character — sprite sheet frames (7 frames, transparent bg, smooth cycle)
    const sprite = spriteRef.current;
    // same width the collision code uses, so the sprite sits exactly where the
    // pickup and hit boxes are
    const cw = 56;
    const ch = CHAR_TARGET_H; // visual height
    const cx = w * 0.16;
    const grounded = s.grounded;
    const runPhase = s.runT / 75; // ~13 fps — smooth running cycle
    const bob = grounded ? Math.sin(runPhase * Math.PI * 2) * 1.8 : 0;
    const feetY = h - GROUND_H - s.charY;
    const lean = grounded
      ? 0.05
      : Math.max(-0.12, Math.min(0.12, s.vy * 0.01));
    const flash = s.invincible > 0 && Math.floor(ts / 90) % 2 === 0;

    if (!sprite) {
      // fallback silhouette until the sprite sheet loads
      ctx.fillStyle = "#0E7C86";
      roundRect(ctx, cx, feetY - ch, cw, ch, 10);
      ctx.fill();
    } else {
      // ground shadow — shrinks as the runner rises
      const shadowScale = 1 - Math.min(0.55, s.charY / 240);
      ctx.globalAlpha = 0.35 * shadowScale;
      ctx.fillStyle = "#000";
      ctx.beginPath();
      ctx.ellipse(
        cx + cw / 2,
        h - GROUND_H + 6,
        28 * shadowScale,
        6 * shadowScale,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.globalAlpha = 1;

      // select frame: jump frame when airborne, otherwise cycle ground frames
      const frameIndex = grounded
        ? RUN_FRAMES[Math.floor(runPhase) % RUN_FRAMES.length]
        : JUMP_FRAME;
      // one constant scale for every frame: normalising each frame to the same
      // height made the runner visibly pulse
      const scale = CHAR_TARGET_H / REF_H;

      ctx.save();
      ctx.translate(cx + cw / 2, feetY + bob);
      ctx.rotate(lean);
      if (flash) ctx.globalAlpha = 0.35;
      // soft rim light: the outfit is near-black and would otherwise vanish
      // against the near-black background
      ctx.shadowColor = "rgba(14, 124, 134,0.55)";
      ctx.shadowBlur = 14;
      // Draw the whole cell rather than a tight crop, anchored so that the head
      // sits on the pivot and the feet sit on the ground line. Because every
      // cell carries the same anchor there is nothing to clip and nothing from
      // a neighbouring cell can ever appear.
      ctx.drawImage(
        sprite,
        frameIndex * CELL_W,
        0,
        CELL_W,
        CELL_H,
        -HEAD_X * scale,
        -FEET_Y * scale,
        CELL_W * scale,
        CELL_H * scale
      );
      // the exact same backpack, swaying from his shoulder with each stride
      if (backpackRef.current) {
        ctx.shadowBlur = 0;
        const packSway =
          Math.sin((runPhase * Math.PI * 2) / RUN_FRAMES.length) * 0.028 +
          (grounded ? 0 : -0.03);
        ctx.save();
        ctx.translate(
          (PACK_PIVOT.x - HEAD_X) * scale,
          (PACK_PIVOT.y - FEET_Y) * scale
        );
        ctx.rotate(packSway);
        ctx.drawImage(
          backpackRef.current,
          -PACK_PIVOT.x * scale,
          -PACK_PIVOT.y * scale,
          CELL_W * scale,
          CELL_H * scale
        );
        ctx.restore();
      }
      ctx.restore();
    }

    // particles
    for (const p of s.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    /* ---------- HUD ---------- */
    ctx.font = "700 13px ui-monospace, monospace";
    ctx.textBaseline = "top";
    // score
    ctx.textAlign = "left";
    ctx.fillStyle = "#1A1B19";
    ctx.fillText(`SKOR ${String(s.score).padStart(4, "0")}`, 16, 14);
    // lives
    ctx.textAlign = "right";
    ctx.fillStyle = "#EC4899";
    ctx.fillText("♥".repeat(Math.max(0, s.lives)) + "♡".repeat(Math.max(0, MAX_LIVES - s.lives)), w - 16, 14);
    // progress bar (a small spaceship rides along it, matching the timeline)
    const prog = Math.min(1, s.camX / TOTAL_LEN);
    const barX = 16;
    const barW = w - 32;
    const barY = 36;
    ctx.fillStyle = "rgba(26, 27, 25,0.10)";
    ctx.fillRect(barX, barY, barW, 4);
    ctx.fillStyle = "#0E7C86";
    ctx.fillRect(barX, barY, barW * prog, 4);
    // identical spaceship marker riding the progress head
    const shipX = barX + barW * prog;
    if (shipRef.current) {
      ctx.save();
      ctx.translate(shipX, barY + 2);
      ctx.rotate(Math.PI / 2); // point forward along the run
      ctx.drawImage(shipRef.current, -12, -12, 24, 24);
      ctx.restore();
    }

    ctx.restore();
  };

  /* ---------- loop ---------- */
  useEffect(() => {
    const s = g.current;
    const loop = (ts: number) => {
      if (!s.running) return;
      if (!s.lastTs) s.lastTs = ts;
      const dt = Math.min(50, ts - s.lastTs);
      s.lastTs = ts;
      try {
        if (s.inView) {
          if (phaseRef.current === "playing") {
            update(dt);
            // the run must repaint every frame — without this the canvas keeps
            // showing the last "ready" frame while the state advances silently
            render(ts);
          } else if (phaseRef.current === "crashing") {
            updateCrash(dt);
            render(ts);
          } else if (phaseRef.current === "win" || phaseRef.current === "over") {
            updateParticles(dt);
            render(ts);
            // celebration / death burst has settled — stop drawing to free the
            // main thread (matters most on lower-powered mobile devices)
            if (s.particles.length === 0) {
              s.running = false;
              cancelAnimationFrame(s.raf);
              return;
            }
          } else {
            render(ts);
          }
        }
      } catch (err) {
        // a transient canvas error must never silently kill the loop
        if (!loopCtl.current.errored) {
          loopCtl.current.errored = true;
          console.error("[minigame] render loop error", err);
        }
        s.running = false;
        cancelAnimationFrame(s.raf);
        return;
      }
      s.raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (s.running) return;
      s.running = true;
      s.lastTs = 0;
      s.raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      s.running = false;
      cancelAnimationFrame(s.raf);
    };
    loopCtl.current = { start, stop, errored: false };
    // start only if the canvas is on-screen; the IntersectionObserver below
    // will start/stop it as the section scrolls in and out of view.
    if (s.inView) start();
    return () => stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- pause when off-screen / tab hidden ---------- */
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        g.current.inView = entry.isIntersecting;
        if (entry.isIntersecting) loopCtl.current.start();
        else loopCtl.current.stop();
      },
      { threshold: 0.15 }
    );
    io.observe(wrap);
    // `inView` belongs to the IntersectionObserver — this handler must only
    // pause/resume the loop. Clobbering `inView` here used to freeze the canvas
    // for good: on returning to the tab the loop restarted with inView === false
    // and did nothing, and the observer never fires again while the section
    // stays in view.
    const onVis = () => {
      if (document.hidden) loopCtl.current.stop();
      else if (g.current.inView) loopCtl.current.start();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  /* ---------- input ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!g.current.inView) return;
      if (e.code !== "Space" && e.code !== "ArrowUp" && e.code !== "KeyW") return;
      const el = document.activeElement;
      if (el && el.tagName === "BUTTON") return; // let buttons handle space
      e.preventDefault();
      if (phaseRef.current === "ready") resetGame();
      else if (phaseRef.current === "playing") jump();
      else if (phaseRef.current === "over") resetGame();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [resetGame, jump]);

  /* ---------- pointer input ----------
   * During a run a press jumps straight away (must feel instant). Otherwise a
   * press only *arms* a restart, which fires on release and only when the
   * pointer barely moved — on a phone a vertical swipe across the canvas has to
   * scroll the page instead of starting the game. Taps that land on a button
   * are left to that button. */
  const pressRef = useRef<{ x: number; y: number; t: number } | null>(null);

  const onPointerDown = (e: RPointerEvent<HTMLElement>) => {
    if (phaseRef.current === "playing") {
      jump();
      return;
    }
    pressRef.current = { x: e.clientX, y: e.clientY, t: Date.now() };
  };

  const onPointerUp = (e: RPointerEvent<HTMLElement>) => {
    const p = pressRef.current;
    pressRef.current = null;
    if (!p || phaseRef.current === "playing" || phaseRef.current === "win" || phaseRef.current === "crashing") return;
    if (e.target instanceof Element && e.target.closest("button")) return;
    const moved = Math.hypot(e.clientX - p.x, e.clientY - p.y);
    if (moved > 12 || Date.now() - p.t > 700) return; // that was a scroll, not a tap
    resetGame();
  };

  const goCertificates = () => {
    document.getElementById("certificates")?.scrollIntoView({ behavior: "smooth" });
  };

  // Once the run is over, the game board is replaced by the scroll rescue.
  const gameCompleted = finished;

  return (
    <motion.section
      id="minigame"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative bg-[#F2F1ED] px-6 pb-24 pt-28"
    >
      {/* soft gradient handoff from the hero — no hard straight line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-background to-transparent"
      />
      {/* gentle breathing accent so the boundary feels alive, not a rigid rule */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 flex justify-center"
      >
        <div className="divider-breathe mt-4 flex items-center gap-3">
          <span className="h-px w-20 bg-gradient-to-r from-transparent to-[#0E7C86]/55" />
          <span className="h-2 w-2 rounded-full bg-[#0E7C86]/70 shadow-[0_0_10px_rgba(14,124,134,0.5)]" />
          <span className="h-px w-20 bg-gradient-to-l from-transparent to-[#0E7C86]/55" />
        </div>
      </div>

      <div className="container">
        <SectionHeading title="Minigame" />
      </div>

      <div className="relative mx-auto mt-12 max-w-5xl">
        {gameCompleted ? <DocumentRescue /> : null}
        <motion.div
          ref={wrapRef}
          data-cursor="JUMP"
          animate={
            transitioning
              ? { scale: 1.16, opacity: 0.12, filter: "blur(6px)" }
              : { scale: 1, opacity: 1, filter: "blur(0px)" }
          }
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className={`relative overflow-hidden rounded-2xl border border-arcade-line bg-arcade-bg shadow-[0_0_60px_rgba(26, 27, 25,0.20)] ${gameCompleted ? "hidden" : ""}`}
        >
          {transitioning ? (
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0.25, opacity: 0 }}
              animate={{ scale: 2.8, opacity: [0, 0.95, 0.2] }}
              transition={{ duration: 0.82, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-0 z-40 bg-[radial-gradient(closest-side,rgba(255,247,204,0.98),rgba(233,196,70,0.65)_35%,rgba(14,124,134,0.25)_65%,transparent_80%)]"
            />
          ) : null}
          <canvas
            ref={canvasRef}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            className="block h-[380px] w-full touch-pan-y select-none sm:h-[460px]"
          />

          {/* overlays */}
          {phase === "ready" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-arcade-bg/95 px-6 text-center">
              <p className="font-condensed text-4xl uppercase tracking-wide text-[#1A1B19] sm:text-5xl">
                AHDAVERSE <span className="text-[#0E7C86]">RUNNER</span>
              </p>
              <p className="max-w-sm text-sm text-[#5F625C]">
                Alien mencuri Dokumen Pencapaian Dafanda. Bantu dia mengejar, lompat hindari serangan alien, dan raih garis finish untuk mengambilnya kembali.
              </p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  resetGame();
                }}
                className="mt-1 rounded-full bg-[#1A1B19] px-8 py-3 font-mono text-xs tracking-[0.25em] text-[#FAFAF8] transition hover:bg-[#333632]"
              >
                MAIN SEKARANG
              </button>
              <p className="mt-2 font-mono text-[11px] text-[#7A7C74]">
                SPACE / ↑ / TAP = lompat
              </p>
            </div>
          )}

          {phase === "crashing" && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#0B0E10]/10 px-6 text-center">
              <motion.p
                initial={{ opacity: 0, scale: 1.3, x: -8 }}
                animate={{ opacity: [0, 1, 0.8, 1, 0.9, 1], scale: [1.3, 1, 1.02, 0.99, 1], x: [-8, 6, -4, 3, 0] }}
                transition={{ duration: 0.9, ease: "easeOut" }}
                className="font-condensed text-5xl uppercase tracking-[0.04em] text-[#E9C446] drop-shadow-[0_0_18px_rgba(14,124,134,0.8)] sm:text-7xl"
                style={{ textShadow: "3px 0 rgba(14,124,134,0.7), -3px 0 rgba(233,196,70,0.6)" }}
              >
                BERBAHAYA!
              </motion.p>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.9, 0.6, 0.9] }}
                transition={{ duration: 1.2, delay: 0.35 }}
                className="mt-3 max-w-lg font-mono text-xs uppercase tracking-[0.22em] text-[#0E7C86] sm:text-sm"
              >
                Alien kabur makin jauh — bantu Dafa berusaha lebih keras lagi
              </motion.p>
            </div>
          )}

          {phase === "over" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-arcade-bg/95">
              <p className="font-condensed text-4xl uppercase tracking-wide text-[#8F6F18] sm:text-5xl">
                PERMAINAN SELESAI
              </p>
              <p className="font-mono text-sm text-[#4E514B]">
                SKOR {g.current.score}
              </p>
              <p className="font-mono text-[11px] text-[#5F625C]">
                Dokumen belum berhasil diambil. Bantu Dafanda sekali lagi
              </p>
              <button
                onClick={resetGame}
                className="mt-2 rounded-full bg-[#1A1B19] px-6 py-2 font-mono text-xs tracking-[0.25em] text-[#FAFAF8] transition hover:bg-[#333632]"
              >
                COBA LAGI
              </button>
            </div>
          )}

          {phase === "win" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-arcade-bg/95">
              <p className="font-condensed text-4xl uppercase tracking-wide text-[#0E7C86] sm:text-5xl">
                DOKUMEN BERHASIL DIAMBIL!
              </p>
              <p className="font-mono text-sm text-[#4E514B]">
                SKOR {g.current.score}
              </p>
              <p className="rounded-full border border-[#0E7C86]/30 bg-[#0E7C86]/10 px-4 py-1.5 font-mono text-[11px] text-[#0E7C86]">
                ✓ Dafanda mendapatkan kembali Dokumen Pencapaiannya
              </p>
              <button
                onClick={goCertificates}
                className="mt-2 rounded-full bg-[#1A1B19] px-6 py-2 font-mono text-xs font-bold tracking-[0.25em] text-[#FAFAF8] transition hover:bg-[#333632]"
              >
                LIHAT DOKUMEN PENCAPAIAN →
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */

function drawUfo(
  ctx: CanvasRenderingContext2D,
  ux: number,
  uy: number,
  us: number,
  tilt: number,
  t: number,
  ph: number
) {
  ctx.save();
  ctx.translate(ux, uy);
  ctx.rotate(tilt);
  ctx.scale(us, us);
  // beam
  const beam = ctx.createLinearGradient(0, 6, 0, 46);
  beam.addColorStop(0, "rgba(14,124,134,0.20)");
  beam.addColorStop(1, "rgba(14,124,134,0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(-7, 6);
  ctx.lineTo(7, 6);
  ctx.lineTo(22, 46);
  ctx.lineTo(-22, 46);
  ctx.closePath();
  ctx.fill();
  // dome
  ctx.fillStyle = "rgba(14,124,134,0.55)";
  ctx.beginPath();
  ctx.ellipse(0, -3, 11, 8, 0, Math.PI, 0);
  ctx.fill();
  // saucer body
  ctx.fillStyle = "#1A1B19";
  ctx.beginPath();
  ctx.ellipse(0, 2, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(233,196,70,0.85)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(0, 2, 22, 6, 0, 0, Math.PI * 2);
  ctx.stroke();
  // blinking lights
  for (let k = -1; k <= 1; k++) {
    const lit = 0.35 + 0.65 * Math.abs(Math.sin(t * 4 + ph + k));
    ctx.fillStyle = `rgba(233,196,70,${lit})`;
    ctx.beginPath();
    ctx.arc(k * 10, 3, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
