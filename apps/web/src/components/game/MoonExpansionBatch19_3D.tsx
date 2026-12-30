"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface MoonExpansionBatch19Props {
  expeditionComplete?: boolean;
  legendaryCount?: number;
}

/**
 * Phases 091–095 3D Expedition & Relic Props:
 * - Phase 091: Expedition Extraction Beacon Pad
 * - Phase 093: Legendary Optional Mission Relic Shrine
 */
export function MoonExpansionBatch19_3D({
  expeditionComplete = false,
  legendaryCount = 0,
}: MoonExpansionBatch19Props) {
  const relicRef = useRef<THREE.Mesh | null>(null);

  useFrame((_, delta) => {
    if (relicRef.current) {
      relicRef.current.rotation.y += delta * 1.1;
    }
  });

  return (
    <group name="moon-expansion-batch19">
      {/* Phase 091: Extraction Beacon Pad */}
      <group position={[38, 0, 44]} name="expedition-extraction-pad">
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <cylinderGeometry args={[4.2, 4.6, 0.4, 24]} />
          <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.2, 3.6, 24]} />
          <meshStandardMaterial
            color={expeditionComplete ? "#10B981" : "#38BDF8"}
            emissive={expeditionComplete ? "#10B981" : "#38BDF8"}
            emissiveIntensity={1.6}
          />
        </mesh>
      </group>

      {/* Phase 093: Legendary Relic Shrine */}
      <group position={[-38, 0, -44]} name="legendary-relic-shrine">
        <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.4, 1.8, 1.2, 12]} />
          <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh ref={relicRef} position={[0, 2.2, 0]} castShadow>
          <octahedronGeometry args={[0.75, 0]} />
          <meshPhysicalMaterial
            color={legendaryCount > 0 ? "#FACC15" : "#94A3B8"}
            emissive={legendaryCount > 0 ? "#F59E0B" : "#334155"}
            emissiveIntensity={legendaryCount > 0 ? 1.5 : 0.4}
            clearcoat={1}
            roughness={0.12}
          />
        </mesh>
      </group>
    </group>
  );
}
