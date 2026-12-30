"use client";

import React from "react";

interface MoonExpansionBatch37Props {
  roverRacesRecorded?: number;
  photoCount?: number;
  pinnedEvidenceCount?: number;
}

/**
 * Phases 181–185 3D Rover Timing Gate, Expedition Camera Tripod & Discovery Evidence Board
 */
export function MoonExpansionBatch37_3D({
  roverRacesRecorded = 0,
  photoCount = 1,
  pinnedEvidenceCount = 1,
}: MoonExpansionBatch37Props) {
  return (
    <group position={[-46, 0, -48]} name="moon-expansion-batch37-track-board">
      {/* Phase 181: Rover Racing Timing Arch */}
      <group name="rover-timing-arch">
        <mesh position={[-2.2, 1.8, 0]} castShadow>
          <boxGeometry args={[0.35, 3.6, 0.35]} />
          <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[2.2, 1.8, 0]} castShadow>
          <boxGeometry args={[0.35, 3.6, 0.35]} />
          <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0, 3.55, 0]} castShadow>
          <boxGeometry args={[4.8, 0.35, 0.45]} />
          <meshStandardMaterial
            color={roverRacesRecorded > 0 ? "#10B981" : "#F59E0B"}
            emissive={roverRacesRecorded > 0 ? "#059669" : "#D97706"}
            emissiveIntensity={1.4}
          />
        </mesh>
      </group>

      {/* Phases 183–185: Expedition Camera Tripod & Discovery Evidence Board */}
      <group position={[5.5, 0, 2]} name="discovery-board-and-camera">
        <mesh position={[0, 1.4, 0]} castShadow>
          <boxGeometry args={[2.6, 1.8, 0.2]} />
          <meshStandardMaterial color="#0F172A" metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.4, 0.12]}>
          <boxGeometry args={[2.3, 1.5, 0.04]} />
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#0284C7"
            emissiveIntensity={0.6 + pinnedEvidenceCount * 0.35}
          />
        </mesh>
        <mesh position={[-2.1, 1.2, 1.2]} castShadow>
          <cylinderGeometry args={[0.08, 0.22, 1.4, 8]} />
          <meshStandardMaterial color="#64748B" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[-2.1, 1.95, 1.2]} castShadow>
          <boxGeometry args={[0.36, 0.26, 0.48]} />
          <meshPhysicalMaterial
            color={photoCount > 1 ? "#FACC15" : "#E2E8F0"}
            metalness={0.75}
            roughness={0.18}
            clearcoat={1}
          />
        </mesh>
      </group>
    </group>
  );
}
