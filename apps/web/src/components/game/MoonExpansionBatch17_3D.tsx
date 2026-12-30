"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface MoonExpansionBatch17Props {
  loshStage?: number;
  discoveredClueCount?: number;
}

/**
 * Phases 081–085 3D Narrative & Mystery Props:
 * - Phase 081: LOSH's Starlight Keepsake Gazebo & Rose-Gold Lantern
 * - Phase 084–085: Cross-World Earth-Moon Resonance Mystery Holotable
 */
export function MoonExpansionBatch17_3D({
  loshStage = 1,
  discoveredClueCount = 0,
}: MoonExpansionBatch17Props) {
  const lanternRef = useRef<THREE.Mesh | null>(null);
  const orbitSphereRef = useRef<THREE.Mesh | null>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (lanternRef.current) {
      lanternRef.current.position.y = 2.0 + Math.sin(t * 1.4) * 0.16;
      lanternRef.current.rotation.y += delta * 0.6;
    }
    if (orbitSphereRef.current) {
      orbitSphereRef.current.position.x = Math.cos(t * 0.9) * 1.1;
      orbitSphereRef.current.position.z = Math.sin(t * 0.9) * 1.1;
    }
  });

  return (
    <group name="moon-expansion-batch17">
      {/* Phase 081: LOSH's Starlight Keepsake Gazebo */}
      <group position={[18, 0, -24]} name="losh-starlight-gazebo">
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <cylinderGeometry args={[2.2, 2.5, 0.4, 16]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.4} roughness={0.35} />
        </mesh>
        <mesh ref={lanternRef} position={[0, 2.0, 0]}>
          <octahedronGeometry args={[0.45, 0]} />
          <meshPhysicalMaterial
            color="#F472B6"
            emissive="#EC4899"
            emissiveIntensity={0.8 + loshStage * 0.4}
            clearcoat={1}
            roughness={0.1}
          />
        </mesh>
        <pointLight position={[0, 2.1, 0]} color="#F9A8D4" intensity={1.8 + loshStage * 0.5} distance={10} />
      </group>

      {/* Phase 084–085: Cross-World Earth-Moon Resonance Holotable */}
      <group position={[-22, 0, -24]} name="cross-world-mystery-holotable">
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.5, 1.8, 1.1, 16]} />
          <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.28} />
        </mesh>
        <mesh position={[0, 1.5, 0]}>
          <sphereGeometry args={[0.42, 16, 16]} />
          <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={1.2} />
        </mesh>
        <mesh ref={orbitSphereRef} position={[1.1, 1.5, 0]}>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshStandardMaterial
            color={discoveredClueCount > 0 ? "#FACC15" : "#CBD5E1"}
            emissive={discoveredClueCount > 0 ? "#F59E0B" : "#475569"}
            emissiveIntensity={1.6}
          />
        </mesh>
      </group>
    </group>
  );
}
