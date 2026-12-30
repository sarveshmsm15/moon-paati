"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";

interface MoonExpansionBatch32Props {
  extractorActiveCount?: number;
  unlockedTechCount?: number;
  completedExperimentCount?: number;
}

/**
 * Phases 156–160 3D Resource Extraction Drill Rig, Mineral Refining Furnace & Tech Holo-Array
 */
export function MoonExpansionBatch32_3D({
  extractorActiveCount = 1,
  unlockedTechCount = 0,
  completedExperimentCount = 0,
}: MoonExpansionBatch32Props) {
  const drillRef = useRef<THREE.Mesh>(null);
  const holoRingRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (drillRef.current && extractorActiveCount > 0) {
      drillRef.current.rotation.y += delta * (1.8 + extractorActiveCount * 0.5);
    }
    if (holoRingRef.current) {
      holoRingRef.current.rotation.z += delta * 0.7;
    }
  });

  return (
    <group position={[36, 0, -28]} name="moon-expansion-batch32-industrial">
      {/* Phase 156: Resource Extraction Drill Rig */}
      <group name="extractor-drill-rig">
        <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
          <boxGeometry args={[4.2, 0.5, 4.2]} />
          <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.32} />
        </mesh>
        <mesh position={[-1.4, 2.1, 0]} castShadow>
          <boxGeometry args={[0.35, 3.6, 0.35]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[1.4, 2.1, 0]} castShadow>
          <boxGeometry args={[0.35, 3.6, 0.35]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 3.85, 0]} castShadow>
          <boxGeometry args={[3.3, 0.35, 0.9]} />
          <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh ref={drillRef} position={[0, 1.85, 0]} castShadow>
          <coneGeometry args={[0.62, 2.8, 12]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.9} roughness={0.22} />
        </mesh>
      </group>

      {/* Phases 157 & 158: Mineral Refining Optical Furnace */}
      <group position={[7.5, 0, 1.5]} name="mineral-refinery-furnace">
        <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.3, 1.5, 2.6, 16]} />
          <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh position={[0, 1.5, 0]}>
          <cylinderGeometry args={[0.85, 0.85, 1.4, 16]} />
          <meshStandardMaterial color="#10B981" emissive="#059669" emissiveIntensity={1.5} />
        </mesh>
      </group>

      {/* Phases 159 & 160: Tech Research Tree Holo-Array & Experiment Pad */}
      <group position={[-7.5, 0, 2]} name="tech-research-holo-array">
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <cylinderGeometry args={[2.2, 2.5, 0.4, 20]} />
          <meshStandardMaterial color="#0F172A" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh ref={holoRingRef} position={[0, 1.8, 0]} rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[1.35, 0.08, 10, 24]} />
          <meshStandardMaterial
            color={unlockedTechCount > 0 ? "#22D3EE" : "#64748B"}
            emissive={unlockedTechCount > 0 ? "#06B6D4" : "#334155"}
            emissiveIntensity={unlockedTechCount > 0 ? 1.8 : 0.4}
          />
        </mesh>
        <mesh position={[0, 1.8, 0]}>
          <octahedronGeometry args={[0.45 + completedExperimentCount * 0.08, 0]} />
          <meshPhysicalMaterial
            color="#38BDF8"
            metalness={0.2}
            roughness={0.1}
            clearcoat={1}
            emissive="#0284C7"
            emissiveIntensity={0.8}
          />
        </mesh>
      </group>
    </group>
  );
}
