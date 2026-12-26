"use client";

import React, { Suspense, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GlbModel } from "./GlbModel";

/**
 * Autonomous Flying Taxi Traffic (Sketchfab CC BY 4.0: Sky Cab by Helsingr)
 * + Elevated Glowing Lunar Metro Express Train (Sketchfab CC BY 4.0: AVEENG by dannzjs).
 * Pure ref-driven motion inside useFrame (zero React re-renders, zero extra pointLights).
 */
function CityTrafficAndMetro3DInner({ isCompact = false }: { isCompact?: boolean }) {
  const taxiRefs = useRef<Array<THREE.Group | null>>([]);
  const metroRef = useRef<THREE.Group>(null);
  const shuttleRef = useRef<THREE.Group>(null);

  const taxiCount = isCompact ? 3 : 6;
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
        7.95,
        Math.sin(a) * metroRadius
      );
      metroRef.current.rotation.y = -a;
    }

    if (shuttleRef.current) {
      const sa = -t * 0.08 + 1.2;
      shuttleRef.current.position.set(
        Math.cos(sa) * 195,
        46 + Math.sin(t * 0.6) * 3.5,
        Math.sin(sa) * 195
      );
      shuttleRef.current.rotation.y = -sa + Math.PI;
      shuttleRef.current.rotation.z = Math.sin(t * 0.5) * 0.08;
    }
  });

  return (
    <group>
      {/* Elevated Glowing Lunar Metro Rail Loop */}
      <mesh position={[0, 7.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[metroRadius, 0.36, 8, 96]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.55} />
      </mesh>

      {/* Live Animated Futuristic Metro Express Train (sf_metro_train.glb) */}
      <group ref={metroRef}>
        <Suspense fallback={null}>
          <GlbModel
            file="sf_metro_train.glb"
            scale={1.25}
            rotation={[0, Math.PI / 2, 0]}
            fallback={
              <mesh>
                <boxGeometry args={[2.2, 2.0, 11.2]} />
                <meshStandardMaterial color="#E2E8F0" metalness={0.65} roughness={0.28} />
              </mesh>
            }
          />
        </Suspense>
        {/* Subtle cyan maglev rail glow strip */}
        <mesh position={[0, -0.08, 0]}>
          <boxGeometry args={[1.4, 0.16, 12.8]} />
          <meshBasicMaterial color="#38BDF8" />
        </mesh>
      </group>

      {/* High-Altitude Patrolling Sci-Fi Space Shuttle (sf_space_shuttle.glb) */}
      <group ref={shuttleRef}>
        <Suspense fallback={null}>
          <GlbModel file="sf_space_shuttle.glb" scale={1.15} />
        </Suspense>
      </group>

      {/* Autonomous Flying Neon Taxis (sf_flying_taxi.glb) */}
      {taxiConfigs.map((cfg, i) => (
        <group
          key={i}
          ref={(el) => {
            taxiRefs.current[i] = el;
          }}
        >
          <Suspense fallback={null}>
            <GlbModel
              file="sf_flying_taxi.glb"
              scale={0.95}
              rotation={[0, Math.PI, 0]}
              fallback={
                <mesh>
                  <boxGeometry args={[2.2, 1.05, 4.2]} />
                  <meshStandardMaterial color="#1E293B" metalness={0.72} roughness={0.26} />
                </mesh>
              }
            />
          </Suspense>
          {/* Neon thruster underglow & roof beacon for skyline readability */}
          <mesh position={[0, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.9, 1.35, 16]} />
            <meshBasicMaterial color={cfg.accent} side={THREE.DoubleSide} transparent opacity={0.6} />
          </mesh>
          <mesh position={[0, 1.92, 0]}>
            <boxGeometry args={[0.9, 0.16, 0.4]} />
            <meshBasicMaterial color={cfg.accent} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export const CityTrafficAndMetro3D = React.memo(CityTrafficAndMetro3DInner);
