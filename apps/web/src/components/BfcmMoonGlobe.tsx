"use client";

import React, { useEffect, useRef } from "react";

interface BfcmMoonGlobeProps {
  theme: "light" | "dark";
}

interface GlobeHotspot {
  lat: number;
  lon: number;
  color: string;
  label: string;
}

const CITY_HOTSPOTS: GlobeHotspot[] = [
  { lat: 0.05, lon: 0.0, color: "#FFE71C", label: "Paati's Kitchen" },
  { lat: -0.42, lon: -0.58, color: "#4F6BE0", label: "O2 Mega City" },
  { lat: -0.48, lon: 0.52, color: "#FB6B58", label: "VIP Moon City" },
  { lat: -0.82, lon: 0.02, color: "#C288F7", label: "Neo Metropolis" },
  { lat: 0.72, lon: 0.04, color: "#F55706", label: "Citadel Ruins" },
  { lat: -0.78, lon: -0.46, color: "#CAE5D7", label: "Lunar Spaceport" },
  { lat: -0.76, lon: 0.48, color: "#C288F7", label: "Skyhold Castle" },
  { lat: 0.25, lon: 1.12, color: "#4F6BE0", label: "Persian Oasis" },
  { lat: -0.22, lon: -1.16, color: "#FB6B58", label: "Dockside Harbor" },
  { lat: 0.56, lon: -0.96, color: "#C288F7", label: "Cyber City 2099" },
  { lat: -0.54, lon: 1.05, color: "#FFE71C", label: "Japanese Temple" },
  { lat: -0.18, lon: 1.56, color: "#F55706", label: "Star Dome" },
  { lat: 0.16, lon: -1.58, color: "#F4E9C2", label: "Mining Outpost" },
  { lat: 0.65, lon: 0.92, color: "#CAE5D7", label: "Lighthouse" },
  { lat: 0.78, lon: -0.56, color: "#4F6BE0", label: "Arctic Base" },
  { lat: -0.62, lon: -1.62, color: "#FFE71C", label: "Acropolis" },
  { lat: -0.42, lon: 2.08, color: "#F55706", label: "Steampunk" },
  { lat: 0.08, lon: 2.45, color: "#4F6BE0", label: "Cloud Station" },
  { lat: 0.52, lon: 2.15, color: "#F4E9C2", label: "Mayan Pyramid" },
  { lat: -0.05, lon: -2.42, color: "#FB6B58", label: "Cargo Port" },
];

const ARC_PAIRS: Array<[number, number, string]> = [
  [0, 1, "#4F6BE0"],
  [0, 2, "#C288F7"],
  [1, 3, "#FB6B58"],
  [2, 6, "#F55706"],
  [0, 7, "#00DDB9"],
  [1, 8, "#C288F7"],
  [3, 15, "#F55706"],
  [4, 13, "#4F6BE0"],
  [7, 17, "#FB6B58"],
  [8, 19, "#4F6BE0"],
];

function project(lat: number, lon: number, rotY: number, rotX: number, radius: number) {
  const cosLat = Math.cos(lat);
  const x0 = cosLat * Math.sin(lon + rotY);
  const y0 = Math.sin(lat);
  const z0 = cosLat * Math.cos(lon + rotY);

  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const y = y0 * cosX - z0 * sinX;
  const z = y0 * sinX + z0 * cosX;

  return { x: x0 * radius, y: y * radius, z };
}

/**
 * Pure Client-Side Interactive JavaScript HTML5 Canvas Globe
 * Inspired by bfcm.shopify.com: rotating cobalt wireframe moon, glowing hotspots,
 * animated parabolic delivery arcs, drag-to-spin physics & typographic equator band.
 */
