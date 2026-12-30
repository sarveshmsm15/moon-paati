"use client";

import React from "react";

interface MoonExpansionBatch38Props {
  coopBuildStagesTotal?: number;
  speedrunClearedCount?: number;
}

/**
 * Phases 186–190 3D Cooperative Base Truss Frame & Speedrun Chronometer Gate
 */
export function MoonExpansionBatch38_3D({
  coopBuildStagesTotal = 1,
  speedrunClearedCount = 0,
}: MoonExpansionBatch38Props) {
  return (
    <group position={[52, 0, -24]} name="moon-expansion-batch38-coop-speedrun">
      {/* Phase 187: Cooperative Base Construction Truss */}
      <group name="coop-base-truss">
        <mesh position={[0, 0.25, 0]} receiveShadow>
          <boxGeometry args={[4.4, 0.5, 4.4]} />
          <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.32} />
        </mesh>
        {Array.from({ length: Math.min(4, Math.max(1, coopBuildStagesTotal)) }).map((_, i) => (
          <mesh key={i} position={[0, 1.0 + i * 0.9, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.2 - i * 0.35, 0.75, 3.2 - i * 0.35]} />
            <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.28} />
          </mesh>
        ))}
      </group>

      {/* Phases 189 & 190: Speedrun Chronometer Gate */}
      <group position={[-5.2, 0, 2.5]} name="speedrun-chronometer-gate">
        <mesh position={[0, 1.6, 0]} castShadow>
          <torusGeometry args={[1.55, 0.11, 10, 28]} />
          <meshStandardMaterial
            color={speedrunClearedCount > 0 ? "#10B981" : "#F59E0B"}
            emissive={speedrunClearedCount > 0 ? "#059669" : "#D97706"}
            emissiveIntensity={1.5}
          />
        </mesh>
      </group>
    </group>
  );
}
