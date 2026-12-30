"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  MOON_MINING_SITES,
  RARE_LUNAR_CRYSTALS,
  WATER_ICE_DEPOSITS,
} from "@moon-paati/game-core";

interface MoonExpansionBatch8Props {
  meteorShowerActive?: boolean;
}

const METEOR_COUNT = 14;

/**
 * Phases 036–040 3D Lunar Systems:
 * - Phase 036: Wildarion Scout Mk-II PBR Lunar Rover
 * - Phase 037: Animated 3D Mining Drill Rigs
 * - Phase 038: Clearcoat MeshPhysicalMaterial Rare Crystal Clusters
 * - Phase 039: Translucent Cryo-Ice Veins
 * - Phase 040: InstancedMesh Meteor Shower Streaks
 */
export function MoonExpansionBatch8_3D({ meteorShowerActive = false }: MoonExpansionBatch8Props) {
  const drillRefs = useRef<Array<THREE.Group | null>>([]);
  const crystalRefs = useRef<Array<THREE.Group | null>>([]);
  const meteorMeshRef = useRef<THREE.InstancedMesh | null>(null);

  const meteorSeeds = useMemo(
    () =>
      Array.from({ length: METEOR_COUNT }, (_, i) => ({
        x: ((i * 53) % 240) - 120,
        z: ((i * 79) % 240) - 120,
        speed: 22 + (i % 5) * 6,
        phase: (i * 1.37) % 10,
      })),
    []
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    for (const drill of drillRefs.current) {
      if (drill) {
        drill.rotation.y += delta * 3.8;
      }
    }
    crystalRefs.current.forEach((grp, idx) => {
      if (grp) {
        grp.rotation.y = t * 0.25 + idx * 0.8;
      }
    });

    if (meteorShowerActive && meteorMeshRef.current) {
      for (let i = 0; i < METEOR_COUNT; i++) {
        const s = meteorSeeds[i];
        const cycle = (t * (s.speed * 0.08) + s.phase) % 1;
        const y = 75 * (1 - cycle);
        const driftX = s.x + cycle * 26;
        const driftZ = s.z + cycle * 14;
        dummy.position.set(driftX, y, driftZ);
        dummy.rotation.set(0.35, 0.2, -0.45);
        const scale = 0.6 + Math.sin(cycle * Math.PI) * 0.55;
        dummy.scale.set(scale, scale * 2.6, scale);
        dummy.updateMatrix();
        meteorMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      meteorMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group name="moon-expansion-batch8">
      {/* Phase 036: Parked Wildarion Scout Mk-II Lunar Rover */}
      <group position={[16, 0, -18]} rotation={[0, Math.PI * 0.22, 0]} name="lunar-rover-scout">
        {/* Main Titanium Chassis */}
        <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.1, 0.55, 3.2]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.72} roughness={0.28} />
        </mesh>
        {/* Gold Multi-Layer Insulation Core */}
        <mesh position={[0, 1.42, -0.25]} castShadow>
          <boxGeometry args={[1.55, 0.32, 1.9]} />
          <meshStandardMaterial color="#D97706" metalness={0.88} roughness={0.22} />
        </mesh>
        {/* Rear Solar Deck */}
        <mesh position={[0, 1.62, -0.85]} rotation={[-0.14, 0, 0]} castShadow>
          <boxGeometry args={[1.85, 0.06, 1.15]} />
          <meshStandardMaterial color="#1E3A8A" metalness={0.55} roughness={0.18} />
        </mesh>
        {/* High-Gain Dish Mast */}
        <mesh position={[0.62, 2.05, -0.95]} castShadow>
          <cylinderGeometry args={[0.04, 0.05, 0.9, 10]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0.62, 2.52, -0.95]} rotation={[0.45, 0, 0]} castShadow>
          <coneGeometry args={[0.38, 0.18, 16, 1, true]} />
          <meshStandardMaterial color="#F8FAFC" metalness={0.6} roughness={0.3} side={THREE.DoubleSide} />
        </mesh>
        {/* Dual Front Headlights */}
        {[-0.65, 0.65].map((hx) => (
          <mesh key={hx} position={[hx, 1.12, 1.62]}>
            <cylinderGeometry args={[0.14, 0.14, 0.08, 12]} />
            <meshStandardMaterial
              color="#FEF08A"
              emissive="#FEF08A"
              emissiveIntensity={2.2}
              roughness={0.15}
            />
          </mesh>
        ))}
        {/* 4 Rugged Mesh-Tire Wheels */}
        {[
          [-1.22, 0.55, 1.15],
          [1.22, 0.55, 1.15],
          [-1.22, 0.55, -1.15],
          [1.22, 0.55, -1.15],
        ].map(([wx, wy, wz], idx) => (
          <mesh key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
            <cylinderGeometry args={[0.55, 0.55, 0.42, 18]} />
            <meshStandardMaterial color="#334155" metalness={0.45} roughness={0.78} />
          </mesh>
        ))}
      </group>

      {/* Phase 037: Animated 3D Moon Mining Drill Rigs */}
      {MOON_MINING_SITES.map((site, idx) => (
        <group key={site.id} position={site.pos} name={`mining-rig-${site.id}`}>
          {/* Reinforced Base Pad */}
          <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
            <cylinderGeometry args={[4.2, 4.6, 0.5, 16]} />
            <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.55} />
          </mesh>
          {/* 3 Steel Gantry Legs */}
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, legIdx) => (
            <mesh
              key={legIdx}
              position={[Math.cos(ang) * 2.2, 3.2, Math.sin(ang) * 2.2]}
              rotation={[Math.sin(ang) * 0.22, 0, -Math.cos(ang) * 0.22]}
              castShadow
            >
              <boxGeometry args={[0.32, 6.4, 0.32]} />
              <meshStandardMaterial color="#EAB308" metalness={0.55} roughness={0.35} />
            </mesh>
          ))}
          {/* Top Drill Crown & Amber Beacon */}
          <mesh position={[0, 6.2, 0]} castShadow>
            <cylinderGeometry args={[1.1, 1.3, 0.8, 12]} />
            <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.3} />
          </mesh>
          <mesh position={[0, 6.85, 0]}>
            <sphereGeometry args={[0.24, 12, 12]} />
            <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={2.0} />
          </mesh>
          {/* Rotating Auger Bit */}
          <group
            ref={(el) => {
              drillRefs.current[idx] = el;
            }}
            position={[0, 3.0, 0]}
          >
            <mesh castShadow>
              <cylinderGeometry args={[0.35, 0.14, 5.4, 8]} />
              <meshStandardMaterial color="#94A3B8" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Phase 038: Clearcoat MeshPhysicalMaterial Rare Lunar Crystals */}
      {RARE_LUNAR_CRYSTALS.map((cry, idx) => (
        <group
          key={cry.id}
          position={cry.pos}
          ref={(el) => {
            crystalRefs.current[idx] = el;
          }}
          name={`rare-crystal-${cry.id}`}
        >
          <pointLight position={[0, 2.2, 0]} color={cry.colorHex} intensity={3.2} distance={14} />
          {[
            [0, 1.4, 0, 0.55, 2.8, 0, 0],
            [0.65, 0.95, 0.3, 0.35, 1.9, 0.28, -0.35],
            [-0.55, 1.0, -0.35, 0.38, 2.0, -0.3, 0.32],
          ].map(([px, py, pz, r, h, rx, rz], sIdx) => (
            <mesh key={sIdx} position={[px, py, pz]} rotation={[rx, 0, rz]} castShadow>
              <octahedronGeometry args={[r, 0]} />
              <meshPhysicalMaterial
                color={cry.colorHex}
                emissive={cry.colorHex}
                emissiveIntensity={0.45}
                roughness={0.12}
                metalness={0.1}
                clearcoat={1}
                clearcoatRoughness={0.08}
                transmission={0.25}
                thickness={0.8}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Phase 039: Translucent Cryo-Ice Veins */}
      {WATER_ICE_DEPOSITS.map((ice) => (
        <group key={ice.id} position={ice.pos} name={`water-ice-${ice.id}`}>
          <mesh position={[0, 0.35, 0]} rotation={[0.08, 0.4, 0]} receiveShadow castShadow>
            <dodecahedronGeometry args={[2.1, 1]} />
            <meshPhysicalMaterial
              color="#A5F3FC"
              emissive="#0891B2"
              emissiveIntensity={0.25}
              roughness={0.06}
              metalness={0.05}
              clearcoat={1}
              clearcoatRoughness={0.05}
              transmission={0.35}
              thickness={1.2}
            />
          </mesh>
          <mesh position={[0, 0.15, 0]} receiveShadow>
            <torusGeometry args={[2.8, 0.16, 10, 28]} />
            <meshStandardMaterial color="#38BDF8" metalness={0.65} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Phase 040: InstancedMesh Meteor Shower Streaks */}
      {meteorShowerActive && (
        <instancedMesh ref={meteorMeshRef} args={[undefined, undefined, METEOR_COUNT]} frustumCulled={false}>
          <octahedronGeometry args={[0.45, 0]} />
          <meshStandardMaterial
            color="#FDE047"
            emissive="#F97316"
            emissiveIntensity={2.8}
            roughness={0.2}
          />
        </instancedMesh>
      )}
    </group>
  );
}
