"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const FLAT_PADS: Array<[number, number, number]> = [
  [0, 0, 5.5],       // Spawn pad
  [0, -7, 7.5],      // Paati's Kitchen dome
  [18, -4, 8.2],     // Hydroponic Greenhouse
  [-18, -4, 8.2],    // Supply & Research Station
  [0, 18, 8.2],      // Crater Exploration Zone + Rover
  [18, 18, 6.5],     // Alien Territory Outpost
  [-34, -32, 7.2],   // MoonBrew (NW Corner)
  [34, -32, 7.2],    // OrbitTech (NE Corner)
  [-34, 32, 7.2],    // LunarPharma (SW Corner)
  [34, 32, 7.2],     // LunarMart (SE Corner)
  [-44, 4, 7.2],     // SpiceBazaar (Far West)
  [44, 4, 7.2],      // CraterOrchard (Far East)
  [-54, -54, 17.5],  // O2 City Breathable Dome (Corner Metropolis)
];

const CRATERS: Array<[number, number, number, number]> = [
  [-22, 16, 5.2, 1.3],
  [20, 18, 4.6, 1.1],
  [-26, -18, 6.0, 1.4],
  [24, -18, 5.5, 1.2],
  [10, 22, 3.8, 0.9],
  [-12, 24, 4.2, 1.0],
  [28, 2, 4.8, 1.1],
  [-28, 3, 5.0, 1.2],
  [6, -24, 4.5, 1.0],
  [-8, -22, 4.0, 0.95],
];

