"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { COMPANION_ASSIST_PROFILES } from "@moon-paati/game-core";

interface MoonExpansionBatch24Props {
  activeCompanionId?: string;
}

/**
 * Phases 116–120 3D Companion Support Drone
 */
export function MoonExpansionBatch24_3D({ activeCompanionId = "comp_mitu" }: MoonExpansionBatch24Props) {
  const droneRef = useRef<THREE.Group | null>(null);
  const profile =
    COMPANION_ASSIST_PROFILES.find((p) => p.id === activeCompanionId) ?? COMPANION_ASSIST_PROFILES[0];

  useFrame((state, delta) => {
    if (droneRef.current) {
      const t = state.clock.elapsedTime;
      droneRef.current.position.x = 12 + Math.sin(t * 0.9) * 2.2;
      droneRef.current.position.y = 2.4 + Math.sin(t * 1.8) * 0.35;
      droneRef.current.rotation.y += delta * 1.1;
    }
  });

  return (
    <group ref={droneRef} position={[12, 2.4, -26]} name="companion-assist-drone">
      <mesh castShadow>
        <octahedronGeometry args={[0.45, 0]} />
        <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.75, 0.06, 8, 24]} />
        <meshStandardMaterial color={profile.colorHex} emissive={profile.colorHex} emissiveIntensity={1.8} />
      </mesh>
    </group>
  );
}
