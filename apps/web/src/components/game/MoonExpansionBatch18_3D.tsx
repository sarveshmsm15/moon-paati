"use client";

import React from "react";
import { LOST_ASTRONAUT_LOGS } from "@moon-paati/game-core";

interface MoonExpansionBatch18Props {
  recoveredAstronautIds?: string[];
  multiRegionCompletedCount?: number;
}

/**
 * Phases 086–090 3D Campaign Props:
 * - Phase 086–087: Lost Astronaut Distress Transponders & Secret Bunker Hatch
 * - Phase 090: Multi-Region India-to-Moon Orbital Relay Arch
 */
export function MoonExpansionBatch18_3D({
  recoveredAstronautIds = [],
  multiRegionCompletedCount = 0,
}: MoonExpansionBatch18Props) {
  return (
    <group name="moon-expansion-batch18">
      {/* Phase 087: Lost Astronaut Distress Transponders */}
      {LOST_ASTRONAUT_LOGS.map((astro) => {
        const recovered = recoveredAstronautIds.includes(astro.id);
        return (
          <group key={astro.id} position={astro.pos} name={`lost-astro-${astro.id}`}>
            <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.6, 1.6, 1.6]} />
              <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.35} />
            </mesh>
            <mesh position={[0, 1.9, 0]}>
              <sphereGeometry args={[0.25, 10, 10]} />
              <meshStandardMaterial
                color={recovered ? "#10B981" : "#F59E0B"}
                emissive={recovered ? "#10B981" : "#F59E0B"}
                emissiveIntensity={2.2}
              />
            </mesh>
          </group>
        );
      })}

      {/* Phase 090: Multi-Region Orbital Relay Arch */}
      <group position={[0, 0, -68]} name="multi-region-relay-arch">
        <mesh position={[0, 2.5, 0]}>
          <torusGeometry args={[3.2, 0.14, 10, 30, Math.PI]} />
          <meshStandardMaterial
            color={multiRegionCompletedCount > 0 ? "#10B981" : "#F97316"}
            emissive={multiRegionCompletedCount > 0 ? "#10B981" : "#F97316"}
            emissiveIntensity={1.6}
          />
        </mesh>
      </group>
    </group>
  );
}
