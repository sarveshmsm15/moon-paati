"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface MoonExpansionBatch25Props {
  lastAlienAudioId?: string | null;
}

/**
 * Phases 121–125 3D Alien Acoustic Crystal & Dialogue Telemetry Node
 */
export function MoonExpansionBatch25_3D({ lastAlienAudioId = null }: MoonExpansionBatch25Props) {
  const ringRef = useRef<THREE.Mesh | null>(null);

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.y += delta * (lastAlienAudioId ? 2.2 : 0.8);
    }
  });

  const color = lastAlienAudioId ? "#C084FC" : "#38BDF8";

  return (
    <group position={[-16, 0, -28]} name="moon-alien-acoustic-crystal">
      <mesh position={[0, 1.3, 0]} castShadow>
        <octahedronGeometry args={[0.55, 0]} />
        <meshPhysicalMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.2}
          clearcoat={1}
          roughness={0.1}
        />
      </mesh>
      <mesh ref={ringRef} position={[0, 1.3, 0]} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[1.05, 0.06, 8, 24]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.6} />
      </mesh>
    </group>
  );
}
