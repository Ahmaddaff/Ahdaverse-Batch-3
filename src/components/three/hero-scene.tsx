"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Float,
  Icosahedron,
  MeshDistortMaterial,
} from "@react-three/drei";
import type { Group, Mesh, WebGLRenderer } from "three";
import { useScroll, useSpring, type MotionValue } from "framer-motion";

function CoreMesh({ progress }: { progress: MotionValue<number> }) {
  const mesh = useRef<Mesh>(null);
  const group = useRef<Group>(null);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (event: MouseEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useFrame((state, delta) => {
    if (!mesh.current) return;
    mesh.current.rotation.x += delta * 0.12;
    mesh.current.rotation.y += delta * 0.16;
    mesh.current.position.x +=
      (pointer.current.x * 0.5 - mesh.current.position.x) * 0.04;
    mesh.current.position.y +=
      (pointer.current.y * 0.35 - mesh.current.position.y) * 0.04;

    // scroll-linked storytelling: the core shrinks and spins away as the
    // user scrolls past the hero (Lusion-style depth on scroll)
    const p = progress.get();
    if (group.current) {
      const s = 1 - p * 0.55;
      group.current.scale.setScalar(s);
      group.current.rotation.z = p * 0.8;
    }
    void state;
  });

  return (
    <Float speed={1.6} rotationIntensity={0.5} floatIntensity={1.4}>
      <group ref={group}>
        <Icosahedron args={[1.7, 4]} ref={mesh}>
          <MeshDistortMaterial
            color="#E2E0D8"
            roughness={0.95}
            metalness={0}
            distort={0.3}
            speed={1.4}
            transparent
            opacity={0.4}
          />
        </Icosahedron>
        <Icosahedron args={[2.35, 1]}>
          <meshBasicMaterial
            color="#0E7C86"
            wireframe
            transparent
            opacity={0.08}
          />
        </Icosahedron>
      </group>
    </Float>
  );
}

/**
 * Interactive 3D hero background: a floating distorted icosahedron with a
 * wireframe shell and a particle starfield. The core follows the cursor and
 * reacts to scroll progress through the hero section.
 *
 * Two guards keep a blank canvas from ever showing up on the dashboard:
 *  - the render loop stops while the hero is off screen, so the GPU is not
 *    drawing a section nobody is looking at (and the browser is far less
 *    likely to reclaim the drawing buffer while the visitor scrolls away)
 *  - a lost WebGL context paints the canvas blank/white until it comes back,
 *    so the canvas is hidden — and the hero falls back to the page colour —
 *    until the context is restored
 */
export function HeroScene() {
  const ref = useRef<HTMLDivElement>(null);
  const glRef = useRef<WebGLRenderer | null>(null);
  const [inView, setInView] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 70,
    damping: 22,
  });

  // only render while the hero is on (or near) screen
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "200px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // some drivers lose the context without a reliable event order — re-check
  // whenever the hero scrolls back into view
  useEffect(() => {
    if (!inView) return;
    const gl = glRef.current;
    if (!gl) return;
    setContextLost(gl.getContext().isContextLost());
  }, [inView]);

  // Editorial minimal concept: the hero stays clean off-white with the portrait
  // as the sole focal point, so no 3D canvas is mounted (also lighter on GPU).
  void ref;
  void glRef;
  void inView;
  void contextLost;
  void smoothProgress;
  void CoreMesh;
  return null;

  return (
    <div
      ref={ref}
      className="pointer-events-none absolute inset-0 z-0 bg-background"
    >
      <Canvas
        frameloop={inView ? "always" : "never"}
        style={{
          opacity: contextLost ? 0 : 1,
          transition: "opacity .3s",
          // a lost WebGL context can clear the buffer to white on some drivers;
          // paint the canvas element itself dark so any transparent/blank frame
          // shows the page colour instead of the browser's white canvas
          backgroundColor: "hsl(var(--background))",
        }}
        camera={{ position: [0, 0, 6], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          glRef.current = gl;
          const canvas = gl.domElement;
          canvas.addEventListener("webglcontextlost", () => setContextLost(true));
          canvas.addEventListener("webglcontextrestored", () =>
            setContextLost(false)
          );
        }}
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[5, 5, 5]} intensity={0.8} color="#0E7C86" />
        <pointLight position={[-6, -4, -2]} intensity={0.6} color="#E9C446" />
        <CoreMesh progress={smoothProgress} />
      </Canvas>
    </div>
  );
}
