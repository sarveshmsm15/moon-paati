"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  ALIEN_GLYPH_TABLETS,
  ALIEN_NEST_SITES,
  ALIEN_TECH_ARTIFACTS,
  PEACEFUL_ALIEN_SPECIES,
  type EnemyAwarenessLevel,
} from "@moon-paati/game-core";

interface MoonExpansionBatch13Props {
  investigatedNestIds?: string[];
  decodedGlyphIds?: string[];
  collectedTechIds?: string[];
  enemyAwareness?: EnemyAwarenessLevel;
}

const AWARENESS_COLORS: Record<EnemyAwarenessLevel, string> = {
  Unaware: "#64748B",
  Suspicious: "#FACC15",
  Investigating: "#F97316",
  "Tactical Alert": "#EF4444",
};

/**
 * Phases 061–065 3D Xenobiology & AI Systems:
 * - Phase 061: Organic Alien Nest Domes & Spore Sacs
 * - Phase 062: Peaceful Lumina Jelly Floaters & Grazers
 * - Phase 063: Ancient Basalt Glyph Tablets
 * - Phase 064: Floating Alien Tech Pedestals
 * - Phase 065: Tactical AI Awareness Telemetry Beacon
 */
export function MoonExpansionBatch13_3D({
  investigatedNestIds = [],
  decodedGlyphIds = [],
  collectedTechIds = [],
  enemyAwareness = "Unaware",
}: MoonExpansionBatch13Props) {
  const peacefulRefs = useRef<Array<THREE.Group | null>>([]);
  const techRefs = useRef<Array<THREE.Mesh | null>>([]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    peacefulRefs.current.forEach((grp, idx) => {
      if (grp) {
        grp.position.y = idx === 0 ? 3.2 + Math.sin(t * 1.4) * 0.6 : 0.9 + Math.sin(t * 1.1) * 0.12;
        grp.rotation.y += delta * 0.35;
      }
    });
    techRefs.current.forEach((mesh, idx) => {
      if (mesh) {
        mesh.rotation.y += delta * 1.6;
        mesh.position.y = 2.2 + Math.sin(t * 2.0 + idx) * 0.25;
      }
    });
  });

  const awarenessColor = AWARENESS_COLORS[enemyAwareness];

  return (
    <group name="moon-expansion-batch13">
      {/* Phase 061: Alien Nest Sites */}
      {ALIEN_NEST_SITES.map((nest) => {
        const investigated = investigatedNestIds.includes(nest.id);
        return (
          <group key={nest.id} position={nest.pos} name={`alien-nest-${nest.id}`}>
            <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
              <sphereGeometry args={[3.6, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
              <meshStandardMaterial color="#1E293B" roughness={0.82} metalness={0.2} />
            </mesh>
            {[
              [-1.4, 1.1, 1.5],
              [1.6, 0.9, 1.2],
              [0, 1.5, -1.6],
            ].map(([sx, sy, sz], idx) => (
              <mesh key={idx} position={[sx, sy, sz]}>
                <sphereGeometry args={[0.55, 12, 10]} />
                <meshPhysicalMaterial
                  color={investigated ? "#10B981" : "#F59E0B"}
                  emissive={investigated ? "#10B981" : "#F59E0B"}
                  emissiveIntensity={0.8}
                  clearcoat={0.85}
                  roughness={0.18}
                  transmission={0.2}
                />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* Phase 062: Peaceful Alien Species */}
      {PEACEFUL_ALIEN_SPECIES.map((sp, idx) => (
        <group
          key={sp.id}
          position={sp.pos}
          ref={(el) => {
            peacefulRefs.current[idx] = el;
          }}
          name={`peaceful-alien-${sp.id}`}
        >
          <mesh castShadow>
            <sphereGeometry args={[0.85, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
            <meshPhysicalMaterial
              color={sp.colorHex}
              emissive={sp.colorHex}
              emissiveIntensity={0.75}
              clearcoat={1}
              roughness={0.15}
              transmission={0.35}
            />
          </mesh>
          <pointLight position={[0, 0.4, 0]} color={sp.colorHex} intensity={2.0} distance={10} />
        </group>
      ))}

      {/* Phase 063: Alien Glyph Tablets */}
      {ALIEN_GLYPH_TABLETS.map((gly) => {
        const decoded = decodedGlyphIds.includes(gly.id);
        return (
          <group key={gly.id} position={gly.pos} name={`alien-glyph-${gly.id}`}>
            <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.4, 3.0, 0.45]} />
              <meshStandardMaterial color="#0F172A" metalness={0.7} roughness={0.35} />
            </mesh>
            <mesh position={[0, 1.7, 0.25]}>
              <octahedronGeometry args={[0.42, 0]} />
              <meshStandardMaterial
                color={decoded ? "#10B981" : "#38BDF8"}
                emissive={decoded ? "#10B981" : "#38BDF8"}
                emissiveIntensity={2.0}
              />
            </mesh>
          </group>
        );
      })}

      {/* Phase 064: Alien Tech Artifacts */}
      {ALIEN_TECH_ARTIFACTS.map((tech, idx) => {
        const collected = collectedTechIds.includes(tech.id);
        return (
          <group key={tech.id} position={tech.pos} name={`alien-tech-${tech.id}`}>
            <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[1.2, 1.5, 1.0, 12]} />
              <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.3} />
            </mesh>
            {!collected && (
              <mesh
                ref={(el) => {
                  techRefs.current[idx] = el;
                }}
                position={[0, 2.2, 0]}
                castShadow
              >
                <icosahedronGeometry args={[0.65, 0]} />
                <meshPhysicalMaterial
                  color="#38BDF8"
                  emissive="#0EA5E9"
                  emissiveIntensity={1.4}
                  clearcoat={1}
                  roughness={0.1}
                />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Phase 065: AI Awareness Telemetry Beacon */}
      <group position={[0, 6.5, 92]} name="enemy-awareness-beacon">
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.2, 0.14, 10, 28]} />
          <meshStandardMaterial
            color={awarenessColor}
            emissive={awarenessColor}
            emissiveIntensity={1.8}
          />
        </mesh>
      </group>
    </group>
  );
}
