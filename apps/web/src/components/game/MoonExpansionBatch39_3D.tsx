"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";

interface MoonExpansionBatch39Props {
  profileEmblemHex?: string;
  unlockedBadgeCount?: number;
  seasonalReplayedCount?: number;
}

/**
 * Phases 191–195 3D Expedition Profile Holo-Totem & Seasonal Archive Beacon
 */
export function MoonExpansionBatch39_3D({
  profileEmblemHex = "#F59E0B",
  unlockedBadgeCount = 1,
  seasonalReplayedCount = 0,
}: MoonExpansionBatch39Props) {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.y += delta * 1.1;
    }
  });

  return (
    <group position={[28, 0, -60]} name="moon-expansion-batch39-profile-plaza">
      <mesh position={[0, 0.25, 0]} receiveShadow>
        <cylinderGeometry args={[2.3, 2.6, 0.5, 20]} />
        <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.32} />
      </mesh>
      <mesh position={[0, 1.45, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.6, 2.2, 12]} />
        <meshPhysicalMaterial color={profileEmblemHex} metalness={0.7} roughness={0.2} clearcoat={1} />
      </mesh>
      <mesh ref={ringRef} position={[0, 2.75, 0]} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[1.05, 0.08, 10, 24]} />
        <meshStandardMaterial
          color={profileEmblemHex}
          emissive={profileEmblemHex}
          emissiveIntensity={1.2 + unlockedBadgeCount * 0.25}
        />
      </mesh>
      {seasonalReplayedCount > 0 && (
        <mesh position={[3.2, 1.5, 0]}>
          <cylinderGeometry args={[0.25, 0.25, 3.0, 12]} />
          <meshStandardMaterial color="#38BDF8" emissive="#0EA5E9" emissiveIntensity={1.6} />
        </mesh>
      )}
    </group>
  );
}
