"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";

interface MoonExpansionBatch36Props {
  expeditionCount?: number;
  bossEngagedCount?: number;
  scienceEventCount?: number;
}

/**
 * Phases 176–180 3D Cooperative Expedition Uplink Dish, Science Event Beacon & Scaled Boss Marker
 */
export function MoonExpansionBatch36_3D({
  expeditionCount = 0,
  bossEngagedCount = 0,
  scienceEventCount = 0,
}: MoonExpansionBatch36Props) {
  const beaconRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (beaconRef.current) {
      beaconRef.current.rotation.y += delta * (0.9 + scienceEventCount * 0.4);
    }
  });

  return (
    <group position={[46, 0, -40]} name="moon-expansion-batch36-expedition-uplink">
      {/* Phase 176 & 180: Expedition Telemetry Dish & Science Beacon */}
      <mesh position={[0, 0.25, 0]} receiveShadow>
        <cylinderGeometry args={[2.2, 2.5, 0.5, 18]} />
        <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.32} />
      </mesh>
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.35, 0.5, 2.2, 12]} />
        <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.28} />
      </mesh>
      <mesh position={[0, 2.65, 0]} rotation={[Math.PI / 4, 0, 0]} castShadow>
        <sphereGeometry args={[1.4, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2.6]} />
        <meshPhysicalMaterial color="#E2E8F0" metalness={0.5} roughness={0.22} clearcoat={0.8} />
      </mesh>
      <mesh ref={beaconRef} position={[0, 3.3, 0]}>
        <octahedronGeometry args={[0.38, 0]} />
        <meshStandardMaterial
          color={expeditionCount > 0 ? "#22D3EE" : "#38BDF8"}
          emissive="#0EA5E9"
          emissiveIntensity={1.5 + scienceEventCount * 0.35}
        />
      </mesh>

      {/* Phase 177: Scaled Boss Encounter Warning Monolith */}
      <group position={[-4.5, 0, 2.5]} name="boss-scale-monolith">
        <mesh position={[0, 1.2, 0]} castShadow>
          <boxGeometry args={[0.9, 2.4, 0.9]} />
          <meshStandardMaterial color="#0F172A" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 2.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.7, 0.07, 8, 20]} />
          <meshStandardMaterial
            color={bossEngagedCount > 0 ? "#F43F5E" : "#F59E0B"}
            emissive={bossEngagedCount > 0 ? "#E11D48" : "#D97706"}
            emissiveIntensity={1.6}
          />
        </mesh>
      </group>
    </group>
  );
}
