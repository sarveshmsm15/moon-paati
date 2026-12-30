"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";

interface MoonExpansionBatch31Props {
  hqExpandedCount?: number;
  labUpgradeCount?: number;
  quartersThemeHex?: string;
  assembledCount?: number;
}

/**
 * Phases 151–155 3D Wildarion Space HQ Hub, Expandable Lab Wing,
 * Astronaut Quarters Habitat, Spacecraft Workshop Gantry & Material Refinery
 */
export function MoonExpansionBatch31_3D({
  hqExpandedCount = 1,
  labUpgradeCount = 0,
  quartersThemeHex = "#F59E0B",
  assembledCount = 0,
}: MoonExpansionBatch31Props) {
  const centrifugeRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (centrifugeRef.current && labUpgradeCount > 0) {
      centrifugeRef.current.rotation.y += delta * (0.6 + labUpgradeCount * 0.25);
    }
  });

  return (
    <group position={[-28, 0, -48]} name="moon-expansion-batch31-hq">
      {/* Phase 151: Wildarion Space HQ Central Hub */}
      <group name="wildarion-space-hq-hub">
        <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[4.8, 5.4, 0.5, 24]} />
          <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.35} />
        </mesh>
        <mesh position={[0, 2.1, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.8, 3.4, 3.2, 16]} />
          <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.3} />
        </mesh>
        <mesh position={[0, 3.85, 0]} castShadow>
          <sphereGeometry args={[2.6, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial
            color="#0F172A"
            metalness={0.3}
            roughness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.08}
          />
        </mesh>
        <mesh position={[0, 3.72, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.7, 0.09, 10, 32]} />
          <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={1.6} />
        </mesh>

        {/* Expanded HQ Wing Pods */}
        {Array.from({ length: Math.min(4, Math.max(1, hqExpandedCount)) }).map((_, i) => {
          const angle = (i * Math.PI) / 2 + Math.PI / 4;
          const x = Math.cos(angle) * 4.5;
          const z = Math.sin(angle) * 4.5;
          return (
            <group key={i} position={[x, 1.1, z]} rotation={[0, -angle, 0]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[2.1, 1.5, 1.8]} />
                <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.32} />
              </mesh>
              <mesh position={[0, 0.8, 0]}>
                <boxGeometry args={[1.6, 0.12, 1.3]} />
                <meshStandardMaterial color="#38BDF8" emissive="#0EA5E9" emissiveIntensity={1.2} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Phase 152: Expandable Research Lab Wing */}
      <group position={[9.5, 0, 2]} name="expandable-research-lab">
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <cylinderGeometry args={[2.6, 2.9, 0.4, 20]} />
          <meshStandardMaterial color="#0F172A" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.4, 0]} castShadow>
          <cylinderGeometry args={[1.9, 2.1, 2.0, 18]} />
          <meshPhysicalMaterial
            color="#38BDF8"
            metalness={0.15}
            roughness={0.1}
            transmission={0.55}
            transparent
            opacity={0.78}
            clearcoat={1}
          />
        </mesh>
        <mesh ref={centrifugeRef} position={[0, 2.65, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.45, 0.1, 10, 24]} />
          <meshStandardMaterial
            color={labUpgradeCount > 0 ? "#22D3EE" : "#64748B"}
            emissive={labUpgradeCount > 0 ? "#06B6D4" : "#000000"}
            emissiveIntensity={labUpgradeCount > 0 ? 1.8 : 0}
          />
        </mesh>
      </group>

      {/* Phase 153: Astronaut Quarters Habitat */}
      <group position={[-9.5, 0, 2.5]} name="astronaut-quarters-pod">
        <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 1.9, 2.8]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.45} roughness={0.4} />
        </mesh>
        <mesh position={[0, 2.05, 0]}>
          <boxGeometry args={[3.55, 0.16, 2.95]} />
          <meshStandardMaterial
            color={quartersThemeHex}
            emissive={quartersThemeHex}
            emissiveIntensity={1.4}
          />
        </mesh>
      </group>

      {/* Phases 154 & 155: Spacecraft Workshop & Material Refinery */}
      <group position={[0, 0, 10.5]} name="workshop-and-refinery">
        <mesh position={[-2.2, 1.5, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.0, 1.1, 2.8, 16]} />
          <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh position={[2.2, 1.5, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.0, 1.1, 2.8, 16]} />
          <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh position={[0, 2.95, 0]} castShadow>
          <boxGeometry args={[5.4, 0.3, 0.45]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.7} roughness={0.3} />
        </mesh>
        {assembledCount > 0 && (
          <mesh position={[0, 1.0, 0]} castShadow>
            <octahedronGeometry args={[0.75, 0]} />
            <meshPhysicalMaterial
              color="#FBBF24"
              metalness={0.9}
              roughness={0.15}
              clearcoat={1}
            />
          </mesh>
        )}
      </group>
    </group>
  );
}
