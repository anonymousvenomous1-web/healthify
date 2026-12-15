"use client";

import React, { useEffect, useRef } from "react";

interface MistParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  homeX: number;
  homeY: number;
  radius: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  isCoreGrain: boolean;
}

export function AtomicGrainMist() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = {
      x: width * 0.5,
      y: height * 0.5,
      targetX: width * 0.5,
      targetY: height * 0.5,
      active: false,
      lastMoveTime: 0,
    };

    let particles: MistParticle[] = [];
    let rafId = 0;
    let time = 0;

    function createParticles() {
      const area = width * height;
      // Adaptive particle count for crisp atomic grain without hurting frame rate
      const count = Math.min(340, Math.max(140, Math.floor(area / 6200)));
      particles = Array.from({ length: count }, (_, i) => {
        const homeX = Math.random() * width;
        const homeY = Math.random() * height;
        const isCoreGrain = i % 3 !== 0;
        return {
          x: homeX,
          y: homeY,
          vx: 0,
          vy: 0,
          homeX,
          homeY,
          radius: isCoreGrain
            ? 0.75 + Math.random() * 1.15
            : 1.8 + Math.random() * 2.4,
          baseAlpha: isCoreGrain
            ? 0.22 + Math.random() * 0.3
            : 0.08 + Math.random() * 0.14,
          phase: Math.random() * Math.PI * 2,
          speed: 0.35 + Math.random() * 0.65,
          isCoreGrain,
        };
      });
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (!canvas) return;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    }

    resize();

    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
      pointer.lastMoveTime = performance.now();
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    function renderFrame() {
      if (!ctx) return;
      time += 0.012;

      const now = performance.now();
      const timeSinceMove = now - pointer.lastMoveTime;
      // Gradually relax gathering if pointer hasn't moved recently or left viewport
      const gatherStrength =
        pointer.active && !reducedMotion
          ? Math.max(0.28, 1 - Math.max(0, timeSinceMove - 1400) / 2600)
          : 0;

      // Smoothly follow the pointer
      pointer.x += (pointer.targetX - pointer.x) * 0.14;
      pointer.y += (pointer.targetY - pointer.y) * 0.14;

      ctx.clearRect(0, 0, width, height);

      const isDark = darkQuery.matches;
      const attractionRadius = Math.min(360, Math.max(220, width * 0.24));

      // Subtle soft mist halo around pointer when actively gathering
      if (gatherStrength > 0.05) {
        const halo = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          attractionRadius * 0.85
        );
        if (isDark) {
          halo.addColorStop(0, `rgba(161, 161, 170, ${0.09 * gatherStrength})`);
          halo.addColorStop(0.5, `rgba(113, 113, 122, ${0.04 * gatherStrength})`);
          halo.addColorStop(1, "rgba(113, 113, 122, 0)");
        } else {
          halo.addColorStop(0, `rgba(100, 116, 139, ${0.08 * gatherStrength})`);
          halo.addColorStop(0.5, `rgba(148, 163, 184, ${0.04 * gatherStrength})`);
          halo.addColorStop(1, "rgba(148, 163, 184, 0)");
        }
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, attractionRadius * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Organic ambient drift around spread-out home position
        const driftX = Math.sin(time * p.speed + p.phase) * 22;
        const driftY = Math.cos(time * p.speed * 0.85 + p.phase * 1.3) * 22;
        const spreadX = p.homeX + driftX;
        const spreadY = p.homeY + driftY;

        // Distance from pointer
        const dx = pointer.x - p.x;
        const dy = pointer.y - p.y;
        const dist = Math.hypot(dx, dy);

        if (gatherStrength > 0 && dist < attractionRadius) {
          // Near pointer: gather and swirl gently around/toward pointer
          const proximity = 1 - dist / attractionRadius;
          const ease = proximity * proximity * gatherStrength;

          // Keep a soft orbital pocket (18-55px) so mist forms an organic cloud rather than collapsing to 1px
          const orbitAngle = p.phase + time * 1.4;
          const orbitRadius = 18 + (i % 7) * 8;
          const targetGatherX = pointer.x + Math.cos(orbitAngle) * orbitRadius;
          const targetGatherY = pointer.y + Math.sin(orbitAngle) * orbitRadius;

          p.vx += (targetGatherX - p.x) * (0.018 + ease * 0.042);
          p.vy += (targetGatherY - p.y) * (0.018 + ease * 0.042);
        } else {
          // Far from pointer (or pointer idle/away): spread back to ambient equilibrium
          p.vx += (spreadX - p.x) * 0.018;
          p.vy += (spreadY - p.y) * 0.018;
        }

        // Fluid mist damping
        p.vx *= 0.86;
        p.vy *= 0.86;

        if (!reducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
        }

        // Slightly boost mist density/opacity when gathered near pointer
        const nearBoost =
          gatherStrength > 0 && dist < attractionRadius
            ? (1 - dist / attractionRadius) * 0.28 * gatherStrength
            : 0;
        const alpha = Math.min(0.75, p.baseAlpha + nearBoost);

        if (p.isCoreGrain) {
          // Crisp atomic grain speck
          ctx.fillStyle = isDark
            ? `rgba(212, 212, 216, ${alpha})`
            : `rgba(82, 82, 91, ${alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Soft diffused mist puff
          const mistGrad = ctx.createRadialGradient(
            p.x,
            p.y,
            0,
            p.x,
            p.y,
            p.radius * 4.5
          );
          const rgb = isDark ? "161, 161, 170" : "113, 113, 122";
          mistGrad.addColorStop(0, `rgba(${rgb}, ${alpha * 0.85})`);
          mistGrad.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = mistGrad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    }

    renderFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
