"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  NON_LETHAL_TOOLS,
  OXYGEN_SURVIVAL_MISSIONS,
  type EcosystemBalanceState,
} from "@moon-paati/game-core";

interface MoonExpansionBatch15Props {
  capturedSpecimenIds?: string[];
  completedO2MissionIds?: string[];
  ecosystemState?: EcosystemBalanceState;
}

const ECO_COLORS: Record<EcosystemBalanceState, string> = {
  Balanced: "#10B981",
  "Hostile Surge": "#F59E0B",
  "Symbiotic Bloom": "#2DD4BF",
};

/**
 * Phases 071–075 3D Research, Survival & Lore Systems:
 * - Phase 071: Translucent Stasis Bio-Containment Pods
 * - Phase 072–073: Oxygen-Restricted Route Beacons
 * - Phase 074: Ancient Alien Civilisation Archive Stele
 * - Phase 075: Ecosystem Simulation Bio-Spire
 */
export function MoonExpansionBatch15_3D({
  capturedSpecimenIds = [],
  completedO2MissionIds = [],
  ecosystemState = "Balanced",
}: MoonExpansionBatch15Props) {
  const astrolabeRef = useRef<THREE.Mesh | null>(null);

  useFrame((_, delta) => {
    if (astrolabeRef.current) {
      astrolabeRef.current.rotation.y += delta * 0.75;
    }
  });

  const ecoColor = ECO_COLORS[ecosystemState];

  return (
    <group name="moon-expansion-batch15">
      {/* Phase 071: Stasis Bio-Containment Pods */}
      {NON_LETHAL_TOOLS.map((tool) => {
        const captured = capturedSpecimenIds.includes(tool.id);
        return (
          <group key={tool.id} position={tool.pos} name={`stasis-pod-${tool.id}`}>
            <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
              <cylinderGeometry args={[1.2, 1.4, 0.5, 16]} />
              <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.3} />
            </mesh>
            <mesh position={[0, 1.5, 0]}>
              <cylinderGeometry args={[0.9, 0.9, 2.0, 16]} />
              <meshPhysicalMaterial
                color="#BAE6FD"
                roughness={0.08}
                clearcoat={1}
                transmission={0.45}
                thickness={0.5}
              />
            </mesh>
            <mesh position={[0, 1.5, 0]}>
              <octahedronGeometry args={[0.42, 0]} />
              <meshStandardMaterial
                color={captured ? "#2DD4BF" : "#64748B"}
                emissive={captured ? "#2DD4BF" : "#000000"}
                emissiveIntensity={captured ? 1.8 : 0}
              />
            </mesh>
          </group>
        );
      })}

      {/* Phase 073: Oxygen-Restricted Route Beacons */}
      {OXYGEN_SURVIVAL_MISSIONS.map((m) => {
        const done = completedO2MissionIds.includes(m.id);
        return (
          <group key={m.id} position={m.pos} name={`o2-route-${m.id}`}>
            <mesh position={[0, 1.2, 0]} castShadow>
              <cylinderGeometry args={[0.2, 0.35, 2.4, 10]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, 2.6, 0]}>
              <sphereGeometry args={[0.32, 12, 12]} />
              <meshStandardMaterial
                color={done ? "#10B981" : "#38BDF8"}
                emissive={done ? "#10B981" : "#38BDF8"}
                emissiveIntensity={2.0}
              />
            </mesh>
          </group>
        );
      })}

      {/* Phase 074–075: Alien Civilisation Archive Stele & Ecosystem Spire */}
      <group position={[0, 0, -168]} name="alien-civilisation-stele">
        <mesh position={[0, 2.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 4.8, 0.9]} />
          <meshStandardMaterial color="#0F172A" metalness={0.82} roughness={0.22} />
        </mesh>
        <mesh ref={astrolabeRef} position={[0, 5.6, 0]}>
          <torusGeometry args={[1.6, 0.14, 10, 28]} />
          <meshStandardMaterial color={ecoColor} emissive={ecoColor} emissiveIntensity={1.8} />
        </mesh>
      </group>
    </group>
  );
}
