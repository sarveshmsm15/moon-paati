"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DistanceCull } from "./DistanceCull";
import { GlbModel } from "./GlbModel";

interface ArenaPillarSet {
  id: string;
  center: [number, number, number];
  radius: number;
  color: string;
  emissive: string;
  bossGlb: string;
  bossScale: number;
  telegraphColor: string;
}

/**
 * Milestones 5 & 6: Live 3D Alien Ecosystem Creatures & Multi-Phase Boss Arenas.
 * - Uses pure ref-based `useFrame` animation (zero React state updates per frame).
 * - Every creature group & arena is wrapped in <DistanceCull> for zero idle draw calls.
 * - Reuses verified CC0 / CC BY 3.0 local GLBs (`pp_*`, `ks_*`, `km_*`).
 */
function EcosystemAndBossArenas3DInner() {
  const spiderRef = useRef<THREE.Group | null>(null);
  const flyerRef = useRef<THREE.Group | null>(null);
  const wildlifeRef = useRef<THREE.Group | null>(null);
  const arenaRingRefs = useRef<(THREE.Group | null)[]>([]);
  const elapsedRef = useRef(0);

  const arenas = useMemo<ArenaPillarSet[]>(
    () => [
      {
        id: "arena_crystal_guardian",
        center: [-140, 0, -90],
        radius: 13,
        color: "#22d3ee",
        emissive: "#0891b2",
        bossGlb: "pp_rock_titan.glb",
        bossScale: 1.9,
        telegraphColor: "#f97316",
      },
      {
        id: "arena_alien_queen",
        center: [145, 0, 92],
        radius: 15,
        color: "#d946ef",
        emissive: "#9333ea",
        bossGlb: "pp_alien_worm.glb",
        bossScale: 2.1,
        telegraphColor: "#ec4899",
      },
      {
        id: "arena_lost_machine",
        center: [-68, 0, -158],
        radius: 14,
        color: "#fb923c",
        emissive: "#ea580c",
        bossGlb: "ks2_rocket_basea.glb",
        bossScale: 4.5,
        telegraphColor: "#ef4444",
      },
    ],
    []
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;

    if (spiderRef.current) {
      spiderRef.current.position.x = -56 + Math.cos(t * 0.45) * 9;
      spiderRef.current.position.z = -36 + Math.sin(t * 0.45) * 9;
      spiderRef.current.rotation.y = -t * 0.45;
    }

    if (flyerRef.current) {
      flyerRef.current.position.x = 68 + Math.cos(t * 0.65) * 18;
      flyerRef.current.position.z = -46 + Math.sin(t * 1.3) * 10;
      flyerRef.current.position.y = 8.5 + Math.sin(t * 1.8) * 1.6;
      flyerRef.current.rotation.y = -t * 0.65 + Math.PI / 2;
    }

    if (wildlifeRef.current) {
      wildlifeRef.current.position.x = 46 + Math.sin(t * 0.25) * 6;
      wildlifeRef.current.position.z = 16 + Math.cos(t * 0.25) * 5;
      wildlifeRef.current.rotation.y = Math.cos(t * 0.25) * 0.8;
    }

    for (let i = 0; i < arenaRingRefs.current.length; i++) {
      const grp = arenaRingRefs.current[i];
      if (grp) {
        grp.rotation.y += dt * (i === 1 ? -0.35 : 0.28);
      }
    }
  });

  return (
    <group>
      {/* Live Ecosystem Patrol: Crystal Spider */}
      <DistanceCull center={[-56, 0, -36]} maxDist={220}>
        <group ref={spiderRef} position={[-56, 0, -36]}>
          <GlbModel file="pp_spider.glb" scale={1.3} />
        </group>
      </DistanceCull>

      {/* Live Ecosystem Patrol: Aerial Plasma Flyer */}
      <DistanceCull center={[68, 8, -46]} maxDist={240}>
        <group ref={flyerRef} position={[68, 8.5, -46]}>
          <GlbModel file="pp_sky_stalker.glb" scale={1.55} />
        </group>
      </DistanceCull>

      {/* Peaceful Lunar Wildlife Sanctuary */}
      <DistanceCull center={[46, 0, 16]} maxDist={200}>
        <group ref={wildlifeRef} position={[46, 0, 16]}>
          <GlbModel file="ks_alien.glb" scale={1.8} />
          <group position={[3.2, 0, -2]}>
            <GlbModel file="pp_flowers.glb" scale={1.3} />
          </group>
        </group>
      </DistanceCull>

      {/* 3 Multi-Phase Boss Arenas with Rotating Phase Pillars & Telegraph Rings */}
      {arenas.map((arena, idx) => (
        <DistanceCull key={arena.id} center={arena.center} maxDist={280}>
          <group position={arena.center}>
            {/* Boss Centerpiece */}
            <GlbModel file={arena.bossGlb} scale={arena.bossScale} />

            {/* Outer Telegraph Floor Ring */}
            <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[arena.radius - 0.8, arena.radius, 36]} />
              <meshBasicMaterial
                color={arena.telegraphColor}
                transparent
                opacity={0.72}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Inner Vulnerability Window Ring */}
            <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[arena.radius * 0.42, arena.radius * 0.47, 28]} />
              <meshBasicMaterial
                color={arena.color}
                transparent
                opacity={0.62}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Rotating Phase-2 Barrier Pillars */}
            <group
              ref={(el) => {
                arenaRingRefs.current[idx] = el;
              }}
            >
              {[0, 1, 2, 3].map((p) => {
                const a = (p / 4) * Math.PI * 2;
                return (
                  <mesh
                    key={p}
                    position={[Math.cos(a) * arena.radius, 3.2, Math.sin(a) * arena.radius]}
                  >
                    <octahedronGeometry args={[1.4, 0]} />
                    <meshStandardMaterial
                      color={arena.color}
                      emissive={arena.emissive}
                      emissiveIntensity={1.25}
                      roughness={0.18}
                      metalness={0.5}
                    />
                  </mesh>
                );
              })}
            </group>
          </group>
        </DistanceCull>
      ))}
    </group>
  );
}

export const EcosystemAndBossArenas3D = React.memo(EcosystemAndBossArenas3DInner);
