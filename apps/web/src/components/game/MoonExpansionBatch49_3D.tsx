"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";

interface MoonExpansionBatch49Props {
  catalogedAlienCount?: number;
  curatedHallCount?: number;
}

/**
 * Phases 241–245 3D Grand Discovery Museum Wing & Rare Alien Bioluminescent Hologram
 */
export function MoonExpansionBatch49_3D({
  catalogedAlienCount = 0,
  curatedHallCount = 1,
}: MoonExpansionBatch49Props) {
  const alienOrbRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (alienOrbRef.current) {
      alienOrbRef.current.position.y = 1.65 + Math.sin(state.clock.elapsedTime * 1.4) * 0.22;
    }
  });

  return (
    <group position={[-48, 0, -68]} name="moon-expansion-batch49-journal-museum">
      <mesh position={[0, 0.25, 0]} receiveShadow>
        <cylinderGeometry args={[2.8, 3.2, 0.5, 22]} />
        <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.5, 0]} castShadow>
        <sphereGeometry args={[2.4, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial
          color="#E0F2FE"
          metalness={0.1}
          roughness={0.08}
          transmission={0.6}
          transparent
          opacity={0.48}
          clearcoat={1}
        />
      </mesh>
      <mesh ref={alienOrbRef} position={[0, 1.65, 0]}>
        <icosahedronGeometry args={[0.42 + curatedHallCount * 0.06, 1]} />
        <meshStandardMaterial
          color={catalogedAlienCount > 0 ? "#22D3EE" : "#A855F7"}
          emissive={catalogedAlienCount > 0 ? "#06B6D4" : "#9333EA"}
          emissiveIntensity={1.6}
        />
      </mesh>
    </group>
  );
}