function terrainHeight(x: number, z: number): number {
  // Keep settlement pads and main cross-roads flat at y = 0
  for (const [px, pz, pr] of FLAT_PADS) {
    const d = Math.hypot(x - px, z - pz);
    if (d < pr) return 0;
  }
  if (Math.abs(z + 4) < 2.4 && Math.abs(x) < 22) return 0;
  if (Math.abs(x) < 2.4 && z > -14 && z < 20) return 0;
  if (Math.abs(z + 14.5) < 3.2 && Math.abs(x) < 16) return 0;

  // Undulating lunar regolith waves
  let h =
    Math.sin(x * 0.14) * Math.cos(z * 0.14) * 0.35 +
    Math.sin(x * 0.32 + z * 0.25) * 0.14;

  // Sculpt 3D crater bowls + raised crater rims
  for (const [cx, cz, cr, depth] of CRATERS) {
    const d = Math.hypot(x - cx, z - cz);
    if (d < cr * 1.35) {
      const t = d / cr;
      if (t < 0.85) {
        h -= depth * (1 - (t / 0.85) ** 2);
      } else {
        const rimT = (t - 0.85) / 0.5;
        h += depth * 0.42 * Math.sin(rimT * Math.PI);
      }
    }
  }

  // Smoothly blend outer perimeter back down to y = 0 so terrain joins the infinite apron seamlessly
  const distFromCenter = Math.hypot(x, z);
  const edgeFade =
    distFromCenter > 52 ? Math.max(0, 1 - (distFromCenter - 52) / 16) : 1;

  // Smooth blend near pads so there is no sharp step
  let minPadDist = 999;
  for (const [px, pz, pr] of FLAT_PADS) {
    minPadDist = Math.min(minPadDist, Math.max(0, Math.hypot(x - px, z - pz) - pr));
  }
  const blend = Math.min(1, minPadDist / 3.5);
  return h * blend * edgeFade;
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function LunarTerrain3D({
  surfaceTex,
  normalTex,
}: {
  surfaceTex: THREE.Texture | null;
  normalTex: THREE.Texture | null;
}) {
  const rocksRef = useRef<THREE.InstancedMesh>(null);
  const dustRef = useRef<THREE.Points>(null);
  const terrainNormalScale = useMemo(() => new THREE.Vector2(1.4, 1.4), []);
  const apronNormalScale = useMemo(() => new THREE.Vector2(1.1, 1.1), []);

  // 3D displaced regolith geometry
  const terrainGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(140, 140, 108, 108);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, terrainHeight(x, z));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Precompute 150 lunar rock transforms outside roads/pads
  const rockTransforms = useMemo(() => {
    const list: Array<{ pos: [number, number, number]; rot: [number, number, number]; scale: [number, number, number] }> = [];
    let seed = 1;
    while (list.length < 150 && seed < 900) {
      seed++;
      const angle = seededRandom(seed * 3) * Math.PI * 2;
      const radius = 6 + seededRandom(seed * 5) * 56;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      // Skip pads and roads
      let blocked = false;
      for (const [px, pz, pr] of FLAT_PADS) {
        if (Math.hypot(x - px, z - pz) < pr + 0.8) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;
      if (Math.abs(z + 4) < 2.6 && Math.abs(x) < 22) continue;
      if (Math.abs(x) < 2.6 && z > -14 && z < 20) continue;
      if (Math.abs(z + 14.5) < 3.6 && Math.abs(x) < 16.5) continue;

      const y = terrainHeight(x, z) + 0.08;
      const s = 0.2 + seededRandom(seed * 7) * 0.65;
      list.push({
        pos: [x, y, z],
        rot: [
          seededRandom(seed * 11) * Math.PI,
          seededRandom(seed * 13) * Math.PI,
          seededRandom(seed * 17) * Math.PI,
        ],
        scale: [s * 1.25, s * 0.72, s],
      });
    }
    return list;
  }, []);

  useEffect(() => {
    if (!rocksRef.current) return;
    const dummy = new THREE.Object3D();
    rockTransforms.forEach((r, idx) => {
      dummy.position.set(r.pos[0], r.pos[1], r.pos[2]);
      dummy.rotation.set(r.rot[0], r.rot[1], r.rot[2]);
      dummy.scale.set(r.scale[0], r.scale[1], r.scale[2]);
      dummy.updateMatrix();
      rocksRef.current!.setMatrixAt(idx, dummy.matrix);
    });
    rocksRef.current.instanceMatrix.needsUpdate = true;
  }, [rockTransforms]);

  // 400 floating lunar dust motes
  const dustGeo = useMemo(() => {
    const count = 400;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (seededRandom(i * 3 + 1) - 0.5) * 76;
      positions[i * 3 + 1] = 0.4 + seededRandom(i * 3 + 2) * 8.5;
      positions[i * 3 + 2] = (seededRandom(i * 3 + 3) - 0.5) * 76;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  useFrame((_, delta) => {
    if (dustRef.current) {
      dustRef.current.rotation.y += delta * 0.015;
    }
  });

  return (
    <group>
      {/* 3D Displaced Seamless Procedural Lunar Regolith Terrain */}
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial
          key={surfaceTex && normalTex ? "terrain-pbr" : surfaceTex ? "terrain-tex" : "terrain-raw"}
          map={surfaceTex}
          normalMap={normalTex}
          normalScale={terrainNormalScale}
          color={surfaceTex ? "#CBD5E1" : "#6B7280"}
          roughness={0.94}
          metalness={0.05}
        />
      </mesh>

      {/* Vast Seamless Infinite Horizon Regolith Floor (zero square edges, blends into space fog) */}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1000, 1000]} />
        <meshStandardMaterial
          key={surfaceTex && normalTex ? "apron-pbr" : surfaceTex ? "apron-tex" : "apron-raw"}
          map={surfaceTex}
          normalMap={normalTex}
          normalScale={apronNormalScale}
          color={surfaceTex ? "#B8C4D4" : "#4B5563"}
          roughness={0.96}
          metalness={0.03}
        />
      </mesh>

      {/* Instanced 3D Lunar Boulders & Rocks (1 Draw Call, Matte Basalt PBR) */}
      <instancedMesh
        ref={rocksRef}
        args={[undefined, undefined, rockTransforms.length]}
        castShadow
        receiveShadow
      >
        <dodecahedronGeometry args={[1, 1]} />
        <meshStandardMaterial
          color="#6B7280"
          roughness={0.94}
          metalness={0.05}
        />
      </instancedMesh>

      {/* Sculpted 3D Crater Rim Rings */}
      {CRATERS.map(([cx, cz, cr, depth], idx) => (
        <mesh
          key={idx}
          position={[cx, 0.05, cz]}
          rotation={[Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <torusGeometry args={[cr * 0.92, depth * 0.22, 10, 32]} />
          <meshStandardMaterial
            color="#525B6B"
            roughness={0.96}
            metalness={0.03}
          />
        </mesh>
      ))}

      {/* Subtle Floating Lunar Regolith Dust Particles */}
      <points ref={dustRef} geometry={dustGeo}>
        <pointsMaterial
          size={0.11}
          color="#DCE6F5"
          transparent
          opacity={0.45}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
}
