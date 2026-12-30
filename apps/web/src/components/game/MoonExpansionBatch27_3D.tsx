"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface MoonExpansionBatch27Props {
  hoverAltitudeM?: number;
}

/**
 * Phases 131–135 3D Heavy Mining, Hovercraft & Maglev Systems:
 * - Phase 133: Heavy Mining Excavator Rig
 * - Phase 134: Levitating Personal Hovercraft
 * - Phase 135: Elevated Magnetic Transport Shuttle
 */
export function MoonExpansionBatch27_3D({ hoverAltitudeM = 2.0 }: MoonExpansionBatch27Props) {
  const bucketWheelRef = useRef<THREE.Mesh | null>(null);
  const hoverRef = useRef<THREE.Group | null>(null);
  const maglevRef = useRef<THREE.Mesh | null>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (bucketWheelRef.current) {
      bucketWheelRef.current.rotation.z += delta * 2.1;
    }
    if (hoverRef.current) {
      hoverRef.current.position.y = hoverAltitudeM + Math.sin(t * 2.4) * 0.14;
    }
    if (maglevRef.current) {
      maglevRef.current.position.x = Math.sin(t * 0.55) * 14;
    }
  });

  return (
    <group name="moon-expansion-batch27">
      {/* Phase 133: Heavy Mining Excavator */}
      <group position={[-42, 0, -24]} name="heavy-mining-excavator">
        <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 1.6, 3.6]} />
          <meshStandardMaterial color="#EAB308" metalness={0.55} roughness={0.4} />
        </mesh>
        <mesh position={[0, 2.2, 2.2]} rotation={[0.4, 0, 0]} castShadow>
          <boxGeometry args={[0.5, 0.5, 3.2]} />
          <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.35} />
        </mesh>
        <mesh ref={bucketWheelRef} position={[0, 1.6, 3.6]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <cylinderGeometry args={[0.9, 0.9, 0.6, 12]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.85} roughness={0.25} />
        </mesh>
      </group>

      {/* Phase 134: Personal Hovercraft */}
      <group ref={hoverRef} position={[42, hoverAltitudeM, -24]} name="personal-hovercraft">
        <mesh castShadow>
          <capsuleGeometry args={[0.65, 1.8, 8, 12]} />
          <meshPhysicalMaterial color="#38BDF8" metalness={0.6} roughness={0.2} clearcoat={1} />
        </mesh>
        <mesh position={[0, -0.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.85, 0.08, 8, 24]} />
          <meshStandardMaterial color="#2DD4BF" emissive="#2DD4BF" emissiveIntensity={1.8} />
        </mesh>
      </group>

      {/* Phase 135: Magnetic Transport Track & Shuttle */}
      <group position={[0, 3.2, -56]} name="magnetic-transport-line">
        <mesh receiveShadow>
          <boxGeometry args={[32, 0.35, 1.2]} />
          <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh ref={maglevRef} position={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[3.4, 0.85, 0.95]} />
          <meshPhysicalMaterial color="#F8FAFC" clearcoat={1} roughness={0.15} metalness={0.5} />
        </mesh>
      </group>
    </group>
  );
}
