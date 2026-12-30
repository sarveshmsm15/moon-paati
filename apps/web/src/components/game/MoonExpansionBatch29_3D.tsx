"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface MoonExpansionBatch29Props {
  hullIntegrityPct?: number;
  flightStageIndex?: number;
}

/**
 * Phases 141–145 3D Cockpit Telemetry & Launch Pad Status Ring
 */
export function MoonExpansionBatch29_3D({
  hullIntegrityPct = 78,
  flightStageIndex = 0,
}: MoonExpansionBatch29Props) {
  const ringRef = useRef<THREE.Mesh | null>(null);

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * (0.6 + flightStageIndex * 0.45);
    }
  });

  const hullColor = hullIntegrityPct >= 95 ? "#10B981" : "#F59E0B";

  return (
    <group position={[-26, 0, -48]} name="cockpit-flight-pad">
      <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[3.2, 3.6, 0.5, 20]} />
        <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh ref={ringRef} position={[0, 0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.4, 2.8, 24]} />
        <meshStandardMaterial color={hullColor} emissive={hullColor} emissiveIntensity={1.6} />
      </mesh>
    </group>
  );
}
