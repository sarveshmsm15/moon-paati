"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  ALIEN_CITY_DISTRICTS,
  GRAVITY_CHAMBERS,
  LUNAR_ECOSYSTEM_ORGANISMS,
} from "@moon-paati/game-core";

interface MoonExpansionBatch10Props {
  facilityLevels?: Record<string, number>;
  solvedChamberIds?: string[];
}

/**
 * Phases 046–050 3D Lunar Systems:
 * - Phase 046: Bioluminescent Fictional Lunar Ecosystems
 * - Phase 047: Experimental Gravity Chambers with Levitating Cores
 * - Phase 048: Underground Alien City Entrance Spires
 * - Phase 049–050: Lunar Polar Research Base & Hydroponic Bio-Dome
 */
export function MoonExpansionBatch10_3D({
  facilityLevels = { fac_atrium: 1, fac_biodome: 1, fac_fusion: 1 },
  solvedChamberIds = [],
}: MoonExpansionBatch10Props) {
  const gravCoreRefs = useRef<Array<THREE.Mesh | null>>([]);
  const sporeRefs = useRef<Array<THREE.Group | null>>([]);
  const fusionRingRef = useRef<THREE.Mesh | null>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    gravCoreRefs.current.forEach((core, idx) => {
      if (core) {
        core.position.y = 2.6 + Math.sin(t * 2.1 + idx * 1.4) * 0.55;
        core.rotation.y += delta * 1.5;
        core.rotation.x += delta * 0.7;
      }
    });
    sporeRefs.current.forEach((grp, idx) => {
      if (grp) {
        grp.rotation.z = Math.sin(t * 1.1 + idx) * 0.08;
      }
    });
    if (fusionRingRef.current) {
      fusionRingRef.current.rotation.z += delta * 1.2;
    }
  });

  const biodomeScale = 1 + ((facilityLevels.fac_biodome ?? 1) - 1) * 0.14;

  return (
    <group name="moon-expansion-batch10">
      {/* Phase 046: Fictional Lunar Ecosystems */}
      {LUNAR_ECOSYSTEM_ORGANISMS.map((org, idx) => (
        <group
          key={org.id}
          position={org.pos}
          ref={(el) => {
            sporeRefs.current[idx] = el;
          }}
          name={`lunar-organism-${org.id}`}
        >
          <pointLight position={[0, 2.0, 0]} color={org.colorHex} intensity={2.5} distance={12} />
          {[
            [0, 1.1, 0, 0.45, 2.1],
            [0.85, 0.75, 0.4, 0.3, 1.4],
            [-0.75, 0.85, -0.35, 0.32, 1.5],
          ].map(([sx, sy, sz, capR, h], sIdx) => (
            <group key={sIdx} position={[sx, 0, sz]}>
              <mesh position={[0, h * 0.5, 0]} castShadow>
                <cylinderGeometry args={[0.08, 0.16, h, 8]} />
                <meshStandardMaterial color="#1E293B" roughness={0.65} />
              </mesh>
              <mesh position={[0, h, 0]} castShadow>
                <sphereGeometry args={[capR, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
                <meshPhysicalMaterial
                  color={org.colorHex}
                  emissive={org.colorHex}
                  emissiveIntensity={0.65}
                  roughness={0.18}
                  clearcoat={0.9}
                  clearcoatRoughness={0.1}
                />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Phase 047: Experimental Gravity Chambers */}
      {GRAVITY_CHAMBERS.map((chamber, idx) => {
        const solved = solvedChamberIds.includes(chamber.id);
        return (
          <group key={chamber.id} position={chamber.pos} name={`gravity-chamber-${chamber.id}`}>
            <mesh position={[0, 0.35, 0]} receiveShadow castShadow>
              <cylinderGeometry args={[4.8, 5.2, 0.7, 20]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
            </mesh>
            <mesh position={[0, 2.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[3.4, 0.16, 12, 32]} />
              <meshStandardMaterial
                color={solved ? "#10B981" : "#38BDF8"}
                emissive={solved ? "#10B981" : "#38BDF8"}
                emissiveIntensity={1.2}
                metalness={0.8}
                roughness={0.2}
              />
            </mesh>
            <mesh
              ref={(el) => {
                gravCoreRefs.current[idx] = el;
              }}
              position={[0, 2.6, 0]}
              castShadow
            >
              <icosahedronGeometry args={[0.85, 0]} />
              <meshStandardMaterial
                color={solved ? "#34D399" : "#F59E0B"}
                metalness={0.85}
                roughness={0.15}
              />
            </mesh>
          </group>
        );
      })}

      {/* Phase 048: Underground Alien City Entrance Spires */}
      {ALIEN_CITY_DISTRICTS.map((dist) => (
        <group key={dist.id} position={dist.pos} name={`alien-city-${dist.id}`}>
          <mesh position={[-2.2, 4.2, 0]} rotation={[0, 0, -0.08]} castShadow receiveShadow>
            <boxGeometry args={[1.3, 8.4, 1.3]} />
            <meshStandardMaterial color="#0F172A" metalness={0.82} roughness={0.22} />
          </mesh>
          <mesh position={[2.2, 4.2, 0]} rotation={[0, 0, 0.08]} castShadow receiveShadow>
            <boxGeometry args={[1.3, 8.4, 1.3]} />
            <meshStandardMaterial color="#0F172A" metalness={0.82} roughness={0.22} />
          </mesh>
          <mesh position={[0, 8.2, 0]} castShadow>
            <boxGeometry args={[6.2, 1.0, 1.4]} />
            <meshStandardMaterial color="#1E293B" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, 4.1, 0]}>
            <torusGeometry args={[1.6, 0.08, 10, 28]} />
            <meshStandardMaterial color="#2DD4BF" emissive="#2DD4BF" emissiveIntensity={2.2} />
          </mesh>
        </group>
      ))}

      {/* Phase 049–050: Lunar Polar Research Base */}
      <group position={[0, 0, -148]} name="lunar-polar-research-base">
        {/* Polar Pad */}
        <mesh position={[0, 0.25, 0]} receiveShadow>
          <cylinderGeometry args={[14, 14.8, 0.5, 28]} />
          <meshStandardMaterial color="#475569" metalness={0.55} roughness={0.55} />
        </mesh>
        {/* Hydroponic Bio-Dome */}
        <group scale={[biodomeScale, biodomeScale, biodomeScale]}>
          <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[5.8, 6.2, 1.2, 24]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position={[0, 1.1, 0]}>
            <sphereGeometry args={[5.6, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            <meshPhysicalMaterial
              color="#BAE6FD"
              roughness={0.08}
              metalness={0.05}
              clearcoat={1}
              clearcoatRoughness={0.05}
              transmission={0.38}
              thickness={0.6}
            />
          </mesh>
          {/* Interior Hydroponic Ring */}
          <mesh position={[0, 1.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[3.4, 0.55, 8, 24]} />
            <meshStandardMaterial color="#22C55E" roughness={0.7} />
          </mesh>
        </group>
        {/* Pressurized Wing Corridors */}
        {[-8.5, 8.5].map((cx) => (
          <mesh key={cx} position={[cx, 1.6, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
            <cylinderGeometry args={[1.35, 1.35, 6.2, 14]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.65} roughness={0.3} />
          </mesh>
        ))}
        {/* Helium-3 Fusion Core */}
        <group position={[11.8, 2.2, 0]}>
          <mesh ref={fusionRingRef}>
            <torusGeometry args={[1.5, 0.25, 12, 28]} />
            <meshStandardMaterial
              color="#38BDF8"
              emissive="#0EA5E9"
              emissiveIntensity={2.0}
              metalness={0.7}
              roughness={0.2}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
