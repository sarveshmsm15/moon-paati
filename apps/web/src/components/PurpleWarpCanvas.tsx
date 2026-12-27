"use client";

import React, { useEffect, useRef } from "react";

interface PurpleWarpCanvasProps {
  className?: string;
  intensity?: number;
}

interface Streak {
  angle: number;
  dist: number;
  speed: number;
  len: number;
  width: number;
  color: string;
  alpha: number;
}

const STREAK_COLORS = [
  "#ffffff",
  "#f5d0fe",
  "#f0abfc",
  "#e879f9",
  "#d946ef",
  "#a855f7",
  "#8b5cf6",
  "#7c3aed",
  "#c084fc",
];

const BLUE_STREAK_COLORS = [
  "#e0f2fe",
  "#7dd3fc",
  "#38bdf8",
  "#60a5fa",
  "#3b82f6",
  "#818cf8",
  "#6366f1",
];

function createStreak(randomDist: boolean): Streak {
  const angle = Math.random() * Math.PI * 2;
  // Bias electric cyan/blue streaks toward the upper-right & right sector (like dxm.space)
  const deg = ((angle * 180) / Math.PI + 360) % 360;
  const inBlueZone = (deg >= 295 || deg <= 55) && Math.random() < 0.72;
  const palette = inBlueZone ? BLUE_STREAK_COLORS : STREAK_COLORS;
  return {
    angle,
    dist: randomDist ? 0.04 + Math.random() * 1.15 : 0.03 + Math.random() * 0.14,
    speed: 0.22 + Math.random() * 0.42,
    len: 0.12 + Math.random() * 0.34,
    width: 0.9 + Math.random() * 2.7,
    color: palette[Math.floor(Math.random() * palette.length)],
    alpha: 0.42 + Math.random() * 0.58,
  };
}

export function PurpleWarpCanvas({ className = "", intensity = 1 }: PurpleWarpCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let maxR = 0;
    let dpr = 1;

    const streakCount = 240;
    const streaks: Streak[] = Array.from({ length: streakCount }, () => createStreak(true));
    const sparks = Array.from({ length: 70 }, () => ({
      angle: Math.random() * Math.PI * 2,
      r: 0.06 + Math.random() * 0.85,
      size: 0.8 + Math.random() * 2.2,
      color: Math.random() < 0.35 ? "#7dd3fc" : Math.random() < 0.65 ? "#f5d0fe" : "#c084fc",
      speed: 0.03 + Math.random() * 0.06,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      maxR = Math.hypot(width * 0.58, height * 0.62);
    };

    resize();
    window.addEventListener("resize", resize);

    let last = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const cx = width * 0.5;
      const cy = height * 0.48;

      // Pure black canvas base
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, width, height);

      // Primary deep violet-purple radial nebula wash
      const purpleGrad = ctx.createRadialGradient(cx, cy, maxR * 0.02, cx, cy, maxR * 0.92);
      purpleGrad.addColorStop(0, `rgba(245, 208, 254, ${0.88 * intensity})`);
      purpleGrad.addColorStop(0.14, `rgba(192, 38, 211, ${0.72 * intensity})`);
      purpleGrad.addColorStop(0.32, `rgba(126, 34, 206, ${0.55 * intensity})`);
      purpleGrad.addColorStop(0.58, `rgba(76, 29, 149, ${0.32 * intensity})`);
      purpleGrad.addColorStop(0.84, `rgba(24, 9, 54, ${0.14 * intensity})`);
      purpleGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = purpleGrad;
      ctx.fillRect(0, 0, width, height);

      // Electric cyan-blue asymmetric flare (upper-right warp pocket like reference)
      const blueCx = width * 0.69;
      const blueCy = height * 0.36;
      const blueGrad = ctx.createRadialGradient(blueCx, blueCy, 0, blueCx, blueCy, maxR * 0.55);
      blueGrad.addColorStop(0, `rgba(56, 189, 248, ${0.55 * intensity})`);
      blueGrad.addColorStop(0.35, `rgba(59, 130, 246, ${0.35 * intensity})`);
      blueGrad.addColorStop(0.7, `rgba(79, 70, 229, ${0.12 * intensity})`);
      blueGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = blueGrad;
      ctx.fillRect(0, 0, width, height);

      // Hot magenta pocket (upper-left balance)
      const magCx = width * 0.31;
      const magCy = height * 0.34;
      const magGrad = ctx.createRadialGradient(magCx, magCy, 0, magCx, magCy, maxR * 0.48);
      magGrad.addColorStop(0, `rgba(232, 121, 249, ${0.42 * intensity})`);
      magGrad.addColorStop(0.45, `rgba(168, 85, 247, ${0.22 * intensity})`);
      magGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = magGrad;
      ctx.fillRect(0, 0, width, height);

      // Additive radial hyperspace speed streaks
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";

      for (let i = 0; i < streaks.length; i++) {
        const s = streaks[i];
        if (!prefersReduced) {
          s.dist += s.speed * (0.45 + s.dist * 1.45) * dt;
          if (s.dist > 1.28) {
            streaks[i] = createStreak(false);
          }
        }

        const r0 = s.dist * maxR;
        const r1 = (s.dist + s.len * (0.35 + s.dist * 0.85)) * maxR;
        const cos = Math.cos(s.angle);
        const sin = Math.sin(s.angle);
        const x0 = cx + cos * r0;
        const y0 = cy + sin * r0;
        const x1 = cx + cos * r1;
        const y1 = cy + sin * r1;

        const fadeIn = Math.min(1, s.dist / 0.14);
        const fadeOut = Math.max(0, 1 - Math.max(0, s.dist - 0.78) / 0.5);
        const a = s.alpha * fadeIn * fadeOut * intensity;
        if (a <= 0.02) continue;

        const lineGrad = ctx.createLinearGradient(x0, y0, x1, y1);
        lineGrad.addColorStop(0, "rgba(255,255,255,0)");
        lineGrad.addColorStop(0.65, s.color);
        lineGrad.addColorStop(1, "#ffffff");

        ctx.globalAlpha = Math.min(1, a);
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = s.width * (0.55 + s.dist * 0.75);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }

      // Subtle glowing dust sparks
      for (let i = 0; i < sparks.length; i++) {
        const p = sparks[i];
        if (!prefersReduced) {
          p.r += p.speed * dt;
          if (p.r > 0.98) p.r = 0.05;
        }
        const px = cx + Math.cos(p.angle) * p.r * maxR;
        const py = cy + Math.sin(p.angle) * p.r * maxR;
        ctx.globalAlpha = Math.min(1, (1 - p.r) * 0.85 * intensity);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Smooth fade back to #000000 along top corners & bottom edge
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      const topFade = ctx.createLinearGradient(0, 0, 0, height * 0.22);
      topFade.addColorStop(0, "rgba(0,0,0,0.72)");
      topFade.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = topFade;
      ctx.fillRect(0, 0, width, height * 0.22);

      const bottomFade = ctx.createLinearGradient(0, height * 0.68, 0, height);
      bottomFade.addColorStop(0, "rgba(0,0,0,0)");
      bottomFade.addColorStop(0.62, "rgba(0,0,0,0.72)");
      bottomFade.addColorStop(1, "rgba(0,0,0,1)");
      ctx.fillStyle = bottomFade;
      ctx.fillRect(0, height * 0.68, width, height * 0.32);

      if (!prefersReduced) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame(last);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none w-full h-full block ${className}`}
    />
  );
}
