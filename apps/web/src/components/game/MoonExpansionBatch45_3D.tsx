"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import type { HoloScreenId } from "@moon-paati/game-core";

interface MoonExpansionBatch45Props {
  activeHoloScreen?: HoloScreenId;
  holoStoryClueCount?: number;
}

/**
 * Phases 221–225 3D Holographic Projector Table & Environmental Storytelling Salvage Crate
 */
export function MoonExpansionBatch45_3D({
  activeHoloScreen = "research-telemetry",
  holoStoryClueCount = 0,
}: MoonExpansionBatch45Props) {
  const holoRef = useRef<THREE.Mesh>(null);
  const holoColor =
    activeHoloScreen === "bharat-36-map"
      ? "#10B981"
      : activeHoloScreen === "mission-ops-feed"
        ? "#F59E0B"
        : "#38BDF8";

  useFrame((_, delta) => {
    if (holoRef.current) {
      holoRef.current.rotation.y += delta * 0.85;
    }
  });

  return (
    <group position={[-4, 0, -70]} name="moon-expansion-batch45-holo-story">
      {/* Phase 221: Holographic Projector Table */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.6, 1.9, 0.9, 18]} />
        <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh ref={holoRef} position={[0, 1.65, 0]} rotation={[Math.PI / 4, 0, 0]}>
        <torusGeometry args={[1.0, 0.08, 10, 24]} />
        <meshStandardMaterial color={holoColor} emissive={holoColor} emissiveIntensity={1.6} />
      </mesh>

      {/* Phase 222: Environmental Storytelling Salvage Crate */}
      <mesh position={[3.2, 0.45, 0]} rotation={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[1.1, 0.8, 0.9]} />
        <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.55} />
      </mesh>
      <mesh position={[3.2, 0.95, 0]}>
        <sphereGeometry args={[0.15, 10, 10]} />
        <meshStandardMaterial
          color={holoStoryClueCount > 0 ? "#10B981" : "#F59E0B"}
          emissive={holoStoryClueCount > 0 ? "#059669" : "#D97706"}
          emissiveIntensity={1.4}
        />
      </mesh>
    </group>
  );
}
