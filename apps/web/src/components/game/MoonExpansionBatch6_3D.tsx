"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  ABANDONED_LUNAR_STATIONS,
  BURIED_ALIEN_STRUCTURES,
  DEEP_LUNAR_CAVES,
  GIANT_LUNAR_CRATERS,
  LUNAR_BIOMES_5,
} from "@moon-paati/game-core";

export function MoonExpansionBatch6_3D() {
  const obeliskRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (obeliskRef.current) {
      obeliskRef.current.rotation.y = clock.getElapsedTime() * 0.25;
      obeliskRef.current.position.y = 4.2 + Math.sin(clock.getElapsedTime() * 1.6) * 0.35;
    }
  });

  return (
    <group>
      {/* Phase 026: 5 Distinct Lunar Biome Terrain Pads & Survey Beacons */}
      {LUNAR_BIOMES_5.map((b) => (
        <group key={b.id} position={b.pos}>
          <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[18, 24]} />
            <meshStandardMaterial color={b.surfaceColor} roughness={0.92} metalness={0.08} />
          </mesh>
          <mesh position={[12, 2.2, 0]}>
            <cylinderGeometry args={[0.25, 0.4, 4.4, 8]} />
            <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[12, 4.6, 0]}>
            <octahedronGeometry args={[0.65, 0]} />
            <meshStandardMaterial color={b.accentHex} emissive={b.accentHex} emissiveIntensity={1.6} />
          </mesh>
        </group>
      ))}

      {/* Phase 027: Deep Lunar Cave Network Archways & Crystal Clusters */}
      {DEEP_LUNAR_CAVES.map((c) => (
        <group key={c.id} position={c.pos}>
          <mesh position={[0, 2.6, 0]} castShadow>
            <torusGeometry args={[3.4, 0.9, 10, 18, Math.PI]} />
            <meshStandardMaterial color="#1e293b" roughness={0.9} metalness={0.15} />
          </mesh>
          <mesh position={[0, 1.5, -0.4]}>
            <circleGeometry args={[2.7, 18, 0, Math.PI]} />
            <meshStandardMaterial color="#020617" roughness={1} />
          </mesh>
          <mesh position={[2.2, 0.9, 1.2]} rotation={[0.2, 0.4, -0.2]}>
            <coneGeometry args={[0.45, 1.8, 6]} />
            <meshPhysicalMaterial color="#67e8f9" emissive="#22d3ee" emissiveIntensity={0.8} roughness={0.15} clearcoat={0.9} />
          </mesh>
        </group>
      ))}

      {/* Phase 028: Giant Lunar Craters with Sculpted Ejecta Rims */}
      {GIANT_LUNAR_CRATERS.map((cr) => (
        <group key={cr.id} position={cr.pos}>
          <mesh position={[0, 0.8, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <torusGeometry args={[cr.radiusM, 1.8, 12, 36]} />
            <meshStandardMaterial color="#475569" roughness={0.95} metalness={0.08} />
          </mesh>
          <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[cr.radiusM - 1.2, 32]} />
            <meshStandardMaterial color="#1e293b" roughness={0.95} />
          </mesh>
        </group>
      ))}

      {/* Phase 029: Abandoned Research Stations (Damaged Domes & Tilted Solar Arrays) */}
      {ABANDONED_LUNAR_STATIONS.map((st) => (
        <group key={st.id} position={st.pos}>
          <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
            <sphereGeometry args={[3.6, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            <meshPhysicalMaterial color="#94a3b8" roughness={0.45} metalness={0.55} clearcoat={0.4} />
          </mesh>
          <mesh position={[4.5, 1.4, 1.2]} rotation={[0.35, 0.2, -0.45]} castShadow>
            <boxGeometry args={[4.2, 0.14, 2.2]} />
            <meshStandardMaterial color="#1d4ed8" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh position={[-3.2, 1.6, 2.4]}>
            <cylinderGeometry args={[0.12, 0.18, 3.2, 8]} />
            <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.2} />
          </mesh>
        </group>
      ))}

      {/* Phase 030: Buried Alien Structures (Iridescent Obsidian Monolith & Floating Core) */}
      {BURIED_ALIEN_STRUCTURES.map((al) => (
        <group key={al.id} position={al.pos}>
          <mesh position={[0, 0.4, 0]} receiveShadow>
            <cylinderGeometry args={[6.2, 7.0, 0.8, 8]} />
            <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.25} />
          </mesh>
          <group ref={obeliskRef} position={[0, 4.2, 0]}>
            <mesh castShadow>
              <octahedronGeometry args={[2.1, 0]} />
              <meshPhysicalMaterial
                color="#090d16"
                emissive="#8b5cf6"
                emissiveIntensity={0.65}
                roughness={0.08}
                metalness={0.9}
                clearcoat={1.0}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[3.1, 0.12, 8, 32]} />
              <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={2.0} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}
