"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";

interface MoonExpansionBatch46Props {
  masteryRank?: number;
  alienTechCount?: number;
}

/**
 * Phases 226–230 3D 36-Month Expedition Chronology Obelisk & Alien Tech Vault Display
 */
export function MoonExpansionBatch46_3D({
  masteryRank = 1,
  alienTechCount = 0,
}: MoonExpansionBatch46Props) {
  const prismRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (prismRef.current) {
      prismRef.current.rotation.y += delta * 1.1;
    }
  });

  return (
    <group position={[10, 0, -72]} name="moon-expansion-batch46-36month-monument">
      <mesh position={[0, 0.25, 0]} receiveShadow>
        <cylinderGeometry args={[2.3, 2.7, 0.5, 18]} />
        <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.85, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.72, 3.0, 8]} />
        <meshPhysicalMaterial
          color="#F59E0B"
          metalness={0.85}
          roughness={0.18}
          clearcoat={1}
        />
      </mesh>
      <mesh position={[0, 1.2 + Math.min(2.0, masteryRank * 0.08), 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.05, 0.08, 8, 24]} />
        <meshStandardMaterial color="#FACC15" emissive="#F59E0B" emissiveIntensity={1.5} />
      </mesh>
      <mesh ref={prismRef} position={[3.0, 1.4, 0]}>
        <octahedronGeometry args={[0.5, 0]} />
        <meshPhysicalMaterial
          color={alienTechCount > 0 ? "#A855F7" : "#38BDF8"}
          clearcoat={1}
          emissive={alienTechCount > 0 ? "#9333EA" : "#0284C7"}
          emissiveIntensity={1.4}
        />
      </mesh>
    </group>
  );
}
