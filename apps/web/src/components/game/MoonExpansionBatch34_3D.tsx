"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";

interface MoonExpansionBatch34Props {
  batteryKwh?: number;
  harvestedFoodUnits?: number;
}

/**
 * Phases 166–170 3D Solar Power Station, Water Cistern, Greenhouse Dome & Robotic Worker
 */
export function MoonExpansionBatch34_3D({
  batteryKwh = 120,
  harvestedFoodUnits = 4,
}: MoonExpansionBatch34Props) {
  const botRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (botRef.current) {
      botRef.current.position.x = Math.sin(state.clock.elapsedTime * 0.7) * 3.5;
    }
  });

  return (
    <group position={[18, 0, -56]} name="moon-expansion-batch34-utility">
      {/* Phase 166: Solar Power Station */}
      <group name="solar-power-station">
        <mesh position={[0, 1.3, 0]} castShadow>
          <cylinderGeometry args={[0.7, 0.9, 2.4, 14]} />
          <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[-3.1, 1.8, 0]} rotation={[0.4, 0, 0]} castShadow>
          <boxGeometry args={[4.4, 0.12, 2.2]} />
          <meshPhysicalMaterial color="#1D4ED8" metalness={0.6} roughness={0.15} clearcoat={1} />
        </mesh>
        <mesh position={[3.1, 1.8, 0]} rotation={[0.4, 0, 0]} castShadow>
          <boxGeometry args={[4.4, 0.12, 2.2]} />
          <meshPhysicalMaterial color="#1D4ED8" metalness={0.6} roughness={0.15} clearcoat={1} />
        </mesh>
        <mesh position={[0, 2.65, 0]}>
          <sphereGeometry args={[0.35, 12, 12]} />
          <meshStandardMaterial
            color={batteryKwh > 140 ? "#34D399" : "#FBBF24"}
            emissive={batteryKwh > 140 ? "#10B981" : "#F59E0B"}
            emissiveIntensity={1.6}
          />
        </mesh>
      </group>

      {/* Phases 167 & 168: Water Purification Cistern & Food Greenhouse */}
      <group position={[8, 0, 2]} name="water-and-greenhouse">
        <mesh position={[-2.6, 1.1, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.1, 1.15, 2.0, 16]} />
          <meshStandardMaterial color="#0284C7" metalness={0.65} roughness={0.25} />
        </mesh>
        <mesh position={[1.4, 0.2, 0]} receiveShadow>
          <cylinderGeometry args={[2.5, 2.8, 0.4, 20]} />
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[1.4, 0.4, 0]} castShadow>
          <sphereGeometry args={[2.3, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial
            color="#34D399"
            metalness={0.1}
            roughness={0.12}
            transmission={0.55}
            transparent
            opacity={0.75}
            clearcoat={1}
          />
        </mesh>
        {harvestedFoodUnits > 0 && (
          <mesh position={[1.4, 0.7, 0]}>
            <boxGeometry args={[2.2, 0.3, 1.6]} />
            <meshStandardMaterial color="#10B981" emissive="#059669" emissiveIntensity={1.1} />
          </mesh>
        )}
      </group>

      {/* Phase 169: Automated Robotic Worker */}
      <group ref={botRef} position={[0, 0.45, 4.5]} name="robotic-utility-worker">
        <mesh castShadow>
          <boxGeometry args={[1.1, 0.55, 1.4]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <sphereGeometry args={[0.16, 10, 10]} />
          <meshStandardMaterial color="#38BDF8" emissive="#0EA5E9" emissiveIntensity={1.8} />
        </mesh>
      </group>
    </group>
  );
}
