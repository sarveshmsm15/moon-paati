"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";

interface MoonExpansionBatch40Props {
  solvedPuzzleCount?: number;
  spectatorActive?: boolean;
}

/**
 * Phases 196–200 3D Cooperative Puzzle Prism Array & Spectator Drone Gimbal
 */
export function MoonExpansionBatch40_3D({
  solvedPuzzleCount = 0,
  spectatorActive = false,
}: MoonExpansionBatch40Props) {
  const droneRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (droneRef.current) {
      droneRef.current.position.y = 2.6 + Math.sin(state.clock.elapsedTime * 1.5) * 0.2;
      droneRef.current.rotation.y += delta * (spectatorActive ? 1.8 : 0.6);
    }
  });

  return (
    <group position={[-28, 0, -64]} name="moon-expansion-batch40-social-observatory">
      <mesh position={[0, 0.2, 0]} receiveShadow>
        <cylinderGeometry args={[2.2, 2.5, 0.4, 18]} />
        <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.32} />
      </mesh>
      <mesh position={[-0.9, 1.15, 0]} castShadow>
        <octahedronGeometry args={[0.55, 0]} />
        <meshPhysicalMaterial
          color={solvedPuzzleCount > 0 ? "#10B981" : "#38BDF8"}
          metalness={0.2}
          roughness={0.1}
          clearcoat={1}
          emissive={solvedPuzzleCount > 0 ? "#059669" : "#0284C7"}
          emissiveIntensity={1.2}
        />
      </mesh>
      <mesh position={[0.9, 1.15, 0]} castShadow>
        <octahedronGeometry args={[0.55, 0]} />
        <meshPhysicalMaterial
          color={solvedPuzzleCount > 0 ? "#10B981" : "#38BDF8"}
          metalness={0.2}
          roughness={0.1}
          clearcoat={1}
          emissive={solvedPuzzleCount > 0 ? "#059669" : "#0284C7"}
          emissiveIntensity={1.2}
        />
      </mesh>
      <mesh ref={droneRef} position={[0, 2.6, 0]}>
        <boxGeometry args={[0.55, 0.25, 0.55]} />
        <meshStandardMaterial
          color={spectatorActive ? "#F43F5E" : "#94A3B8"}
          emissive={spectatorActive ? "#E11D48" : "#000000"}
          emissiveIntensity={spectatorActive ? 1.5 : 0}
        />
      </mesh>
    </group>
  );
}
