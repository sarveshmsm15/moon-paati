"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getSectorAtWorldPos, lunarCurvatureDropMeters } from "@moon-paati/game-core";
import { DistanceCull } from "./DistanceCull";
import { GlbModel } from "./GlbModel";

interface TerrainChunkSpec {
  id: string;
  center: [number, number, number];
  rotY: number;
  scale: number;
  primaryGlb: string;
  secondaryGlb: string;
  accentGlb: string;
  ringColor: string;
}

const CHUNK_COUNT = 12;

/**
 * Milestones 3 & 4: Streamed Outer-Sector Terrain Chunks & Dynamic Lunar Weather FX.
 * - Uses 12 deterministic streamed sector-rim chunks (radius 250m..460m) with true
 *   lunar horizon curvature drop (`lunarCurvatureDropMeters`).
 * - When the astronaut travels or warps out across the 100 km × 100 km Moon (> 1200m),
 *   streams a live player-following regolith apron + deterministic sector landmark
 *   outcrops for the exact sector (`S00`–`S99`) the astronaut is exploring!
 * - Powered exclusively by verified CC0 Kenney GLBs (`kn2_*` cliffs/caves, `ks2_*` crystal rocks/rockets).
 */
function OuterSectorsTerrain3DInner({
  playerPos = [0, 0, 0],
  surfaceTex = null,
  activeChallengePos = null,
}: {
  playerPos?: [number, number, number];
  surfaceTex?: THREE.Texture | null;
  activeChallengePos?: [number, number, number] | null;
}) {
  const dustRef = useRef<THREE.Points | null>(null);
  const flareRingRef = useRef<THREE.Mesh | null>(null);
  const beaconRef = useRef<THREE.Mesh | null>(null);

  const px = playerPos[0];
  const pz = playerPos[2];
  const isDeepSector = Math.hypot(px, pz) > 1100;
  const activeSector = useMemo(() => getSectorAtWorldPos(px, pz), [px, pz]);

  // Snap outer apron to a 120m grid so it stays seamlessly under the astronaut across all ±50 km with zero jitter
  const apronX = Math.round(px / 120) * 120;
  const apronZ = Math.round(pz / 120) * 120;

  const deepSectorProps = useMemo(() => {
    const primaries = [
      "kn2_cliff_cave_rock.glb",
      "kn2_cliff_block_rock.glb",
      "kn2_cliff_blockslope_rock.glb",
      "kn2_cliff_cornerlarge_rock.glb",
      "kn2_cliff_cave_stone.glb",
    ];
    const secondaries = [
      "ks2_rock_crystalslargea.glb",
      "ks2_rock_crystalslargeb.glb",
      "ks2_rock_largea.glb",
      "ks2_rock_largeb.glb",
    ];
    const accents = [
      "ks2_rock_crystals.glb",
      "ks2_rocket_basea.glb",
      "ks2_monorail_trainfront.glb",
    ];
    const colors = ["#38bdf8", "#a855f7", "#22d3ee", "#facc15", "#10b981", "#f472b6"];
    const seed = activeSector.row * 17 + activeSector.col * 31 + 7;
    return {
      cx: activeSector.centerX,
      cz: activeSector.centerZ,
      primaryGlb: primaries[seed % primaries.length],
      secondaryGlb: secondaries[(seed * 3) % secondaries.length],
      accentGlb: accents[(seed * 5) % accents.length],
      ringColor: colors[seed % colors.length],
    };
  }, [activeSector]);

  const chunks = useMemo<TerrainChunkSpec[]>(() => {
    const primaries = [
      "kn2_cliff_cave_rock.glb",
      "kn2_cliff_block_rock.glb",
      "kn2_cliff_blockslope_rock.glb",
      "kn2_cliff_cornerlarge_rock.glb",
      "kn2_cliff_cave_stone.glb",
      "kn2_cliff_blockslopewalls_stone.glb",
    ];
    const secondaries = [
      "ks2_rock_crystalslargea.glb",
      "ks2_rock_crystalslargeb.glb",
      "ks2_rock_largea.glb",
      "ks2_rock_largeb.glb",
    ];
    const accents = [
      "ks2_rock_crystals.glb",
      "ks2_rocket_basea.glb",
      "ks2_monorail_trainfront.glb",
      "ks2_monorail_trainpassenger.glb",
    ];
    const colors = ["#38bdf8", "#a855f7", "#22d3ee", "#facc15", "#10b981", "#f472b6"];

    return Array.from({ length: CHUNK_COUNT }, (_, i) => {
      const angle = (i / CHUNK_COUNT) * Math.PI * 2 + 0.18;
      const dist = i % 2 === 0 ? 270 : 390;
      const x = Math.round(Math.cos(angle) * dist);
      const z = Math.round(Math.sin(angle) * dist);
      const y = -lunarCurvatureDropMeters(dist * 10);
      return {
        id: `outer_chunk_${i}`,
        center: [x, y, z],
        rotY: -angle + Math.PI / 2,
        scale: i % 2 === 0 ? 4.8 : 6.2,
        primaryGlb: primaries[i % primaries.length],
        secondaryGlb: secondaries[i % secondaries.length],
        accentGlb: accents[i % accents.length],
        ringColor: colors[i % colors.length],
      };
    });
  }, []);

  // Single lightweight drifting lunar dust & crystal-fog particle geometry
  const dustGeo = useMemo(() => {
    const count = 260;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color("#e2e8f0"),
      new THREE.Color("#7dd3fc"),
      new THREE.Color("#e879f9"),
      new THREE.Color("#fde68a"),
    ];
    for (let i = 0; i < count; i++) {
      const r = 18 + Math.random() * 210;
      const a = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = 1.2 + Math.random() * 28;
      positions[i * 3 + 2] = Math.sin(a) * r;
      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (dustRef.current) {
      dustRef.current.rotation.y += dt * 0.018;
    }
    if (flareRingRef.current) {
      flareRingRef.current.rotation.z += dt * 0.025;
    }
    if (beaconRef.current) {
      beaconRef.current.rotation.y += dt * 1.8;
      beaconRef.current.position.y = 3.2 + Math.sin(performance.now() * 0.004) * 0.5;
    }
  });

  return (
    <group>
      {/* Streamed Outer-Sector Terrain Chunks (kn2_* cliffs/caves + ks2_* crystal rocks) */}
      {chunks.map((c) => (
        <DistanceCull key={c.id} center={c.center} maxDist={275}>
          <group position={c.center} rotation={[0, c.rotY, 0]}>
            <GlbModel file={c.primaryGlb} scale={c.scale} />
            <group position={[12, 0, 5]}>
              <GlbModel file={c.secondaryGlb} scale={c.scale * 0.85} />
            </group>
            <group position={[-11, 0, -4]}>
              <GlbModel file={c.accentGlb} scale={c.scale * 0.72} />
            </group>
            <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[14, 15.1, 24]} />
              <meshBasicMaterial color={c.ringColor} transparent opacity={0.32} side={2} />
            </mesh>
          </group>
        </DistanceCull>
      ))}

      {/* Live 100 km × 100 km Sector Floor & Deterministic Outcrops when exploring past core rim */}
      {isDeepSector && (
        <group>
          <mesh position={[apronX, -0.05, apronZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[2800, 2800, 1, 1]} />
            <meshStandardMaterial
              map={surfaceTex}
              color={surfaceTex ? "#9aa9bc" : "#4b5563"}
              roughness={0.96}
              metalness={0.03}
            />
          </mesh>
          <group position={[deepSectorProps.cx + 38, 0, deepSectorProps.cz - 32]}>
            <GlbModel file={deepSectorProps.primaryGlb} scale={5.6} />
            <group position={[18, 0, 8]}>
              <GlbModel file={deepSectorProps.secondaryGlb} scale={4.6} />
            </group>
            <group position={[-16, 0, -10]}>
              <GlbModel file={deepSectorProps.accentGlb} scale={4.2} />
            </group>
            <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[20, 22, 32]} />
              <meshBasicMaterial color={deepSectorProps.ringColor} transparent opacity={0.48} side={THREE.DoubleSide} />
            </mesh>
          </group>
        </group>
      )}

      {/* Dynamic Lunar Dust & Crystal-Fog Shimmer */}
      <points ref={dustRef} position={[apronX, 0, apronZ]} geometry={dustGeo} frustumCulled={false}>
        <pointsMaterial
          size={0.55}
          vertexColors
          transparent
          opacity={0.58}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      {/* Active 100-Challenge Live 3D Golden Beacon on the Moon */}
      {activeChallengePos && (
        <group position={[activeChallengePos[0], 0, activeChallengePos[2]]}>
          <mesh ref={beaconRef} position={[0, 3.2, 0]}>
            <octahedronGeometry args={[0.95, 0]} />
            <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={1.6} />
          </mesh>
          <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[3.2, 3.8, 32]} />
            <meshBasicMaterial color="#facc15" transparent opacity={0.8} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 12, 0]}>
            <cylinderGeometry args={[0.08, 0.25, 24, 8]} />
            <meshBasicMaterial color="#facc15" transparent opacity={0.22} depthWrite={false} />
          </mesh>
        </group>
      )}

      {/* Distant High-Altitude Solar Flare / Horizon Aurora Ring */}
      <mesh
        ref={flareRingRef}
        position={[0, 62, 0]}
        rotation={[Math.PI / 2 + 0.08, 0, 0]}
      >
        <ringGeometry args={[520, 536, 48]} />
        <meshBasicMaterial
          color="#a855f7"
          transparent
          opacity={0.14}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export const OuterSectorsTerrain3D = React.memo(OuterSectorsTerrain3DInner);
