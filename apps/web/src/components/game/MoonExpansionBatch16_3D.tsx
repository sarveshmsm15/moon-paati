"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface MoonExpansionBatch16Props {
  completedTrainingCount?: number;
}

/**
 * Phases 076–080 3D Story & Operations Props:
 * - Phase 076–077: Holographic Story & 4-Character Command Table (Rex, Dr. Mitu, Gautham, LOSH)
 * - Phase 078: Rex's Astronaut EVA Training Agility Gates
 * - Phase 079–080: Dr. Mitu's Isotope Core & Gautham's Operations Console
 */
export function MoonExpansionBatch16_3D({
  completedTrainingCount = 0,
}: MoonExpansionBatch16Props) {
  const holoRingRef = useRef<THREE.Mesh | null>(null);

  useFrame((_, delta) => {
    if (holoRingRef.current) {
      holoRingRef.current.rotation.z += delta * 0.65;
    }
  });

  return (
    <group name="moon-expansion-batch16">
      {/* Holographic Story & Character Command Table */}
      <group position={[-14, 0, -24]} name="story-command-table">
        <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.8, 2.0, 1.0, 20]} />
          <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh ref={holoRingRef} position={[0, 1.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.35, 0.06, 10, 28]} />
          <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.6} />
        </mesh>
        {[
          [-0.75, 1.35, 0.75, "#38BDF8"], // Rex
          [0.75, 1.35, 0.75, "#2DD4BF"],  // Dr. Mitu
          [-0.75, 1.35, -0.75, "#F59E0B"], // Gautham
          [0.75, 1.35, -0.75, "#F472B6"], // LOSH
        ].map(([x, y, z, col], i) => (
          <mesh key={i} position={[x as number, y as number, z as number]}>
            <octahedronGeometry args={[0.2, 0]} />
            <meshStandardMaterial color={col as string} emissive={col as string} emissiveIntensity={2.0} />
          </mesh>
        ))}
      </group>

      {/* Rex's Astronaut EVA Training Agility Rings */}
      {[0, 1, 2].map((idx) => (
        <mesh
          key={idx}
          position={[28 + idx * 5, 2.2, -32]}
          rotation={[0, Math.PI / 2, 0]}
          name={`eva-training-gate-${idx}`}
        >
          <torusGeometry args={[1.7, 0.12, 10, 24]} />
          <meshStandardMaterial
            color={idx < completedTrainingCount ? "#10B981" : "#38BDF8"}
            emissive={idx < completedTrainingCount ? "#10B981" : "#38BDF8"}
            emissiveIntensity={1.5}
          />
        </mesh>
      ))}
    </group>
  );
}
