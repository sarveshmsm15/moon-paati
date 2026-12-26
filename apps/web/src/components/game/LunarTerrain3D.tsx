"use client";

import React, { Suspense, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GlbModel } from "./GlbModel";

const FLAT_PADS: Array<[number, number, number]> = [
  [0, 0, 5.5],         // Spawn pad
  [0, -7, 7.5],        // Paati's Kitchen dome
  [18, -4, 8.2],       // Hydroponic Greenhouse
  [-18, -4, 8.2],      // Supply & Research Station
  [0, 18, 8.2],        // Crater Exploration Zone + Rover
  [18, 18, 6.5],       // Alien Territory Outpost
  [-130, -125, 14.0],  // MoonBrew (NW Mid)
  [130, -125, 14.0],   // OrbitTech (NE Mid)
  [-130, 125, 14.0],   // LunarPharma (SW Mid)
  [130, 125, 14.0],    // LunarMart (SE Mid)
  [-165, 15, 14.0],    // SpiceBazaar (Far West)
  [165, 15, 14.0],     // CraterOrchard (Far East)
  [-290, -280, 68.0],  // Colossal O2 Mega-City (NW Corner)
  [295, 285, 30.0],    // Mars Diorama Outpost (SE Corner)
  [320, -245, 26.0],   // Command Loft Outpost (NE Corner)
  [-295, 285, 24.0],   // Midnight Sanctuary (SW Corner)
  [0, 285, 24.0],      // Living Swamp Cabin (South Bayou)
  [-185, 195, 18.0],   // Wooden Frontier Cabin
  [-245, -55, 26.0],   // Abandoned City Street Ruins
  [185, 195, 16.0],    // Obsidian Bastet Temple
  [340, 0, 32.0],      // Far East Alien World Bio-Sector
  [-340, 0, 34.0],     // Far West Stone Monument
  [0, -295, 44.0],     // North Moon Forest Bio-Jungle & Animals
  [62, -50, 15.0],     // Lunar Night Food Stall Plaza
  [240, -320, 68.0],   // Grand VIP Moon City
  [205, -85, 44.0],    // Lunar Golf Club (3 Holes)
  [-215, 75, 48.0],    // Lunar Hover-Race Stadium Arena
  [0, 415, 32.0],      // Crystal Observatory & Telescope
  [420, 185, 44.0],    // Persian Desert Oasis City
  [-420, -200, 44.0],  // Dockside Harbor City
  [-400, 390, 48.0],   // Neo-Lunar Cyber City 2099
  [415, -395, 32.0],   // Japanese Pagoda Temple
  [145, -210, 38.0],   // Lunar Amusement Park
  [-140, -215, 24.0],  // Moon Pet World Sanctuary
  [-105, 245, 22.0],   // Player-Owned Home Plot
  [270, 85, 36.0],     // Lunar Sports Complex
  [-275, -90, 32.0],   // Lunar Water Park
  [105, 260, 24.0],    // Music & Creative Studio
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

export function terrainHeight(x: number, z: number): number {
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

function LunarTerrain3DInner({
  surfaceTex,
  normalTex,
}: {
  surfaceTex: THREE.Texture | null;
  normalTex: THREE.Texture | null;
}) {
  const dustRef = useRef<THREE.Points>(null);
  const terrainNormalScale = useMemo(() => new THREE.Vector2(1.4, 1.4), []);
  const apronNormalScale = useMemo(() => new THREE.Vector2(1.1, 1.1), []);

  const isCompactOrTouch =
    typeof window !== "undefined" &&
    (window.innerWidth < 1280 ||
      window.innerHeight < 600 ||
      (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
      navigator.maxTouchPoints > 0);

  // 3D displaced regolith geometry (lighter mesh on mobile/tablet for 60 FPS)
  const terrainGeo = useMemo(() => {
    const segs = isCompactOrTouch ? 40 : 104;
    const geo = new THREE.PlaneGeometry(140, 140, segs, segs);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, terrainHeight(x, z));
    }
    geo.computeVertexNormals();
    return geo;
  }, [isCompactOrTouch]);

  // Precompute Alien Flora transforms scattered all over the spacious Moon (6 lightweight on mobile/tablet, 8 on desktop)
  const alienPlantTransforms = useMemo(() => {
    const targetCount = isCompactOrTouch ? 6 : 8;
    const list: Array<{ pos: [number, number, number]; rotY: number; scale: number }> = [];
    let seed = 1;
    while (list.length < targetCount && seed < 900) {
      seed++;
      const angle = seededRandom(seed * 3) * Math.PI * 2;
      const radius = 14 + seededRandom(seed * 5) * 140;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      // Skip pads and roads
      let blocked = false;
      for (const [px, pz, pr] of FLAT_PADS) {
        if (Math.hypot(x - px, z - pz) < pr + 1.8) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;
      if (Math.abs(z + 4) < 3.2 && Math.abs(x) < 22) continue;
      if (Math.abs(x) < 3.2 && z > -14 && z < 20) continue;
      if (Math.abs(z + 14.5) < 3.8 && Math.abs(x) < 16.5) continue;

      // Keep minimum spacing so plant kits don't overlap each other
      let tooClose = false;
      for (const existing of list) {
        if (Math.hypot(x - existing.pos[0], z - existing.pos[2]) < 9.5) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;

      const y = terrainHeight(x, z);
      const scale = 0.72 + seededRandom(seed * 7) * 0.55;
      list.push({
        pos: [x, y, z],
        rotY: seededRandom(seed * 13) * Math.PI * 2,
        scale,
      });
    }
    return list;
  }, [isCompactOrTouch]);

  // Floating lunar dust motes (lighter on mobile for buttery FPS)
  const dustGeo = useMemo(() => {
    const count = isCompactOrTouch ? 140 : 380;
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

      {/* Vast Seamless Infinite Horizon Regolith Ring (1650m radius for 2400m×2400m Moon!) */}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[68, 1650, 64, 3]} />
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

      {/* Alien Plants Scattered All Over the Moon (lightweight 97 KB GLB on mobile/tablet, full kit on desktop) */}
      <Suspense fallback={null}>
        {alienPlantTransforms.map((p, idx) => (
          <group key={`moon-plant-${idx}`} position={p.pos} rotation={[0, p.rotY, 0]} scale={p.scale}>
            <GlbModel
              file={isCompactOrTouch ? "original_alien_flora.glb" : "sketchfab_alien_plants.glb"}
            />
          </group>
        ))}
      </Suspense>

      {/* Sculpted 3D Crater Rim Rings */}
      {CRATERS.map(([cx, cz, cr, depth], idx) => (
        <mesh
          key={idx}
          position={[cx, 0.05, cz]}
          rotation={[Math.PI / 2, 0, 0]}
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

export const LunarTerrain3D = React.memo(LunarTerrain3DInner);
