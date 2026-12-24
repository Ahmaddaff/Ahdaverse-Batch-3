"use client";

import { useEffect, useRef } from "react";

/**
 * Interactive universe layer painted on a fixed, pointer-events-none canvas
 * behind the page content. It never changes section colors (only very faint
 * teal/gold starlight) and drifts gently toward the cursor so the background
 * feels alive without distracting from the editorial layout.
 */
export function UniverseBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

    type Star = { x: number; y: number; r: number; phase: number; depth: number; gold: boolean };
    let stars: Star[] = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const count = Math.min(90, Math.max(40, Math.round((w * h) / 22000)));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.3 + 0.4,
        phase: Math.random() * Math.PI * 2,
        depth: Math.random() * 0.8 + 0.2,
        gold: Math.random() < 0.22,
      }));
    };
    resize();

    const onMove = (e: MouseEvent) => {
      mouse.tx = e.clientX / Math.max(1, w);
      mouse.ty = e.clientY / Math.max(1, h);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("resize", resize);

    const draw = (ts: number) => {
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      const t = ts / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const ox = (mouse.x - 0.5) * 26;
      const oy = (mouse.y - 0.5) * 26;
      for (const s of stars) {
        const sx = ((s.x - ox * s.depth) % w + w) % w;
        const sy = ((s.y - oy * s.depth) % h + h) % h;
        const twinkle = 0.12 + 0.22 * (0.5 + 0.5 * Math.sin(t * 1.4 + s.phase));
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = s.gold ? "#E9C446" : "#0E7C86";
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
        // occasional 4-point sparkle on brighter teal stars
        if (!s.gold && s.r > 1.3) {
          ctx.globalAlpha = twinkle * 0.5;
          ctx.fillRect(sx - 3, sy - 0.4, 6, 0.8);
          ctx.fillRect(sx - 0.4, sy - 3, 0.8, 6);
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] opacity-70"
    />
  );
}
