"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GlbModel } from "./GlbModel";

/**
 * Real Sketchfab CC BY 4.0 Earth (AirStudios), Jupiter (Yanez Designs),
 * and Milky Way Galaxy (ADITYA 3D) floating far overhead in the 360° lunar sky.
 * Optimized in Blender 5.3: sf_earth.glb (0.77 MB), sf_jupiter.glb (2.63 MB).
 */
function FarSpacePlanets3DInner() {
  const earthRef = useRef<THREE.Group | null>(null);
  const jupiterRef = useRef<THREE.Group | null>(null);
  const galaxyRef = useRef<THREE.Group | null>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (earthRef.current) earthRef.current.rotation.y += dt * 0.015;
    if (jupiterRef.current) jupiterRef.current.rotation.y += dt * 0.02;
    if (galaxyRef.current) galaxyRef.current.rotation.y += dt * 0.004;
  });

  return (
    <group>
      {/* Distant Earth (Sketchfab CC BY 4.0, Blender-optimized) */}
      <group ref={earthRef} position={[-420, 260, -520]}>
        <GlbModel file="sf_earth.glb" scale={1.1} />
      </group>

      {/* Distant Jupiter (Sketchfab CC BY 4.0, Blender-optimized) */}
      <group ref={jupiterRef} position={[560, 290, -460]}>
        <GlbModel file="sf_jupiter.glb" scale={1.15} />
      </group>

      {/* Far Milky Way Galaxy Point Cloud */}
      <group ref={galaxyRef} position={[0, 180, -820]}>
        <GlbModel file="sf_milky_way.glb" scale={14} />
      </group>
    </group>
  );
}

export const FarSpacePlanets3D = React.memo(FarSpacePlanets3DInner);
