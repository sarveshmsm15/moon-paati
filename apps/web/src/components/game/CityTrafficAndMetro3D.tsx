"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Autonomous Flying Taxi Traffic + Elevated Glowing Lunar Metro Express Train.
 * Pure ref-driven motion inside useFrame (zero React re-renders, zero extra pointLights).
 */
function CityTrafficAndMetro3DInner({ isCompact = false }: { isCompact?: boolean }) {
  const taxiRefs = useRef<Array<THREE.Group | null>>([]);
  const metroRef = useRef<THREE.Group>(null);

  const taxiCount = isCompact ? 4 : 6;
  const taxiConfigs = useMemo(
    () =>
      Array.from({ length: taxiCount }, (_, i) => ({
        radius: 68 + i * 28,
        height: 15 + (i % 3) * 8.5,
        speed: (i % 2 === 0 ? 1 : -1) * (0.14 + (i % 3) * 0.04),
        phase: i * 1.15,
        accent: i % 3 === 0 ? "#FACC15" : i % 3 === 1 ? "#38BDF8" : "#E879F9",
      })),
    [taxiCount]
  );

  // Smooth circular elevated metro loop linking Settlement <-> outer city avenues
  const metroRadius = 112;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    taxiRefs.current.forEach((g, i) => {
      if (!g) return;
      const cfg = taxiConfigs[i];
      if (!cfg) return;
      const ang = t * cfg.speed + cfg.phase;
      g.position.set(
        Math.cos(ang) * cfg.radius,
        cfg.height + Math.sin(t * 1.8 + i) * 1.1,
        Math.sin(ang) * cfg.radius
      );
      g.rotation.y = cfg.speed > 0 ? -ang : -ang + Math.PI;
    });

    if (metroRef.current) {
      const a = t * 0.16;
      metroRef.current.position.set(
        Math.cos(a) * metroRadius,
        8.2,
        Math.sin(a) * metroRadius
      );
      metroRef.current.rotation.y = -a;
    }
  });

  return (
    <group>
      {/* Elevated Glowing Lunar Metro Rail Loop */}
      <mesh position={[0, 7.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[metroRadius, 0.36, 8, 96]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.55} />
      </mesh>

      {/* Live Animated 3-Car Hovering Metro Express Train */}
      <group ref={metroRef}>
        {[-5.2, 0, 5.2].map((oz, idx) => (
          <group key={idx} position={[0, 0, oz]}>
            <mesh>
              <boxGeometry args={[2.6, 2.0, 4.6]} />
              <meshStandardMaterial color="#E2E8F0" metalness={0.65} roughness={0.28} />
            </mesh>
            <mesh position={[0, 0.25, 0]}>
              <boxGeometry args={[2.66, 0.6, 3.8]} />
              <meshBasicMaterial color="#38BDF8" />
            </mesh>
          </group>
        ))}
      </group>

      {/* Autonomous Flying Neon Taxis */}
      {taxiConfigs.map((cfg, i) => (
        <group
          key={i}
          ref={(el) => {
            taxiRefs.current[i] = el;
          }}
        >
          <mesh>
            <boxGeometry args={[2.2, 1.05, 4.2]} />
            <meshStandardMaterial color="#1E293B" metalness={0.72} roughness={0.26} />
          </mesh>
          <mesh position={[0, 0.62, -0.2]}>
            <boxGeometry args={[1.65, 0.55, 2.2]} />
            <meshBasicMaterial color={cfg.accent} />
          </mesh>
          <mesh position={[0, -0.45, -2.0]}>
            <boxGeometry args={[1.4, 0.28, 0.5]} />
            <meshBasicMaterial color="#22D3EE" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export const CityTrafficAndMetro3D = React.memo(CityTrafficAndMetro3DInner);
