"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { computeLipSyncWeight, type ExertionLevel } from "@moon-paati/game-core";

interface MoonExpansionBatch22Props {
  lipSyncActive?: boolean;
  exertionLevel?: ExertionLevel;
}

/**
 * Phases 106–110 3D Lip-Sync & Spacesuit Respiration Telemetry
 */
export function MoonExpansionBatch22_3D({
  lipSyncActive = true,
  exertionLevel = "Resting",
}: MoonExpansionBatch22Props) {
  const jawRef = useRef<THREE.Mesh | null>(null);
  const breathRingRef = useRef<THREE.Mesh | null>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (jawRef.current) {
      const w = computeLipSyncWeight(t, lipSyncActive);
      jawRef.current.scale.y = 0.4 + w * 0.8;
    }
    if (breathRingRef.current) {
      const freq = exertionLevel === "Low-O2 Exertion" ? 4.5 : exertionLevel === "Jogging" ? 2.6 : 1.2;
      const s = 1 + Math.sin(t * freq) * 0.14;
      breathRingRef.current.scale.set(s, s, 1);
    }
  });

  const breathColor =
    exertionLevel === "Low-O2 Exertion" ? "#EF4444" : exertionLevel === "Jogging" ? "#F59E0B" : "#10B981";

  return (
    <group position={[6, 0, -28]} name="moon-lipsync-respiration-node">
      <mesh position={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.7, 0.9, 0.8, 12]} />
        <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh ref={jawRef} position={[0, 1.3, 0]}>
        <boxGeometry args={[0.48, 0.25, 0.25]} />
        <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.6} />
      </mesh>
      <mesh ref={breathRingRef} position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.95, 0.06, 8, 24]} />
        <meshStandardMaterial color={breathColor} emissive={breathColor} emissiveIntensity={1.5} />
      </mesh>
    </group>
  );
}
