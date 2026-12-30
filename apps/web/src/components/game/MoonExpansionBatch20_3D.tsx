"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface MoonExpansionBatch20Props {
  postCampaignCount?: number;
}

/**
 * Phases 096–100 3D Endgame & Loadout Props:
 * - Phase 097: Expedition Loadout Prep Pad
 * - Phase 100: Post-Campaign Deep-Space Jump Gate Monument
 */
export function MoonExpansionBatch20_3D({
  postCampaignCount = 0,
}: MoonExpansionBatch20Props) {
  const outerGateRef = useRef<THREE.Mesh | null>(null);
  const innerGateRef = useRef<THREE.Mesh | null>(null);

  useFrame((_, delta) => {
    if (outerGateRef.current) outerGateRef.current.rotation.z += delta * 0.45;
    if (innerGateRef.current) innerGateRef.current.rotation.z -= delta * 0.75;
  });

  return (
    <group name="moon-expansion-batch20">
      {/* Phase 097: Loadout Prep Pad */}
      <group position={[-12, 0, -44]} name="mission-loadout-pad">
        <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[2.6, 2.9, 0.5, 16]} />
          <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.55, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.0, 2.3, 20]} />
          <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.4} />
        </mesh>
      </group>

      {/* Phase 100: Post-Campaign Deep-Space Jump Gate */}
      <group position={[0, 6.5, 210]} name="post-campaign-jump-gate">
        <mesh ref={outerGateRef}>
          <torusGeometry args={[6.2, 0.35, 12, 36]} />
          <meshPhysicalMaterial
            color="#38BDF8"
            emissive="#0284C7"
            emissiveIntensity={1.2 + postCampaignCount * 0.5}
            clearcoat={1}
            roughness={0.12}
          />
        </mesh>
        <mesh ref={innerGateRef}>
          <torusGeometry args={[4.4, 0.22, 12, 32]} />
          <meshPhysicalMaterial
            color="#A855F7"
            emissive="#9333EA"
            emissiveIntensity={1.4}
            clearcoat={1}
            roughness={0.12}
          />
        </mesh>
      </group>
    </group>
  );
}
