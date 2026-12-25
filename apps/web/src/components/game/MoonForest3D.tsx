"use client";

import React, { Suspense, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { GlbModel } from "./GlbModel";

export const MOON_FOREST_POS: [number, number, number] = [0, 0, -145];

function seeded(n: number) {
  const x = Math.sin(n * 91.345 + 17.13) * 47453.5453;
  return x - Math.floor(x);
}

/**
 * Lush bioluminescent Moon Forest / Bio-Jungle sector at North [0, 0, -145].
 * Uses GPU-instanced glowing canopy trunks + lightweight existing GLBs so phones stay fast.
 */
export function MoonForest3D({ isCompact = false }: { isCompact?: boolean }) {
  const sporeRef = useRef<THREE.Points>(null);
  const trunkInstRef = useRef<THREE.InstancedMesh>(null);
  const canopyInstRef = useRef<THREE.InstancedMesh>(null);

  const treeCount = isCompact ? 18 : 34;

  const treeTransforms = useMemo(() => {
    const arr: Array<{ x: number; z: number; s: number; rot: number; h: number }> = [];
    for (let i = 0; i < treeCount; i++) {
      const ang = seeded(i * 3 + 1) * Math.PI * 2;
      const rad = 6.2 + seeded(i * 5 + 2) * 13.8;
      arr.push({
        x: Math.cos(ang) * rad,
        z: Math.sin(ang) * rad,
        s: 0.72 + seeded(i * 7 + 3) * 0.7,
        rot: seeded(i * 11 + 4) * Math.PI * 2,
        h: 3.4 + seeded(i * 13 + 5) * 3.2,
      });
    }
    return arr;
  }, [treeCount]);

  useMemo(() => {
    // Populate instanced meshes lazily in effect-safe helper below via ref callback
    return treeTransforms;
  }, [treeTransforms]);

  const applyInstances = (mesh: THREE.InstancedMesh | null, type: "trunk" | "canopy") => {
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    treeTransforms.forEach((tr, i) => {
      if (type === "trunk") {
        dummy.position.set(tr.x, tr.h * 0.5 + 0.14, tr.z);
        dummy.rotation.set(0, tr.rot, 0);
        dummy.scale.set(tr.s * 0.85, tr.h, tr.s * 0.85);
      } else {
        dummy.position.set(tr.x, tr.h + 0.55, tr.z);
        dummy.rotation.set(seeded(i * 19) * 0.2, tr.rot, seeded(i * 23) * 0.2);
        dummy.scale.set(tr.s * 1.45, tr.s * 1.05, tr.s * 1.45);
      }
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };

  const sporeGeo = useMemo(() => {
    const count = isCompact ? 70 : 160;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const ang = seeded(i * 29 + 1) * Math.PI * 2;
      const rad = seeded(i * 31 + 2) * 19.5;
      pos[i * 3] = Math.cos(ang) * rad;
      pos[i * 3 + 1] = 0.7 + seeded(i * 37 + 3) * 6.5;
      pos[i * 3 + 2] = Math.sin(ang) * rad;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return geo;
  }, [isCompact]);

  useFrame((_, delta) => {
    if (sporeRef.current) {
      sporeRef.current.rotation.y += Math.min(delta, 0.05) * 0.06;
    }
  });

  return (
    <group position={MOON_FOREST_POS}>
      <pointLight position={[0, 7.5, 0]} intensity={2.8} distance={32} color="#34D399" />

      {/* Mossy Lunar Jungle Floor Disc */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <cylinderGeometry args={[20.5, 21.6, 0.14, 44]} />
        <meshStandardMaterial color="#0F291E" roughness={0.92} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[20.4, 0.12, 10, 64]} />
        <meshStandardMaterial color="#10B981" emissive="#059669" emissiveIntensity={1.1} />
      </mesh>

      {/* Central Emerald Clearing Shrine & Glowing Portal */}
      <mesh position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.4, 32]} />
        <meshStandardMaterial color="#134E4A" emissive="#0F766E" emissiveIntensity={0.35} roughness={0.7} />
      </mesh>

      <group position={[0, 0.16, -2.5]}>
        <Suspense fallback={null}>
          <GlbModel file="sketchfab_portal_gateway.glb" />
        </Suspense>
      </group>

      {/* GPU-Instanced Jungle Trunks (1 draw call!) */}
      <instancedMesh
        ref={(m) => {
          trunkInstRef.current = m;
          applyInstances(m, "trunk");
        }}
        args={[undefined, undefined, treeCount]}
      >
        <cylinderGeometry args={[0.2, 0.36, 1, 7]} />
        <meshStandardMaterial color="#3F2E21" roughness={0.92} />
      </instancedMesh>

      {/* GPU-Instanced Bioluminescent Canopy (1 draw call!) */}
      <instancedMesh
        ref={(m) => {
          canopyInstRef.current = m;
          applyInstances(m, "canopy");
        }}
        args={[undefined, undefined, treeCount]}
      >
        <dodecahedronGeometry args={[1.25, 0]} />
        <meshStandardMaterial
          color="#10B981"
          emissive="#047857"
          emissiveIntensity={0.42}
          roughness={0.75}
        />
      </instancedMesh>

      {/* Hero Hand-Placed Botanical GLBs around the Clearing */}
      {[
        [-5.2, 0, 2.5, 0.4, 1.35],
        [5.4, 0, 2.2, -0.6, 1.25],
        [-4.2, 0, -5.0, 1.2, 1.2],
        [4.8, 0, -5.2, -1.1, 1.3],
      ].map(([x, y, z, r, s], i) => (
        <group key={`ftree-${i}`} position={[x, y + 0.14, z]} rotation={[0, r, 0]} scale={s}>
          <Suspense fallback={null}>
            <GlbModel file="original_lunar_tree.glb" />
          </Suspense>
        </group>
      ))}

      {[
        [-3.2, 0, 4.8, 0.8],
        [3.6, 0, 4.6, 2.2],
        [-6.5, 0, -1.5, 1.4],
        [6.8, 0, -1.8, 2.7],
      ].map(([x, y, z, r], i) => (
        <group key={`fmush-${i}`} position={[x, y + 0.14, z]} rotation={[0, r, 0]} scale={1.15}>
          <Suspense fallback={null}>
            <GlbModel file="sketchfab_mushrooms.glb" />
          </Suspense>
        </group>
      ))}

      {/* Sketchfab CC-BY Giant Bioluminescent Mushroom Trees */}
      {[
        [-11.5, 0, -4.5, 0.3, 1.15],
        [11.2, 0, -5.0, -1.2, 1.05],
        [-9.2, 0, 9.5, 2.1, 0.95],
        [9.8, 0, 9.0, -0.7, 1.1],
      ].map(([x, y, z, r, s], i) => (
        <group key={`sfmtree-${i}`} position={[x, y + 0.14, z]} rotation={[0, r, 0]} scale={s}>
          <Suspense fallback={null}>
            <GlbModel file="sf_mushroom_tree.glb" />
          </Suspense>
        </group>
      ))}

      {/* Sketchfab CC-BY Futuristic Trail Lamps flanking Forest Entrance */}
      {[
        [-4.2, 0, 15.5, 0],
        [4.2, 0, 15.5, Math.PI],
      ].map(([x, y, z, ry], i) => (
        <group key={`flamp-${i}`} position={[x, y + 0.14, z]} rotation={[0, ry, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="sf_scifi_lamp.glb" />
          </Suspense>
        </group>
      ))}

      {!isCompact &&
        [
          [-8.0, 0, 7.5],
          [8.2, 0, 7.2],
        ].map(([x, y, z], i) => (
          <group key={`fcrys-${i}`} position={[x, y + 0.14, z]} scale={1.15}>
            <Suspense fallback={null}>
              <GlbModel file="sketchfab_crystals.glb" />
            </Suspense>
          </group>
        ))}

      {/* Floating Bioluminescent Jungle Spores / Fireflies */}
      <points ref={sporeRef} geometry={sporeGeo}>
        <pointsMaterial
          size={isCompact ? 0.24 : 0.18}
          color="#6EE7B7"
          transparent
          opacity={0.78}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <Html position={[0, 7.8, 0]} center distanceFactor={24}>
        <div className="px-3.5 py-1 bg-[#042419]/92 border-2 border-[#10B981] rounded-full text-[11px] font-display font-bold uppercase tracking-wider text-[#6EE7B7] whitespace-nowrap shadow-xl pointer-events-none">
          MOON FOREST • BIO-JUNGLE (N)
        </div>
      </Html>
    </group>
  );
}
