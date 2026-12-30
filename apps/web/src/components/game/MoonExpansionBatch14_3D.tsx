"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ENVIRONMENTAL_HAZARDS, ZERO_G_COMBAT_ZONES } from "@moon-paati/game-core";

interface MoonExpansionBatch14Props {
  triggeredHazardIds?: string[];
  clearedZeroGIds?: string[];
  defenceCompleted?: boolean;
  legendaryBossDefeated?: boolean;
}

/**
 * Phases 066–070 3D Tactical & Boss Systems:
 * - Phase 066: Tactical Cover Barricades
 * - Phase 067: Interactive Environmental Hazards (Cryo-Fuel & High-Voltage)
 * - Phase 068: Zero-Gravity Combat Debris & Magnetite Rings
 * - Phase 069: Defence Operation Shield Dome
 * - Phase 070: Astral Dreadnought Titan Legendary Boss
 */
export function MoonExpansionBatch14_3D({
  triggeredHazardIds = [],
  clearedZeroGIds = [],
  defenceCompleted = false,
  legendaryBossDefeated = false,
}: MoonExpansionBatch14Props) {
  const zeroGRefs = useRef<Array<THREE.Group | null>>([]);
  const titanOuterRef = useRef<THREE.Mesh | null>(null);
  const titanInnerRef = useRef<THREE.Mesh | null>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    zeroGRefs.current.forEach((grp, idx) => {
      if (grp) {
        grp.position.y = 3.2 + Math.sin(t * 1.3 + idx * 1.8) * 0.65;
        grp.rotation.y += delta * 0.5;
      }
    });
    if (!legendaryBossDefeated) {
      if (titanOuterRef.current) titanOuterRef.current.rotation.y += delta * 0.9;
      if (titanInnerRef.current) titanInnerRef.current.rotation.x += delta * 1.4;
    }
  });

  return (
    <group name="moon-expansion-batch14">
      {/* Phase 066: Tactical Cover Barricades */}
      {[-12, 12].map((bx, i) => (
        <group key={i} position={[bx, 0, 56]} name={`tactical-cover-${i}`}>
          <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.4, 1.5, 0.65]} />
            <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.35} />
          </mesh>
          <mesh position={[0, 1.55, 0]}>
            <boxGeometry args={[2.8, 0.1, 0.18]} />
            <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.6} />
          </mesh>
        </group>
      ))}

      {/* Phase 067: Environmental Combat Hazards */}
      {ENVIRONMENTAL_HAZARDS.map((haz) => {
        const triggered = triggeredHazardIds.includes(haz.id);
        const color = haz.id === "haz_cryobarrel" ? "#38BDF8" : "#F59E0B";
        return (
          <group key={haz.id} position={haz.pos} name={`env-hazard-${haz.id}`}>
            <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.75, 0.75, 1.9, 14]} />
              <meshStandardMaterial
                color={triggered ? "#475569" : color}
                metalness={0.65}
                roughness={0.3}
              />
            </mesh>
            {!triggered && (
              <mesh position={[0, 2.1, 0]}>
                <sphereGeometry args={[0.22, 10, 10]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.2} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Phase 068: Zero-Gravity Combat Zones */}
      {ZERO_G_COMBAT_ZONES.map((zone, idx) => {
        const cleared = clearedZeroGIds.includes(zone.id);
        return (
          <group
            key={zone.id}
            position={zone.pos}
            ref={(el) => {
              zeroGRefs.current[idx] = el;
            }}
            name={`zero-g-zone-${zone.id}`}
          >
            <mesh rotation={[Math.PI / 3, 0, 0]}>
              <torusGeometry args={[3.2, 0.18, 12, 32]} />
              <meshStandardMaterial
                color={cleared ? "#10B981" : "#A855F7"}
                emissive={cleared ? "#10B981" : "#A855F7"}
                emissiveIntensity={1.6}
                metalness={0.8}
                roughness={0.2}
              />
            </mesh>
          </group>
        );
      })}

      {/* Phase 069: Defence Operation Shield Dome */}
      <group position={[0, 0, -48]} name="defence-operation-beacon">
        <mesh position={[0, 0.3, 0]} receiveShadow>
          <cylinderGeometry args={[3.8, 4.2, 0.6, 20]} />
          <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.8, 0]}>
          <octahedronGeometry args={[0.85, 0]} />
          <meshStandardMaterial
            color={defenceCompleted ? "#10B981" : "#38BDF8"}
            emissive={defenceCompleted ? "#10B981" : "#38BDF8"}
            emissiveIntensity={1.8}
          />
        </mesh>
      </group>

      {/* Phase 070: Legendary Boss — Astral Dreadnought Titan */}
      <group position={[0, 0, -188]} name="legendary-boss-titan">
        <mesh position={[0, 0.3, 0]} receiveShadow>
          <cylinderGeometry args={[12, 13, 0.6, 28]} />
          <meshStandardMaterial color="#0F172A" metalness={0.7} roughness={0.4} />
        </mesh>
        {!legendaryBossDefeated && (
          <group position={[0, 5.2, 0]}>
            <mesh ref={titanOuterRef} castShadow>
              <torusGeometry args={[4.2, 0.35, 12, 36]} />
              <meshPhysicalMaterial
                color="#F59E0B"
                emissive="#D97706"
                emissiveIntensity={0.9}
                metalness={0.85}
                roughness={0.2}
                clearcoat={1}
              />
            </mesh>
            <mesh ref={titanInnerRef} castShadow>
              <dodecahedronGeometry args={[2.1, 0]} />
              <meshPhysicalMaterial
                color="#EF4444"
                emissive="#DC2626"
                emissiveIntensity={1.8}
                clearcoat={1}
                roughness={0.12}
              />
            </mesh>
            <pointLight position={[0, 0, 0]} color="#EF4444" intensity={5} distance={28} />
          </group>
        )}
      </group>
    </group>
  );
}
