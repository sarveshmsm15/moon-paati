"use client";

import React, { Suspense, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { GlbModel } from "./GlbModel";
import { ForestAnimals3D } from "./MoonGolfAndArena3D";

export const MOON_FOREST_POS: [number, number, number] = [0, 0, -295];

function seeded(n: number) {
  const x = Math.sin(n * 91.345 + 17.13) * 47453.5453;
  return x - Math.floor(x);
}

/**
 * Realistic Pine Forest & Tree_GN Grove sector at North [0, 0, -295].
 * Uses Blender 5.3.0-optimized pine-forest-at-sunset (sf_pine_forest.glb) as the forest environment
 * plus hero Tree_GN vine-draped trees (sf_tree_gn.glb) and roaming wildlife.
 */
function MoonForest3DInner({ isCompact = false }: { isCompact?: boolean }) {
  const sporeRef = useRef<THREE.Points>(null);

  const heroGnTrees = useMemo(() => {
    const count = isCompact ? 5 : 8;
    return Array.from({ length: count }, (_, i) => {
      const ang = (i / count) * Math.PI * 2 + 0.25;
      const rad = 11.5 + (i % 2) * 3.8;
      return {
        x: Math.cos(ang) * rad,
        z: Math.sin(ang) * rad,
        rot: ang * 1.3 + 0.5,
        scale: 0.9 + (i % 3) * 0.14,
      };
    });
  }, [isCompact]);

  const sporeGeo = useMemo(() => {
    const count = isCompact ? 70 : 150;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const ang = seeded(i * 29 + 1) * Math.PI * 2;
      const rad = seeded(i * 31 + 2) * 20.5;
      pos[i * 3] = Math.cos(ang) * rad;
      pos[i * 3 + 1] = 0.8 + seeded(i * 37 + 3) * 7.5;
      pos[i * 3 + 2] = Math.sin(ang) * rad;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return geo;
  }, [isCompact]);

  useFrame((_, delta) => {
    if (sporeRef.current) {
      sporeRef.current.rotation.y += Math.min(delta, 0.05) * 0.05;
    }
  });

  return (
    <group position={MOON_FOREST_POS} scale={1.85}>
      <ForestAnimals3D isCompact={isCompact} />

      {/* Warm Sunset Pine Forest Floor Pad */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <cylinderGeometry args={[21.5, 22.8, 0.14, 48]} />
        <meshStandardMaterial color="#1F1D14" roughness={0.94} metalness={0.03} />
      </mesh>
      <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[21.4, 0.15, 10, 64]} />
        <meshStandardMaterial color="#F59E0B" emissive="#D97706" emissiveIntensity={1.1} />
      </mesh>

      {/* Pine Forest at Sunset Environment (replaces old primitive jungle look!) */}
      <group position={[0, 0.12, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_pine_forest.glb" />
        </Suspense>
      </group>

      {/* Replaced Hero Trees: Uploaded Tree_GN (sf_tree_gn.glb) */}
      {heroGnTrees.map((t, i) => (
        <group key={`gn-tree-${i}`} position={[t.x, 0.14, t.z]} rotation={[0, t.rot, 0]} scale={t.scale}>
          <Suspense fallback={null}>
            <GlbModel file="sf_tree_gn.glb" />
          </Suspense>
        </group>
      ))}

      {/* Central Clearing Portal Gateway */}
      <group position={[0, 0.16, -2.5]}>
        <Suspense fallback={null}>
          <GlbModel file="sketchfab_portal_gateway.glb" />
        </Suspense>
      </group>

      {/* Ground Mushrooms Accent */}
      {[
        [-3.6, 0, 5.2, 0.8],
        [4.0, 0, 4.9, 2.2],
      ].map(([x, y, z, r], i) => (
        <group key={`fmush-${i}`} position={[x, y + 0.14, z]} rotation={[0, r, 0]} scale={1.1}>
          <Suspense fallback={null}>
            <GlbModel file="sketchfab_mushrooms.glb" />
          </Suspense>
        </group>
      ))}

      {/* Trail Lamps flanking Forest Entrance */}
      {[
        [-4.2, 0, 16.5, 0],
        [4.2, 0, 16.5, Math.PI],
      ].map(([x, y, z, ry], i) => (
        <group key={`flamp-${i}`} position={[x, y + 0.14, z]} rotation={[0, ry, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="sf_scifi_lamp.glb" />
          </Suspense>
        </group>
      ))}

      {/* Warm Sunset Golden Fireflies / Forest Spores */}
      <points ref={sporeRef} geometry={sporeGeo}>
        <pointsMaterial
          size={isCompact ? 0.24 : 0.18}
          color="#FDE68A"
          transparent
          opacity={0.78}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <Html position={[0, 10.5, 0]} center zIndexRange={[10, 0]}>
        <div className="px-3.5 py-1 bg-[#291706]/92 border-2 border-[#F59E0B] rounded-full text-[11px] font-display font-bold uppercase tracking-wider text-[#FCD34D] whitespace-nowrap shadow-xl pointer-events-none">
          MOON FOREST • PINE &amp; GN GROVE (N)
        </div>
      </Html>
    </group>
  );
}

export const MoonForest3D = React.memo(MoonForest3DInner);
