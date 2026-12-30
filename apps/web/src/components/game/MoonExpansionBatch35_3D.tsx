"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";

interface MoonExpansionBatch35Props {
  engineUpgradeCount?: number;
  securityActiveCount?: number;
  curatedExhibitCount?: number;
  unlockedMilestoneCount?: number;
}

/**
 * Phases 171–175 3D Discovery Exhibition Rotunda, Achievement Museum Obelisk & Security Perimeter Pylon
 */
export function MoonExpansionBatch35_3D({
  engineUpgradeCount = 0,
  securityActiveCount = 1,
  curatedExhibitCount = 1,
  unlockedMilestoneCount = 1,
}: MoonExpansionBatch35Props) {
  const radarRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (radarRef.current) {
      radarRef.current.rotation.y += delta * (0.8 + securityActiveCount * 0.4);
    }
  });

  return (
    <group position={[-16, 0, -56]} name="moon-expansion-batch35-museum-sec">
      {/* Phases 174 & 175: Discovery Exhibition & Achievement Museum Rotunda */}
      <group name="discovery-museum-rotunda">
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <cylinderGeometry args={[3.4, 3.8, 0.4, 24]} />
          <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.5, 0]} castShadow>
          <cylinderGeometry args={[0.5, 0.7, 2.4, 8]} />
          <meshPhysicalMaterial
            color="#FBBF24"
            metalness={0.85}
            roughness={0.18}
            clearcoat={1}
            emissive="#D97706"
            emissiveIntensity={0.35 + unlockedMilestoneCount * 0.2}
          />
        </mesh>
        <mesh position={[0, 1.6, 0]}>
          <cylinderGeometry args={[2.1, 2.1, 2.6, 20, 1, true]} />
          <meshPhysicalMaterial
            color="#E0F2FE"
            metalness={0.1}
            roughness={0.08}
            transmission={0.65}
            transparent
            opacity={0.45}
            clearcoat={1}
          />
        </mesh>
        {Array.from({ length: Math.min(3, curatedExhibitCount) }).map((_, idx) => {
          const angle = (idx * Math.PI * 2) / 3;
          return (
            <mesh
              key={idx}
              position={[Math.cos(angle) * 1.4, 1.0, Math.sin(angle) * 1.4]}
              castShadow
            >
              <octahedronGeometry args={[0.32, 0]} />
              <meshStandardMaterial color="#38BDF8" emissive="#0EA5E9" emissiveIntensity={1.5} />
            </mesh>
          );
        })}
      </group>

      {/* Phases 171–173: Engine Calibration Stand & Base Security Pylon */}
      <group position={[6.5, 0, 1.5]} name="security-and-engine-pylon">
        <mesh position={[0, 1.6, 0]} castShadow>
          <cylinderGeometry args={[0.35, 0.55, 3.0, 12]} />
          <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh ref={radarRef} position={[0, 3.25, 0]}>
          <boxGeometry args={[1.6, 0.25, 0.35]} />
          <meshStandardMaterial
            color={securityActiveCount > 1 ? "#10B981" : "#F59E0B"}
            emissive={securityActiveCount > 1 ? "#059669" : "#D97706"}
            emissiveIntensity={1.6}
          />
        </mesh>
        <mesh position={[0, 0.8, 1.6]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.65, 0.08, 8, 20]} />
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#0284C7"
            emissiveIntensity={0.8 + engineUpgradeCount * 0.4}
          />
        </mesh>
      </group>
    </group>
  );
}
