"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";

interface MoonExpansionBatch50Props {
  interplanetaryCount?: number;
  universeSectorCount?: number;
}

/**
 * Phases 246–250 3D Interplanetary Endgame Gate & Evolving Universe Orrery
 */
export function MoonExpansionBatch50_3D({
  interplanetaryCount = 0,
  universeSectorCount = 2,
}: MoonExpansionBatch50Props) {
  const orreryRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (orreryRef.current) {
      orreryRef.current.rotation.y += delta * 0.9;
    }
  });

  return (
    <group position={[22, 0, -76]} name="moon-expansion-batch50-interplanetary-gate">
      <mesh position={[0, 0.25, 0]} receiveShadow>
        <cylinderGeometry args={[2.8, 3.2, 0.5, 22]} />
        <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 2.3, 0]} castShadow>
        <torusGeometry args={[1.95, 0.14, 12, 32]} />
        <meshPhysicalMaterial
          color={interplanetaryCount > 0 ? "#38BDF8" : "#F59E0B"}
          metalness={0.85}
          roughness={0.18}
          clearcoat={1}
          emissive={interplanetaryCount > 0 ? "#0284C7" : "#D97706"}
          emissiveIntensity={1.4}
        />
      </mesh>
      <mesh ref={orreryRef} position={[0, 2.3, 0]}>
        <icosahedronGeometry args={[0.38 + Math.min(0.4, universeSectorCount * 0.05), 1]} />
        <meshStandardMaterial color="#FACC15" emissive="#F59E0B" emissiveIntensity={1.5} />
      </mesh>
    </group>
  );
}
