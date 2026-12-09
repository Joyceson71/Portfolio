"use client";

import { useEffect, useRef } from "react";
import { useCursor } from "./CursorProvider";
import { useStore } from "@/lib/store";

// ── Particle trail following the cursor ───────────────────────
// Canvas2D approach: ~30 particles that lerp toward the cursor
// and fade out. On click, they scatter radially.
// Web filament connector lines between nearby particles.

interface Particle {
  x: number;
  y: number;
  life: number;   // 0–1
  vx: number;
  vy: number;
  size: number;
  color: string;
}

const MAX_PARTICLES = 36;

export function ParticleTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null!);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number>(0);
  const { x, y, isClicking, velocity } = useCursor();
  const mouseRef = useRef({ x: 0, y: 0, clicking: false, velocity: 0 });
  const skin = useStore((s) => s.skin);

  // Cached theme colors to avoid layout thrashing via per-frame getComputedStyle
  const colorsRef = useRef({ primary: "#CC0000", accent: "#0047FF" });

  useEffect(() => {
    mouseRef.current = { x, y, clicking: isClicking, velocity };
  }, [x, y, isClicking, velocity]);

  // Update cached colors whenever skin changes or on mount
  useEffect(() => {
    const updateColors = () => {
      const styles = getComputedStyle(document.documentElement);
      const primary = styles.getPropertyValue("--skin-primary").trim() || "#CC0000";
      const accent  = styles.getPropertyValue("--skin-accent").trim() || "#0047FF";
      colorsRef.current = { primary, accent };
    };
    updateColors();
    const timer = setTimeout(updateColors, 100);
    return () => clearTimeout(timer);
  }, [skin]);

  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(pointer: coarse)").matches
    ) {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Scatter on click with dual-tone energy sparks
    const onDown = (e: MouseEvent) => {
      const { primary, accent } = colorsRef.current;
      for (let i = 0; i < 16; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.5 + Math.random() * 5;
        const sparkColor = Math.random() > 0.4 ? primary : accent;
        particlesRef.current.push({
          x: e.clientX,
          y: e.clientY,
          life: 1,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2 + Math.random() * 3.5,
          color: sparkColor,
        });
      }
    };
    window.addEventListener("mousedown", onDown);

    let spawnTimer = 0;

    function loop(ts: number) {
      if (document.hidden) {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const { x: mx, y: my } = mouseRef.current;
      const { primary, accent } = colorsRef.current;

      // Spawn a trail particle every ~26ms
      if (ts - spawnTimer > 26) {
        spawnTimer = ts;
        if (particlesRef.current.length < MAX_PARTICLES) {
          const sparkColor = Math.random() > 0.25 ? primary : accent;
          particlesRef.current.push({
            x: mx + (Math.random() - 0.5) * 6,
            y: my + (Math.random() - 0.5) * 6,
            life: 1,
            vx: (Math.random() - 0.5) * 0.6,
            vy: (Math.random() - 0.5) * 0.6,
            size: 1.5 + Math.random() * 2.2,
            color: sparkColor,
          });
        }
      }

      // High-speed whip trail: spawn extra nanite node when moving quickly
      if (mouseRef.current.velocity > 12 && Math.random() > 0.4) {
        if (particlesRef.current.length < MAX_PARTICLES + 8) {
          particlesRef.current.push({
            x: mx + (Math.random() - 0.5) * 4,
            y: my + (Math.random() - 0.5) * 4,
            life: 0.85,
            vx: (Math.random() - 0.5) * 0.8,
            vy: (Math.random() - 0.5) * 0.8,
            size: 1.2 + Math.random() * 1.8,
            color: accent,
          });
        }
      }

      // Continuous bio-sparks while clicking / dragging
      if (mouseRef.current.clicking && Math.random() > 0.45) {
        if (particlesRef.current.length < MAX_PARTICLES + 10) {
          particlesRef.current.push({
            x: mx + (Math.random() - 0.5) * 8,
            y: my + (Math.random() - 0.5) * 8,
            life: 0.9,
            vx: (Math.random() - 0.5) * 1.8,
            vy: (Math.random() - 0.5) * 1.8,
            size: 1.8 + Math.random() * 2.2,
            color: Math.random() > 0.4 ? primary : accent,
          });
        }
      }

      // Update & draw
      particlesRef.current = particlesRef.current.filter((p) => p.life > 0.01);
      const particles = particlesRef.current;

      // Web filaments: draw interconnecting threads between close trail nodes
      // Cap scan to first 20 to keep the inner loop O(1) worst-case per frame
      const filamentCount = Math.min(particles.length, 20);
      for (let i = 0; i < filamentCount; i++) {
        for (let j = i + 1; j < filamentCount; j++) {
          const p1 = particles[i];
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 2500) { // ~50px
            const dist = Math.sqrt(distSq);
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = p1.color;
            ctx.lineWidth = 0.8;
            ctx.globalAlpha = (1 - dist / 50) * Math.min(p1.life, p2.life) * 0.4;
            ctx.stroke();
          }
        }
      }

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.life -= 0.035;

        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0, p.size * p.life), 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life * 0.75;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      rafRef.current = requestAnimationFrame(loop);
    }

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousedown", onDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[9994] pointer-events-none"
      aria-hidden="true"
    />
  );
}
