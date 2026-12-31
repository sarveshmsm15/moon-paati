"use client";

import React from "react";

interface MoonExpansionBatch47Props {
  decodedArchiveCount?: number;
  legendaryCraftStage?: number;
}

/**
 * Phases 231–235 3D Ancient Civilisation Archive Stele & Legendary Spacecraft Drydock
 */
export function MoonExpansionBatch47_3D({
  decodedArchiveCount = 0,
  legendaryCraftStage = 0,
}: MoonExpansionBatch47Props) {
  return (
    <group position={[-36, 0, -72]} name="moon-expansion-batch47-archive-flagship">
      {/* Phase 231: Ancient Civilisation Archive Stele */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <boxGeometry args={[0.9, 2.8, 0.35]} />
        <meshPhysicalMaterial
          color="#0F172A"
          metalness={0.5}
          roughness={0.2}
          clearcoat={1}
          emissive={decodedArchiveCount > 0 ? "#A855F7" : "#334155"}
          emissiveIntensity={decodedArchiveCount > 0 ? 1.1 : 0.2}
        />
      </mesh>

      {/* Phase 233: Legendary Spacecraft Drydock Cradle */}
      <group position={[4.5, 0, 0]} name="legendary-flagship-drydock">
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <boxGeometry args={[4.4, 0.4, 3.0]} />
          <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.32} />
        </mesh>
        {Array.from({ length: Math.min(3, Math.max(1, legendaryCraftStage)) }).map((_, idx) => (
          <mesh key={idx} position={[-1.2 + idx * 1.2, 1.5, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[1.1, 0.09, 8, 22]} />
            <meshStandardMaterial
              color={legendaryCraftStage > 0 ? "#F59E0B" : "#64748B"}
              emissive={legendaryCraftStage > 0 ? "#D97706" : "#000000"}
              emissiveIntensity={legendaryCraftStage > 0 ? 1.3 : 0}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
