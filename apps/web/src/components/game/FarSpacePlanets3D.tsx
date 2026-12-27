"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GlbModel } from "./GlbModel";

interface PlanetDef {
  name: string;
  pos: [number, number, number];
  radius: number;
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  ringColor?: string;
  ringTilt?: [number, number, number];
  roughness?: number;
}

/**
 * Full 360° Solar System visible overhead from the Moon:
 * - Real Sketchfab CC BY 4.0 Earth (`sf_earth.glb`, 0.77 MB, AirStudios)
 * - Real Sketchfab CC BY 4.0 Jupiter (`sf_jupiter.glb`, 2.63 MB, Yanez Designs)
 * - Far Milky Way Galaxy (`sf_milky_way.glb`, desktop only for mobile smoothness)
 * - Sun, Mercury, Venus, Mars, ringed Saturn, tilted Uranus & azure Neptune
 *   (lightweight low-draw-call PBR spheres for locked 60 FPS on phones/tablets!).
 */
function FarSpacePlanets3DInner({ isCompact = false }: { isCompact?: boolean }) {
  const earthRef = useRef<THREE.Group | null>(null);
  const jupiterRef = useRef<THREE.Group | null>(null);
  const galaxyRef = useRef<THREE.Group | null>(null);
  const planetRefs = useRef<(THREE.Mesh | null)[]>([]);

  const planets = useMemo<PlanetDef[]>(
    () => [
      {
        name: "Sun",
        pos: [0, 420, -780],
        radius: 68,
        color: "#fde047",
        emissive: "#f59e0b",
        emissiveIntensity: 2.2,
        roughness: 0.4,
      },
      {
        name: "Mercury",
        pos: [-125, 350, -680],
        radius: 14,
        color: "#94a3b8",
        roughness: 0.9,
      },
      {
        name: "Venus",
        pos: [145, 330, -650],
        radius: 22,
        color: "#eab308",
        emissive: "#a16207",
        emissiveIntensity: 0.15,
        roughness: 0.75,
      },
      {
        name: "Mars",
        pos: [295, 290, -560],
        radius: 24,
        color: "#c2410c",
        emissive: "#7c2d12",
        emissiveIntensity: 0.12,
        roughness: 0.88,
      },
      {
        name: "Saturn",
        pos: [-640, 310, -290],
        radius: 52,
        color: "#e2c799",
        ringColor: "#d6c3a5",
        ringTilt: [Math.PI / 2 - 0.35, 0.2, 0.15],
        roughness: 0.75,
      },
      {
        name: "Uranus",
        pos: [650, 300, 120],
        radius: 34,
        color: "#67e8f9",
        ringColor: "#a5f3fc",
        ringTilt: [Math.PI / 2 - 0.9, 0.3, 0.1],
        roughness: 0.65,
      },
      {
        name: "Neptune",
        pos: [-240, 320, 620],
        radius: 32,
        color: "#2563eb",
        emissive: "#1d4ed8",
        emissiveIntensity: 0.18,
        roughness: 0.65,
      },
    ],
    []
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (earthRef.current) earthRef.current.rotation.y += dt * 0.015;
    if (jupiterRef.current) jupiterRef.current.rotation.y += dt * 0.02;
    if (galaxyRef.current) galaxyRef.current.rotation.y += dt * 0.004;
    for (let i = 0; i < planetRefs.current.length; i++) {
      const m = planetRefs.current[i];
      if (m) m.rotation.y += dt * (0.012 + (i % 3) * 0.008);
    }
  });

  return (
    <group>
      {/* Distant Earth (Sketchfab CC BY 4.0, Blender-optimized) */}
      <group ref={earthRef} position={[-380, 250, -510]}>
        <GlbModel file="sf_earth.glb" scale={1.15} />
      </group>

      {/* Distant Jupiter (Sketchfab CC BY 4.0, Blender-optimized) */}
      <group ref={jupiterRef} position={[520, 285, -430]}>
        <GlbModel file="sf_jupiter.glb" scale={1.18} />
      </group>

      {/* Far Milky Way Galaxy Point Cloud (desktop only to keep mobile silky smooth) */}
      {!isCompact && (
        <group ref={galaxyRef} position={[0, 180, -860]}>
          <GlbModel file="sf_milky_way.glb" scale={14} />
        </group>
      )}

      {/* Rest of the Solar System (Sun, Mercury, Venus, Mars, Saturn, Uranus, Neptune) */}
      {planets.map((p, idx) => (
        <group key={p.name} position={p.pos}>
          <mesh
            ref={(el) => {
              planetRefs.current[idx] = el;
            }}
          >
            <sphereGeometry args={[p.radius, isCompact ? 16 : 24, isCompact ? 12 : 18]} />
            <meshStandardMaterial
              color={p.color}
              emissive={p.emissive ?? "#000000"}
              emissiveIntensity={p.emissiveIntensity ?? 0}
              roughness={p.roughness ?? 0.8}
              metalness={0.05}
            />
          </mesh>
          {p.ringColor && (
            <mesh rotation={p.ringTilt ?? [Math.PI / 2 - 0.35, 0, 0]}>
              <ringGeometry args={[p.radius * 1.35, p.radius * 2.15, isCompact ? 24 : 40]} />
              <meshBasicMaterial
                color={p.ringColor}
                transparent
                opacity={0.55}
                side={THREE.DoubleSide}
              />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

export const FarSpacePlanets3D = React.memo(FarSpacePlanets3DInner);
