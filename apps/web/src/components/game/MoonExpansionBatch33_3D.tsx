"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";

interface MoonExpansionBatch33Props {
  suitTrimHex?: string;
  habitatCount?: number;
  oxygenDistributionActive?: boolean;
}

/**
 * Phases 161–165 3D Lunar Habitat Construction Domes, Oxygen Electrolysis Manifold & Suit Rack
 */
export function MoonExpansionBatch33_3D({
  suitTrimHex = "#F59E0B",
  habitatCount = 1,
  oxygenDistributionActive = true,
}: MoonExpansionBatch33Props) {
  const turbineRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (turbineRef.current && oxygenDistributionActive) {
      turbineRef.current.rotation.y += delta * 2.2;
    }
  });

  return (
    <group position={[-40, 0, -24]} name="moon-expansion-batch33-habitat">
      {/* Phase 164: Lunar Habitat Construction Domes */}
      {Array.from({ length: Math.min(3, Math.max(1, habitatCount)) }).map((_, idx) => (
        <group key={idx} position={[idx * 5.2, 0, (idx % 2) * 3.5]} name={`lunar-habitat-dome-${idx}`}>
          <mesh position={[0, 0.2, 0]} receiveShadow>
            <cylinderGeometry args={[2.5, 2.8, 0.4, 20]} />
            <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
            <sphereGeometry args={[2.25, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshPhysicalMaterial
              color="#E2E8F0"
              metalness={0.35}
              roughness={0.22}
              clearcoat={0.85}
              clearcoatRoughness={0.12}
            />
          </mesh>
          <mesh position={[0, 0.46, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.28, 0.07, 8, 28]} />
            <meshStandardMaterial color={suitTrimHex} emissive={suitTrimHex} emissiveIntensity={1.2} />
          </mesh>
        </group>
      ))}

      {/* Phase 165: Oxygen Electrolysis & Distribution Manifold */}
      <group position={[-4.8, 0, 4.5]} name="oxygen-production-manifold">
        <mesh position={[-0.9, 1.35, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.65, 0.7, 2.5, 16]} />
          <meshStandardMaterial color="#0EA5E9" metalness={0.55} roughness={0.25} />
        </mesh>
        <mesh position={[0.9, 1.35, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.65, 0.7, 2.5, 16]} />
          <meshStandardMaterial color="#0EA5E9" metalness={0.55} roughness={0.25} />
        </mesh>
        <mesh ref={turbineRef} position={[0, 2.75, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.85, 0.09, 8, 20]} />
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#0284C7"
            emissiveIntensity={oxygenDistributionActive ? 1.7 : 0.3}
          />
        </mesh>
      </group>
    </group>
  );
}
