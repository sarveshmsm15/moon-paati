"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface MoonExpansionBatch28Props {
  droneDeployed?: boolean;
  personalInFlight?: boolean;
}

/**
 * Phases 136–140 3D Spacecraft & Drone Systems:
 * - Phase 136: Orbiting Scout Aerial Drone
 * - Phase 137: Starling Interceptor Personal Spacecraft
 * - Phase 138–139: Titan Cargo Freighter & Interplanetary Ring
 */
export function MoonExpansionBatch28_3D({
  droneDeployed = false,
  personalInFlight = false,
}: MoonExpansionBatch28Props) {
  const droneRef = useRef<THREE.Group | null>(null);
  const starlingRef = useRef<THREE.Group | null>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (droneRef.current && droneDeployed) {
      droneRef.current.position.x = Math.cos(t * 0.8) * 18;
      droneRef.current.position.z = Math.sin(t * 0.8) * 18;
      droneRef.current.position.y = 8.5 + Math.sin(t * 2.2) * 0.6;
      droneRef.current.rotation.y = -t * 0.8;
    }
    if (starlingRef.current) {
      const targetY = personalInFlight ? 6.5 + Math.sin(t * 1.6) * 0.4 : 1.1;
      starlingRef.current.position.y = THREE.MathUtils.lerp(starlingRef.current.position.y, targetY, delta * 2.5);
    }
  });

  return (
    <group name="moon-expansion-batch28">
      {/* Phase 136: Aerial Drone */}
      {droneDeployed && (
        <group ref={droneRef} position={[18, 8.5, 0]} name="aerial-scout-drone">
          <mesh castShadow>
            <boxGeometry args={[0.8, 0.25, 0.8]} />
            <meshStandardMaterial color="#F8FAFC" metalness={0.65} roughness={0.25} />
          </mesh>
          <mesh position={[0, -0.2, 0.35]}>
            <sphereGeometry args={[0.16, 10, 10]} />
            <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={2.0} />
          </mesh>
        </group>
      )}

      {/* Phase 137: Small Personal Spacecraft (Starling Interceptor) */}
      <group ref={starlingRef} position={[56, 1.1, -28]} name="starling-personal-craft">
        <mesh castShadow receiveShadow>
          <coneGeometry args={[1.2, 4.4, 8]} />
          <meshPhysicalMaterial color="#E2E8F0" metalness={0.75} roughness={0.2} clearcoat={1} />
        </mesh>
        <mesh position={[0, -0.4, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <boxGeometry args={[0.15, 5.2, 1.4]} />
          <meshStandardMaterial color="#0EA5E9" metalness={0.65} roughness={0.25} />
        </mesh>
        <mesh position={[0, -2.25, 0]}>
          <cylinderGeometry args={[0.45, 0.6, 0.3, 12]} />
          <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={2.2} />
        </mesh>
      </group>

      {/* Phase 138–139: Large Cargo Freighter & Interplanetary Ring */}
      <group position={[-56, 0, -32]} name="cargo-interplanetary-dock">
        <mesh position={[0, 2.2, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[2.2, 2.2, 9.5, 16]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[0, 2.2, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[3.4, 0.2, 10, 28]} />
          <meshStandardMaterial color="#F59E0B" emissive="#D97706" emissiveIntensity={1.2} />
        </mesh>
      </group>
    </group>
  );
}
