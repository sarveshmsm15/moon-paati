"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface MoonExpansionBatch23Props {
  activeBroadcastId?: string | null;
}

/**
 * Phases 111–115 3D Radio Relay & Emergency Broadcast Mast
 */
export function MoonExpansionBatch23_3D({ activeBroadcastId = null }: MoonExpansionBatch23Props) {
  const dishRef = useRef<THREE.Mesh | null>(null);

  useFrame((state) => {
    if (dishRef.current) {
      dishRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.6) * 0.8;
    }
  });

  const beaconColor = activeBroadcastId ? "#EF4444" : "#2DD4BF";

  return (
    <group position={[-8, 0, -28]} name="moon-emergency-radio-mast">
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.3, 3.0, 10]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh ref={dishRef} position={[0, 3.1, 0]} rotation={[0.45, 0, 0]} castShadow>
        <coneGeometry args={[0.8, 0.35, 16, 1, true]} />
        <meshStandardMaterial color="#F8FAFC" metalness={0.6} roughness={0.3} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 3.45, 0]}>
        <sphereGeometry args={[0.16, 10, 10]} />
        <meshStandardMaterial color={beaconColor} emissive={beaconColor} emissiveIntensity={2.0} />
      </mesh>
    </group>
  );
}
