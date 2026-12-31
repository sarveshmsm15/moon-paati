"use client";

import React from "react";

interface MoonExpansionBatch48Props {
  survivalModeActive?: boolean;
  permadeathOptIn?: boolean;
  activeQuarterlyCount?: number;
}

/**
 * Phases 236–240 3D Survival Expedition Beacon & Quarterly Expansion Arch
 */
export function MoonExpansionBatch48_3D({
  survivalModeActive = false,
  permadeathOptIn = false,
  activeQuarterlyCount = 1,
}: MoonExpansionBatch48Props) {
  const statusColor = permadeathOptIn ? "#F43F5E" : survivalModeActive ? "#F59E0B" : "#10B981";

  return (
    <group position={[42, 0, -70]} name="moon-expansion-batch48-survival-expansions">
      <mesh position={[0, 1.3, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.7, 2.4, 12]} />
        <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 2.65, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.85, 0.09, 8, 22]} />
        <meshStandardMaterial color={statusColor} emissive={statusColor} emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[3.8, 1.6, 0]}>
        <torusGeometry args={[1.4, 0.1, 10, 26, Math.PI]} />
        <meshStandardMaterial
          color={activeQuarterlyCount > 1 ? "#38BDF8" : "#A855F7"}
          emissive={activeQuarterlyCount > 1 ? "#0284C7" : "#9333EA"}
          emissiveIntensity={1.4}
        />
      </mesh>
    </group>
  );
}
