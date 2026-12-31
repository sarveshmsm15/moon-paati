"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";

interface MoonExpansionBatch52Props {
  ciGatesPassedCount?: number;
  restoreDrillVerified?: boolean;
}

/**
 * Phases 256–260 3D Wildarion 260-Phase Command Spire & Live-Ops Telemetry Core
 */
export function MoonExpansionBatch52_3D({
  ciGatesPassedCount = 2,
  restoreDrillVerified = false,
}: MoonExpansionBatch52Props) {
  const crownRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (crownRef.current) {
      crownRef.current.rotation.y += delta * 1.2;
    }
  });

  return (
    <group position={[0, 0, -82]} name="moon-expansion-batch52-liveops-core">
      <mesh position={[0, 0.3, 0]} receiveShadow>
        <cylinderGeometry args={[2.6, 3.0, 0.6, 20]} />
        <meshStandardMaterial color="#0F172A" metalness={0.85} roughness={0.28} />
      </mesh>
      <mesh position={[0, 2.1, 0]} castShadow>
        <cylinderGeometry args={[0.38, 0.78, 3.2, 12]} />
        <meshPhysicalMaterial color="#F59E0B" metalness={0.88} roughness={0.18} clearcoat={1} />
      </mesh>
      <mesh ref={crownRef} position={[0, 3.85, 0]} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[1.05, 0.1, 10, 26]} />
        <meshStandardMaterial
          color={restoreDrillVerified || ciGatesPassedCount >= 4 ? "#10B981" : "#38BDF8"}
          emissive={restoreDrillVerified || ciGatesPassedCount >= 4 ? "#059669" : "#0284C7"}
          emissiveIntensity={1.6}
        />
      </mesh>
    </group>
  );
}