export function BfcmMoonGlobe({ theme }: BfcmMoonGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rotRef = useRef({ y: 0.4, x: 0.22, vy: 0.16 });
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(10, Math.floor(rect.width * dpr));
      canvas.height = Math.max(10, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now * 0.001;

      if (!dragRef.current.active) {
        rotRef.current.y += rotRef.current.vy * dt;
      }

      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.min(w, h) * 0.41;

      ctx.clearRect(0, 0, w, h);

      const isLight = theme === "light";

      // Soft ambient sphere fill matching BFCM editorial globe
      const grad = ctx.createRadialGradient(
        cx - radius * 0.28,
        cy - radius * 0.3,
        radius * 0.08,
        cx,
        cy,
        radius
      );
      if (isLight) {
        grad.addColorStop(0, "#FFFFFF");
        grad.addColorStop(0.62, "#E8ECFF");
        grad.addColorStop(1, "#C9D4F8");
      } else {
        grad.addColorStop(0, "#232A4A");
        grad.addColorStop(0.6, "#12172A");
        grad.addColorStop(1, "#090B14");
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = isLight ? "rgba(79,107,224,0.45)" : "rgba(194,136,247,0.38)";
      ctx.stroke();

      // Subtle latitude / longitude wireframe meridians
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = isLight ? "rgba(79,107,224,0.18)" : "rgba(247,247,245,0.10)";
      for (let latDeg = -60; latDeg <= 60; latDeg += 30) {
        const lat = (latDeg * Math.PI) / 180;
        ctx.beginPath();
        let started = false;
        for (let lonDeg = -180; lonDeg <= 180; lonDeg += 8) {
          const p = project(lat, (lonDeg * Math.PI) / 180, rotRef.current.y, rotRef.current.x, radius);
          if (p.z > -0.05) {
            if (!started) {
              ctx.moveTo(cx + p.x, cy + p.y);
              started = true;
            } else {
              ctx.lineTo(cx + p.x, cy + p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }
      for (let lonDeg = 0; lonDeg < 180; lonDeg += 30) {
        const lon = (lonDeg * Math.PI) / 180;
        ctx.beginPath();
        let started = false;
        for (let latDeg = -90; latDeg <= 90; latDeg += 6) {
          const p = project((latDeg * Math.PI) / 180, lon, rotRef.current.y, rotRef.current.x, radius);
          if (p.z > -0.05) {
            if (!started) {
              ctx.moveTo(cx + p.x, cy + p.y);
              started = true;
            } else {
              ctx.lineTo(cx + p.x, cy + p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      // Stylized cobalt crater clusters (reminiscent of BFCM halftone continents)
      for (let i = 0; i < CITY_HOTSPOTS.length; i++) {
        const spot = CITY_HOTSPOTS[i];
        const p = project(spot.lat, spot.lon, rotRef.current.y, rotRef.current.x, radius);
        if (p.z <= 0) continue;

        // Soft regional dot cluster
        const clusterAlpha = Math.min(0.85, p.z * 0.9);
        ctx.fillStyle = isLight
          ? `rgba(79, 107, 224, ${clusterAlpha * 0.34})`
          : `rgba(194, 136, 247, ${clusterAlpha * 0.28})`;
        for (let k = 0; k < 4; k++) {
          const ox = Math.cos(i * 2.1 + k * 1.6) * (9 + k * 3);
          const oy = Math.sin(i * 1.9 + k * 1.4) * (6 + k * 2);
          ctx.beginPath();
          ctx.arc(cx + p.x + ox, cy + p.y + oy, 2.2 + (k % 2), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();

      // Animated parabolic mission arcs flying between cities!
      for (let i = 0; i < ARC_PAIRS.length; i++) {
        const [ia, ib, color] = ARC_PAIRS[i];
        const a = CITY_HOTSPOTS[ia];
        const b = CITY_HOTSPOTS[ib];
        const pa = project(a.lat, a.lon, rotRef.current.y, rotRef.current.x, radius);
        const pb = project(b.lat, b.lon, rotRef.current.y, rotRef.current.x, radius);
        if (pa.z < -0.15 && pb.z < -0.15) continue;

        const mx = (pa.x + pb.x) / 2;
        const my = (pa.y + pb.y) / 2 - radius * (0.28 + (i % 3) * 0.11);

        ctx.beginPath();
        ctx.moveTo(cx + pa.x, cy + pa.y);
        ctx.quadraticCurveTo(cx + mx, cy + my, cx + pb.x, cy + pb.y);
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.52;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Flying pulse packet traveling along the arc
        const u = (t * (0.34 + (i % 4) * 0.08) + i * 0.19) % 1;
        const inv = 1 - u;
        const px = inv * inv * pa.x + 2 * inv * u * mx + u * u * pb.x;
        const py = inv * inv * pa.y + 2 * inv * u * my + u * u * pb.y;

        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(cx + px, cy + py, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Glowing city hotspot dots on front hemisphere
      for (let i = 0; i < CITY_HOTSPOTS.length; i++) {
        const spot = CITY_HOTSPOTS[i];
        const p = project(spot.lat, spot.lon, rotRef.current.y, rotRef.current.x, radius);
        if (p.z <= 0.02) continue;

        const pulse = 1 + Math.sin(t * 3.1 + i * 1.1) * 0.35;
        ctx.beginPath();
        ctx.arc(cx + p.x, cy + p.y, 4.5 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = spot.color;
        ctx.globalAlpha = 0.25;
        ctx.fill();

        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(cx + p.x, cy + p.y, 3.1, 0, Math.PI * 2);
        ctx.fillStyle = spot.color;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = isLight ? "#161616" : "#0A0A0A";
        ctx.stroke();
      }

      // Signature bold tilted typographic orbital band
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.18);
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.14, radius * 0.25, 0, 0, Math.PI * 2);
      ctx.lineWidth = 24;
      ctx.strokeStyle = isLight ? "rgba(22,22,22,0.92)" : "rgba(247,247,245,0.92)";
      ctx.stroke();

      ctx.font = '800 10px "IBM Plex Mono", ui-monospace, monospace';
      ctx.fillStyle = isLight ? "#F7F7F5" : "#0A0A0A";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const bandText = "MOON PAATI • 2400M UNIVERSE • 197 3D MODELS • 26+ CITIES • LIVE";
      for (let i = 0; i < 6; i++) {
        const ang = t * 0.26 + (i / 6) * Math.PI * 2;
        if (Math.sin(ang) < 0.05) continue;
        const bx = Math.cos(ang) * radius * 1.14;
        const by = Math.sin(ang) * radius * 0.25;
        ctx.fillText(bandText.split(" • ")[i % 5], bx, by);
      }
      ctx.restore();

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Interactive 3D-projected Moon Globe with live city arcs — drag to spin"
      className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
      onPointerDown={(e) => {
        dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
        e.currentTarget.setPointerCapture?.(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.lastX;
        const dy = e.clientY - dragRef.current.lastY;
        dragRef.current.lastX = e.clientX;
        dragRef.current.lastY = e.clientY;
        rotRef.current.y += dx * 0.008;
        rotRef.current.x = Math.max(-0.85, Math.min(0.85, rotRef.current.x + dy * 0.005));
      }}
      onPointerUp={() => {
        dragRef.current.active = false;
      }}
      onPointerCancel={() => {
        dragRef.current.active = false;
      }}
    />
  );
}
