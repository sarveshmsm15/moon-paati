"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  BASE_DEFENSE_EMPLACEMENTS,
  CAMOUFLAGED_ALIENS,
  HOSTILE_PATROL_SQUADS,
  RESEARCHER_RESCUES,
} from "@moon-paati/game-core";

interface MoonExpansionBatch12Props {
  neutralizedPatrolIds?: string[];
  revealedCamoIds?: string[];
  reinforcedDefenseIds?: string[];
  rescuedResearcherIds?: string[];
  invasionActive?: boolean;
}

/**
 * Phases 056–060 3D Combat, Defense & Rescue Systems:
 * - Phase 056: Animated Patrolling Alien Squads
 * - Phase 057: Camouflaged MeshPhysicalMaterial Stalkers (transmissive shimmer -> revealed)
 * - Phase 058: Base Defense Pulse Turrets & Shield Pylons
 * - Phase 059: Researcher Rescue Pods & Distress Beacons
 * - Phase 060: Temporary Alien Invasion Rift Spires
 */
export function MoonExpansionBatch12_3D({
  neutralizedPatrolIds = [],
  revealedCamoIds = [],
  reinforcedDefenseIds = [],
  rescuedResearcherIds = [],
  invasionActive = false,
}: MoonExpansionBatch12Props) {
  const patrolRefs = useRef<Array<THREE.Group | null>>([]);
  const turretRefs = useRef<Array<THREE.Group | null>>([]);
  const riftRingRef = useRef<THREE.Mesh | null>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    patrolRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const squad = HOSTILE_PATROL_SQUADS[idx];
      if (!squad) return;
      const neutralized = neutralizedPatrolIds.includes(squad.id);
      if (!neutralized) {
        const ang = t * 0.45 + idx * 2.1;
        grp.position.x = squad.pos[0] + Math.cos(ang) * (squad.patrolRadius * 0.45);
        grp.position.z = squad.pos[2] + Math.sin(ang) * (squad.patrolRadius * 0.45);
        grp.rotation.y = -ang;
      }
    });
    turretRefs.current.forEach((tur, idx) => {
      if (tur) {
        tur.rotation.y = Math.sin(t * 0.75 + idx) * 1.1;
      }
    });
    if (riftRingRef.current && invasionActive) {
      riftRingRef.current.rotation.z += delta * 1.9;
    }
  });

  return (
    <group name="moon-expansion-batch12">
      {/* Phase 056: Hostile Alien Patrol Squads */}
      {HOSTILE_PATROL_SQUADS.map((squad, idx) => {
        const neutralized = neutralizedPatrolIds.includes(squad.id);
        return (
          <group
            key={squad.id}
            position={squad.pos}
            ref={(el) => {
              patrolRefs.current[idx] = el;
            }}
            name={`patrol-squad-${squad.id}`}
          >
            <mesh position={[0, 1.8, 0]} castShadow>
              <octahedronGeometry args={[0.9, 0]} />
              <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.28} />
            </mesh>
            <mesh position={[0, 1.8, 0.72]}>
              <sphereGeometry args={[0.25, 10, 10]} />
              <meshStandardMaterial
                color={neutralized ? "#10B981" : "#F59E0B"}
                emissive={neutralized ? "#10B981" : "#F59E0B"}
                emissiveIntensity={2.0}
              />
            </mesh>
          </group>
        );
      })}

      {/* Phase 057: Camouflaged Aliens */}
      {CAMOUFLAGED_ALIENS.map((camo) => {
        const revealed = revealedCamoIds.includes(camo.id);
        return (
          <group key={camo.id} position={camo.pos} name={`camo-alien-${camo.id}`}>
            <mesh position={[0, 1.4, 0]} castShadow>
              <capsuleGeometry args={[0.55, 1.3, 8, 12]} />
              <meshPhysicalMaterial
                color={revealed ? "#C084FC" : "#94A3B8"}
                emissive={revealed ? "#A855F7" : "#000000"}
                emissiveIntensity={revealed ? 1.2 : 0}
                roughness={0.18}
                clearcoat={0.9}
                transmission={revealed ? 0.1 : 0.65}
                thickness={0.7}
              />
            </mesh>
          </group>
        );
      })}

      {/* Phase 058: Base Defense Emplacements */}
      {BASE_DEFENSE_EMPLACEMENTS.map((def, idx) => {
        const reinforced = reinforcedDefenseIds.includes(def.id);
        return (
          <group key={def.id} position={def.pos} name={`base-defense-${def.id}`}>
            <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[1.4, 1.8, 1.2, 12]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
            </mesh>
            <group
              ref={(el) => {
                turretRefs.current[idx] = el;
              }}
              position={[0, 1.5, 0]}
            >
              <mesh castShadow>
                <boxGeometry args={[1.1, 0.7, 1.4]} />
                <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.25} />
              </mesh>
              <mesh position={[-0.25, 0.05, 0.95]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.09, 0.09, 1.2, 8]} />
                <meshStandardMaterial color="#0F172A" metalness={0.9} roughness={0.2} />
              </mesh>
              <mesh position={[0.25, 0.05, 0.95]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.09, 0.09, 1.2, 8]} />
                <meshStandardMaterial color="#0F172A" metalness={0.9} roughness={0.2} />
              </mesh>
              <mesh position={[0, 0.55, 0]}>
                <sphereGeometry args={[0.18, 10, 10]} />
                <meshStandardMaterial
                  color={reinforced ? "#10B981" : "#38BDF8"}
                  emissive={reinforced ? "#10B981" : "#38BDF8"}
                  emissiveIntensity={2.2}
                />
              </mesh>
            </group>
          </group>
        );
      })}

      {/* Phase 059: Researcher Rescue Pods */}
      {RESEARCHER_RESCUES.map((r) => {
        const rescued = rescuedResearcherIds.includes(r.id);
        return (
          <group key={r.id} position={r.pos} name={`rescue-pod-${r.id}`}>
            <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[1.2, 1.35, 2.2, 14]} />
              <meshStandardMaterial color="#F8FAFC" metalness={0.45} roughness={0.35} />
            </mesh>
            <mesh position={[0, 2.45, 0]}>
              <sphereGeometry args={[0.26, 10, 10]} />
              <meshStandardMaterial
                color={rescued ? "#10B981" : "#F59E0B"}
                emissive={rescued ? "#10B981" : "#F59E0B"}
                emissiveIntensity={2.4}
              />
            </mesh>
          </group>
        );
      })}

      {/* Phase 060: Temporary Alien Invasion Rift */}
      {invasionActive && (
        <group position={[0, 14, -72]} name="alien-invasion-rift">
          <mesh ref={riftRingRef}>
            <torusGeometry args={[8.5, 0.45, 12, 36]} />
            <meshStandardMaterial
              color="#EF4444"
              emissive="#DC2626"
              emissiveIntensity={2.6}
              roughness={0.2}
            />
          </mesh>
          <pointLight position={[0, 0, 0]} color="#EF4444" intensity={6} distance={45} />
        </group>
      )}
    </group>
  );
}
