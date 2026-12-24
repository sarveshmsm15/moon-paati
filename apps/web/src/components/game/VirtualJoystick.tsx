"use client";

import React, { useCallback, useRef, useState } from "react";

interface VirtualJoystickProps {
  onMove: (vec: { x: number; z: number }) => void;
  size?: number;
}

export function VirtualJoystick({ onMove, size = 118 }: VirtualJoystickProps) {
  const padRef = useRef<HTMLDivElement>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const maxRadius = size * 0.34;

  const updateFromClient = useCallback(
    (clientX: number, clientY: number) => {
      const el = padRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }
      setKnob({ x: dx, y: dy });
      const nx = Math.abs(dx / maxRadius) > 0.08 ? dx / maxRadius : 0;
      const nz = Math.abs(dy / maxRadius) > 0.08 ? dy / maxRadius : 0;
      onMove({ x: nx, z: nz });
    },
    [maxRadius, onMove],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    pointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setActive(true);
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    updateFromClient(e.clientX, e.clientY);
  };

  const resetStick = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== null && pointerIdRef.current !== e.pointerId) return;
    pointerIdRef.current = null;
    setActive(false);
    setKnob({ x: 0, y: 0 });
    onMove({ x: 0, z: 0 });
  };

  return (
    <div
      ref={padRef}
      data-testid="mobile-joystick"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={resetStick}
      onPointerCancel={resetStick}
      style={{ width: size, height: size, touchAction: "none" }}
      className={`relative rounded-full select-none backdrop-blur-md transition-colors flex items-center justify-center ${
        active
          ? "bg-[#0B1221]/85 border-2 border-[#38BDF8] shadow-[0_0_24px_rgba(56,189,248,0.45)]"
          : "bg-[#0B1221]/65 border-2 border-[#BDD6E6]/35 shadow-xl"
      }`}
    >
      {/* Subtle directional ring ticks */}
      <div className="absolute inset-2 rounded-full border border-white/10 pointer-events-none" />
      <span className="absolute top-1.5 text-[8px] font-bold text-[#38BDF8]/70 pointer-events-none">▲</span>
      <span className="absolute bottom-1.5 text-[8px] font-bold text-[#38BDF8]/70 pointer-events-none">▼</span>
      <span className="absolute left-2 text-[8px] font-bold text-[#38BDF8]/70 pointer-events-none">◀</span>
      <span className="absolute right-2 text-[8px] font-bold text-[#38BDF8]/70 pointer-events-none">▶</span>

      {/* Floating thumb knob */}
      <div
        style={{
          transform: `translate3d(${knob.x}px, ${knob.y}px, 0)`,
          transition: active ? "none" : "transform 140ms ease-out",
        }}
        className={`w-12 h-12 rounded-full flex items-center justify-center pointer-events-none ${
          active
            ? "bg-gradient-to-br from-[#38BDF8] to-[#0284C7] border-2 border-white shadow-[0_0_16px_rgba(56,189,248,0.8)]"
            : "bg-gradient-to-br from-[#1E293B] to-[#0F172A] border-2 border-[#38BDF8]/70 shadow-lg"
        }`}
      >
        <div className="w-4 h-4 rounded-full bg-white/80" />
      </div>
    </div>
  );
}
