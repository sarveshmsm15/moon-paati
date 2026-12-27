"use client";

import React, { useMemo } from "react";
import { HUNT_MINING_NODES, HUNT_ZONES } from "@moon-paati/game-core";
import { DistanceCull } from "./DistanceCull";

/**
 * Lightweight, distance-culled 3D expansion for The Great Lunar Ingredient Hunt:
 * - Geodesic Mega Greenhouse Colony domes
 * - Stylized Crystal Guardian (cyan-crystal stone golem w/ orange core)
 * - Stylized Alien Queen Worm (segmented purple cave boss)
 * - Stylized Thorn Beast (pink-petalled carnivorous flower)
 * - Glowing crystal & ore mining deposits + zone beacons
 */
function HuntWorld3DInner() {
  const megaGreenhouse = useMemo(
    () => HUNT_ZONES.find((z) => z.id === "mega_greenhouse")!,
    []
  );
  const crystalCave = useMemo(
    () => HUNT_ZONES.find((z) => z.id === "crystal_cave")!,
    []
  );
  const alienHive = useMemo(
    () => HUNT_ZONES.find((z) => z.id === "alien_hive")!,
    []
  );
  const ancientTemple = useMemo(
    () => HUNT_ZONES.find((z) => z.id === "ancient_temple")!,
    []
  );

  return (
    <group>
      {/* 1. Mega Greenhouse Colony (geodesic domes inspired by uploaded concept art) */}
      <DistanceCull center={megaGreenhouse.pos} maxDist={260}>
        <group position={megaGreenhouse.pos}>
          {/* Central Glass Geodesic Dome */}
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[11, 11.4, 0.6, 24]} />
            <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.6, 0]}>
            <sphereGeometry args={[10.5, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial
              color="#7dd3fc"
              emissive="#15803d"
              emissiveIntensity={0.22}
              transparent
              opacity={0.32}
              roughness={0.1}
              metalness={0.35}
            />
          </mesh>
          {/* Geodesic wireframe ribs */}
          <mesh position={[0, 0.6, 0]}>
            <icosahedronGeometry args={[10.6, 1]} />
            <meshBasicMaterial color="#cbd5e1" wireframe transparent opacity={0.45} />
          </mesh>
          {/* Lush interior crop planters */}
          {[-4, 0, 4].map((x) => (
            <mesh key={x} position={[x, 1.1, 0]}>
              <boxGeometry args={[2.2, 0.8, 8]} />
              <meshStandardMaterial color="#22c55e" emissive="#166534" emissiveIntensity={0.35} />
            </mesh>
          ))}
          {/* Satellite mini domes */}
          {[[-14, 8], [14, 7], [-11, -12]].map(([dx, dz], idx) => (
            <group key={idx} position={[dx, 0, dz]}>
              <mesh position={[0, 0.2, 0]}>
                <cylinderGeometry args={[3.4, 3.6, 0.4, 16]} />
                <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.4, 0]}>
                <sphereGeometry args={[3.2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#bae6fd" transparent opacity={0.36} roughness={0.1} />
              </mesh>
              <mesh position={[0, 0.8, 0]}>
                <sphereGeometry args={[1.6, 8, 8]} />
                <meshStandardMaterial color="#4ade80" emissive="#15803d" emissiveIntensity={0.4} />
              </mesh>
            </group>
          ))}
          {/* Thorn Beast Flora Guardian */}
          <group position={[12, 0, -14]}>
            <mesh position={[0, 1.6, 0]}>
              <coneGeometry args={[1.2, 3.2, 7]} />
              <meshStandardMaterial color="#0f766e" roughness={0.6} />
            </mesh>
            <mesh position={[0, 3.3, 0]} rotation={[0.3, 0, 0]}>
              <torusGeometry args={[1.65, 0.45, 6, 10]} />
              <meshStandardMaterial color="#ec4899" emissive="#be185d" emissiveIntensity={0.65} />
            </mesh>
            <mesh position={[0, 3.3, 0.4]}>
              <sphereGeometry args={[0.75, 10, 10]} />
              <meshStandardMaterial color="#fbbf24" emissive="#f97316" emissiveIntensity={1.2} />
            </mesh>
          </group>
        </group>
      </DistanceCull>

      {/* 2. Crystal Caverns & Ancient Crystal Guardian Boss */}
      <DistanceCull center={crystalCave.pos} maxDist={260}>
        <group position={crystalCave.pos}>
          {/* Glowing Cyan Crystal Cluster Spire */}
          {[[0, 0, 0, 1.8, 12], [-5, 0, 3, 1.3, 8], [5, 0, -3, 1.4, 9]].map(([x, y, z, r, h], idx) => (
            <mesh key={idx} position={[x, y + h / 2, z]} rotation={[idx * 0.12, idx, idx * -0.1]}>
              <octahedronGeometry args={[r, 0]} />
              <meshStandardMaterial
                color="#22d3ee"
                emissive="#0891b2"
                emissiveIntensity={1.1}
                roughness={0.15}
                metalness={0.4}
              />
            </mesh>
          ))}
          {/* Rock Titan / Crystal Guardian Boss */}
          <group position={[6, 0, 6]}>
            <mesh position={[0, 3.4, 0]}>
              <dodecahedronGeometry args={[2.9, 0]} />
              <meshStandardMaterial color="#334155" roughness={0.85} metalness={0.25} />
            </mesh>
            <mesh position={[0, 3.5, 2.2]}>
              <sphereGeometry args={[1.05, 12, 12]} />
              <meshStandardMaterial color="#f97316" emissive="#ea580c" emissiveIntensity={2.0} />
            </mesh>
            <mesh position={[-2.6, 4.8, 0]} rotation={[0, 0, 0.35]}>
              <coneGeometry args={[0.8, 3.4, 5]} />
              <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={1.3} />
            </mesh>
            <mesh position={[2.6, 4.8, 0]} rotation={[0, 0, -0.35]}>
              <coneGeometry args={[0.8, 3.4, 5]} />
              <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={1.3} />
            </mesh>
            <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[4.8, 5.4, 24]} />
              <meshBasicMaterial color="#22d3ee" transparent opacity={0.65} side={2} />
            </mesh>
          </group>
        </group>
      </DistanceCull>

      {/* 3. Alien Hive Territory & Alien Queen Worm Boss */}
      <DistanceCull center={alienHive.pos} maxDist={260}>
        <group position={alienHive.pos}>
          {/* Segmented Purple Cave Worm Boss */}
          {[0, 1, 2, 3, 4].map((seg) => (
            <mesh
              key={seg}
              position={[Math.sin(seg * 0.55) * 2.2, 2.2 + (4 - seg) * 1.4, seg * -2.6]}
            >
              <sphereGeometry args={[2.1 - seg * 0.18, 12, 10]} />
              <meshStandardMaterial
                color="#581c87"
                emissive="#a855f7"
                emissiveIntensity={seg === 0 ? 1.2 : 0.4}
                roughness={0.4}
              />
            </mesh>
          ))}
          {/* Glowing maw core */}
          <mesh position={[0, 8.1, 1.5]}>
            <sphereGeometry args={[1.1, 10, 10]} />
            <meshStandardMaterial color="#f0abfc" emissive="#d946ef" emissiveIntensity={2.0} />
          </mesh>
          <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[6.0, 6.8, 28]} />
            <meshBasicMaterial color="#d946ef" transparent opacity={0.65} side={2} />
          </mesh>
        </group>
      </DistanceCull>

      {/* 4. Ancient Moon Temple Stealth Vault Beacon */}
      <DistanceCull center={ancientTemple.pos} maxDist={240}>
        <group position={ancientTemple.pos}>
          <mesh position={[0, 4.2, 0]}>
            <cylinderGeometry args={[5.5, 6.8, 8.4, 8]} />
            <meshStandardMaterial color="#451a03" metalness={0.6} roughness={0.45} />
          </mesh>
          <mesh position={[0, 9.2, 0]}>
            <octahedronGeometry args={[1.5, 0]} />
            <meshStandardMaterial color="#fde047" emissive="#eab308" emissiveIntensity={1.6} />
          </mesh>
          <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[7.8, 8.5, 24]} />
            <meshBasicMaterial color="#facc15" transparent opacity={0.7} side={2} />
          </mesh>
        </group>
      </DistanceCull>

      {/* 5. Glowing Mining Nodes */}
      {HUNT_MINING_NODES.map((node) => (
        <DistanceCull key={node.id} center={node.pos} maxDist={200}>
          <group position={node.pos}>
            <mesh position={[0, 1.2, 0]}>
              <octahedronGeometry args={[1.25, 0]} />
              <meshStandardMaterial
                color={
                  node.rarity === "legendary"
                    ? "#67e8f9"
                    : node.rarity === "rare"
                    ? "#a855f7"
                    : "#94a3b8"
                }
                emissive={
                  node.rarity === "legendary"
                    ? "#06b6d4"
                    : node.rarity === "rare"
                    ? "#7e22ce"
                    : "#475569"
                }
                emissiveIntensity={node.rarity === "common" ? 0.25 : 1.1}
                metalness={0.55}
                roughness={0.2}
              />
            </mesh>
          </group>
        </DistanceCull>
      ))}
    </group>
  );
}

export const HuntWorld3D = React.memo(HuntWorld3DInner);
