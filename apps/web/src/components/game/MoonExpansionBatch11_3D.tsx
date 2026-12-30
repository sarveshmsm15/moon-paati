"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  ALIEN_SPECIES_CATALOG,
  ALIEN_TERRITORIES,
  ALIEN_TRACK_CLUES,
} from "@moon-paati/game-core";

interface MoonExpansionBatch11Props {
  pacifiedTerritoryIds?: string[];
  bossStage?: 1 | 2 | 3;
  bossDefeated?: boolean;
  scannedTrackIds?: string[];
}

/**
 * Phases 051–055 3D Alien & Combat Systems:
 * - Phase 051: Distinct Alien Species Silhouettes (Stalker, Golem, Glider)
 * - Phase 052: Alien Territory Perimeters & Organic Nest Mounds
 * - Phase 053: Multi-Stage Cryo-Matriarch Boss Arena
 * - Phase 054: Stealth Cover Pylons & Sweeping Patrol Sensor Cone
 * - Phase 055: Glowing Alien Track & Regolith Clue Trails
 */
export function MoonExpansionBatch11_3D({
  pacifiedTerritoryIds = [],
  bossStage = 1,
  bossDefeated = false,
  scannedTrackIds = [],
}: MoonExpansionBatch11Props) {
  const speciesRefs = useRef<Array<THREE.Group | null>>([]);
  const bossShieldRef = useRef<THREE.Group | null>(null);
  const bossCoreRef = useRef<THREE.Mesh | null>(null);
  const sensorConeRef = useRef<THREE.Group | null>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    speciesRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      if (idx === 2) {
        // Void Manta Glider hovers and banks smoothly
        grp.position.y = 4.2 + Math.sin(t * 1.8) * 0.7;
        grp.rotation.z = Math.sin(t * 1.4) * 0.18;
      } else {
        grp.rotation.y = Math.sin(t * 0.7 + idx) * 0.4;
      }
    });
    if (bossShieldRef.current && !bossDefeated) {
      bossShieldRef.current.rotation.y += delta * (bossStage === 1 ? 1.1 : 2.2);
    }
    if (bossCoreRef.current && !bossDefeated) {
      const pulse = 1 + Math.sin(t * 4.0) * (bossStage === 3 ? 0.22 : 0.08);
      bossCoreRef.current.scale.set(pulse, pulse, pulse);
    }
    if (sensorConeRef.current) {
      sensorConeRef.current.rotation.y = Math.sin(t * 0.85) * 0.9;
    }
  });

  return (
    <group name="moon-expansion-batch11">
      {/* Phase 051: Distinct Alien Species Silhouettes */}
      {ALIEN_SPECIES_CATALOG.map((sp, idx) => (
        <group
          key={sp.id}
          position={sp.pos}
          ref={(el) => {
            speciesRefs.current[idx] = el;
          }}
          name={`alien-species-${sp.id}`}
        >
          {sp.silhouette === "Quadruped Stalker" && (
            <group>
              <mesh position={[0, 1.4, 0]} castShadow>
                <capsuleGeometry args={[0.45, 1.4, 8, 12]} />
                <meshPhysicalMaterial
                  color="#0F172A"
                  roughness={0.25}
                  metalness={0.35}
                  clearcoat={0.85}
                />
              </mesh>
              <mesh position={[0, 2.05, 0.75]}>
                <coneGeometry args={[0.32, 0.9, 6]} />
                <meshStandardMaterial color={sp.colorHex} emissive={sp.colorHex} emissiveIntensity={1.8} />
              </mesh>
              {[
                [-0.65, 0.65, 0.55],
                [0.65, 0.65, 0.55],
                [-0.65, 0.65, -0.55],
                [0.65, 0.65, -0.55],
              ].map(([lx, ly, lz], lIdx) => (
                <mesh key={lIdx} position={[lx, ly, lz]} rotation={[0, 0, lx > 0 ? -0.3 : 0.3]} castShadow>
                  <cylinderGeometry args={[0.08, 0.04, 1.4, 6]} />
                  <meshStandardMaterial color="#1E293B" metalness={0.5} roughness={0.4} />
                </mesh>
              ))}
            </group>
          )}

          {sp.silhouette === "Armored Golem" && (
            <group>
              <mesh position={[0, 2.1, 0]} castShadow receiveShadow>
                <dodecahedronGeometry args={[1.45, 0]} />
                <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.75} />
              </mesh>
              <mesh position={[0, 2.1, 0.9]}>
                <octahedronGeometry args={[0.55, 0]} />
                <meshStandardMaterial color={sp.colorHex} emissive={sp.colorHex} emissiveIntensity={2.2} />
              </mesh>
              {[-1.55, 1.55].map((sx) => (
                <mesh key={sx} position={[sx, 2.4, 0]} castShadow>
                  <boxGeometry args={[0.9, 1.5, 1.1]} />
                  <meshStandardMaterial color="#1E293B" metalness={0.65} roughness={0.6} />
                </mesh>
              ))}
            </group>
          )}

          {sp.silhouette === "Winged Glider" && (
            <group position={[0, 4.2, 0]}>
              <mesh castShadow>
                <coneGeometry args={[0.65, 2.4, 8]} />
                <meshPhysicalMaterial color="#1E1B4B" clearcoat={1} roughness={0.18} />
              </mesh>
              {[-1.6, 1.6].map((wx) => (
                <mesh key={wx} position={[wx, 0, 0]} rotation={[0.2, 0, wx > 0 ? -0.2 : 0.2]} castShadow>
                  <boxGeometry args={[2.6, 0.08, 1.4]} />
                  <meshPhysicalMaterial
                    color={sp.colorHex}
                    emissive={sp.colorHex}
                    emissiveIntensity={0.45}
                    clearcoat={0.9}
                    roughness={0.2}
                  />
                </mesh>
              ))}
            </group>
          )}
        </group>
      ))}

      {/* Phase 052: Alien Territory Perimeters & Nest Mounds */}
      {ALIEN_TERRITORIES.map((terr) => {
        const pacified = pacifiedTerritoryIds.includes(terr.id);
        const ringColor = pacified ? "#10B981" : "#EF4444";
        return (
          <group key={terr.id} position={terr.pos} name={`alien-territory-${terr.id}`}>
            <mesh position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[terr.radiusMeters - 0.5, terr.radiusMeters, 36]} />
              <meshStandardMaterial
                color={ringColor}
                emissive={ringColor}
                emissiveIntensity={1.1}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
              <coneGeometry args={[3.4, 2.6, 10]} />
              <meshStandardMaterial color="#1E293B" roughness={0.8} metalness={0.25} />
            </mesh>
          </group>
        );
      })}

      {/* Phase 053: Multi-Stage Cryo-Matriarch Boss Arena */}
      <group position={[0, 0, 185]} name="alien-boss-arena">
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <cylinderGeometry args={[14, 15, 0.4, 32]} />
          <meshStandardMaterial color="#1E1B4B" metalness={0.6} roughness={0.45} />
        </mesh>
        {!bossDefeated && (
          <group position={[0, 3.8, 0]}>
            <mesh ref={bossCoreRef} castShadow>
              <octahedronGeometry args={[1.9, 1]} />
              <meshPhysicalMaterial
                color={bossStage === 3 ? "#EF4444" : bossStage === 2 ? "#F59E0B" : "#38BDF8"}
                emissive={bossStage === 3 ? "#EF4444" : bossStage === 2 ? "#F59E0B" : "#0EA5E9"}
                emissiveIntensity={1.6}
                clearcoat={1}
                roughness={0.12}
              />
            </mesh>
            <group ref={bossShieldRef}>
              {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, i) => (
                <mesh
                  key={i}
                  position={[Math.cos(ang) * 3.8, 0, Math.sin(ang) * 3.8]}
                  rotation={[0, -ang, 0]}
                  castShadow
                >
                  <boxGeometry args={[0.4, 3.2, 2.1]} />
                  <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.25} />
                </mesh>
              ))}
            </group>
          </group>
        )}
      </group>

      {/* Phase 054: Stealth Cover Pylons & Patrol Sensor Cone */}
      <group position={[22, 0, 82]} name="stealth-cover-outpost">
        {[-3.5, 3.5].map((cx) => (
          <mesh key={cx} position={[cx, 1.3, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.8, 2.6, 0.9]} />
            <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.4} />
          </mesh>
        ))}
        <group ref={sensorConeRef} position={[0, 3.2, -3.2]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -1.2, 3.2]}>
            <coneGeometry args={[2.6, 6.4, 16, 1, true]} />
            <meshStandardMaterial
              color="#F59E0B"
              emissive="#F59E0B"
              emissiveIntensity={0.6}
              transparent
              opacity={0.25}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      </group>

      {/* Phase 055: Glowing Alien Track Clues */}
      {ALIEN_TRACK_CLUES.map((clue) => {
        const scanned = scannedTrackIds.includes(clue.id);
        return (
          <group key={clue.id} position={clue.pos} name={`alien-track-${clue.id}`}>
            {[-1.2, 0, 1.2].map((stepZ, i) => (
              <mesh key={i} position={[i % 2 === 0 ? -0.35 : 0.35, 0.08, stepZ]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.35, 8]} />
                <meshStandardMaterial
                  color={scanned ? "#10B981" : "#38BDF8"}
                  emissive={scanned ? "#10B981" : "#38BDF8"}
                  emissiveIntensity={1.8}
                />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}
