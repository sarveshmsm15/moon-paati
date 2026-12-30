"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  BIOME_SURFACE_PALETTES,
  GRAPHICS_QUALITY_PROFILES,
  LIGHTING_PRESETS,
  mulberry32,
  sunAnglesToDirection,
  type GraphicsQualityTier,
  type LightingPresetId,
  type RegionalTerrainArchetype,
} from "@moon-paati/game-core";
import {
  createAtmosphericSkyMaterial,
  createBiomeTerrainMaterial,
  createFresnelWaterMaterial,
  createHologramMaterial,
  createSwayingFoliageMaterial,
  createThrusterPlumeMaterial,
} from "./phase13zShaders";
import { getBrushedMetalPbrSet } from "./phase13zTextures";

export function detectGraphicsTier(): GraphicsQualityTier {
  if (typeof window === "undefined") return "desktop";
  return window.innerWidth < 1024 || navigator.maxTouchPoints > 0 ? "mobile" : "desktop";
}

export function Phase13ZSkyDome({
  presetId = "earth_noon",
  cloudCover = 0.35,
  radius = 480,
}: {
  presetId?: LightingPresetId;
  cloudCover?: number;
  radius?: number;
}) {
  const preset = LIGHTING_PRESETS[presetId];
  const sunDir = useMemo(
    () => sunAnglesToDirection(preset.sunElevationDeg, preset.sunAzimuthDeg),
    [preset.sunElevationDeg, preset.sunAzimuthDeg]
  );

  const mat = useMemo(
    () =>
      createAtmosphericSkyMaterial({
        zenithColor: preset.zenithColor,
        horizonColor: preset.horizonColor,
        sunColor: preset.sunColor,
        sunDir,
        nightFactor: preset.nightFactor,
        cloudCover,
      }),
    [] // updated imperatively below to avoid shader recompiles!
  );

  useEffect(() => {
    mat.uniforms.uZenithColor.value.set(preset.zenithColor);
    mat.uniforms.uHorizonColor.value.set(preset.horizonColor);
    mat.uniforms.uSunColor.value.set(preset.sunColor);
    mat.uniforms.uSunDir.value.set(sunDir[0], sunDir[1], sunDir[2]).normalize();
    mat.uniforms.uNightFactor.value = preset.nightFactor;
    mat.uniforms.uCloudCover.value = cloudCover;
  }, [mat, preset, sunDir, cloudCover]);

  useEffect(() => () => mat.dispose(), [mat]);

  useFrame((state) => {
    mat.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh name="phase13z_sky_dome" renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[radius, 32, 20]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
}

export function Phase13ZBiomeTerrain({
  archetype = "urban_heritage",
  isLunar = false,
  size = 680,
  position = [0, 0, 0],
  wetness = 0,
  presetId = "earth_noon",
}: {
  archetype?: RegionalTerrainArchetype;
  isLunar?: boolean;
  size?: number;
  position?: [number, number, number];
  wetness?: number;
  presetId?: LightingPresetId;
}) {
  const palette = BIOME_SURFACE_PALETTES[archetype];
  const preset = LIGHTING_PRESETS[presetId];
  const sunDir = useMemo(
    () => sunAnglesToDirection(preset.sunElevationDeg, preset.sunAzimuthDeg),
    [preset.sunElevationDeg, preset.sunAzimuthDeg]
  );

  const mat = useMemo(
    () =>
      createBiomeTerrainMaterial({
        primaryColor: isLunar ? "#646973" : palette.primaryColor,
        secondaryColor: isLunar ? "#8d929c" : palette.secondaryColor,
        rockColor: isLunar ? "#3d424b" : palette.rockColor,
        noiseScale: isLunar ? 0.035 : palette.noiseScale,
        wetness,
        sunDir,
        isLunar,
      }),
    []
  );

  useEffect(() => {
    mat.uniforms.uPrimary.value.set(isLunar ? "#646973" : palette.primaryColor);
    mat.uniforms.uSecondary.value.set(isLunar ? "#8d929c" : palette.secondaryColor);
    mat.uniforms.uRock.value.set(isLunar ? "#3d424b" : palette.rockColor);
    mat.uniforms.uNoiseScale.value = isLunar ? 0.035 : palette.noiseScale;
    mat.uniforms.uWetness.value = wetness;
    mat.uniforms.uSunDir.value.set(sunDir[0], sunDir[1], sunDir[2]).normalize();
    mat.uniforms.uIsLunar.value = isLunar ? 1.0 : 0.0;
  }, [mat, palette, wetness, sunDir, isLunar]);

  useEffect(() => () => mat.dispose(), [mat]);

  return (
    <mesh
      name={isLunar ? "phase13z_lunar_terrain" : `phase13z_terrain_${archetype}`}
      position={position}
      rotation={[-Math.PI / 2, 0, 0]}
      receiveShadow
    >
      <planeGeometry args={[size, size, 1, 1]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
}

export function Phase13ZWaterSurface({
  archetype = "coastal",
  position = [315, 0.04, -80],
  width = 128,
  length = 560,
  presetId = "earth_noon",
}: {
  archetype?: RegionalTerrainArchetype;
  position?: [number, number, number];
  width?: number;
  length?: number;
  presetId?: LightingPresetId;
}) {
  const tier = useMemo(() => detectGraphicsTier(), []);
  const prof = GRAPHICS_QUALITY_PROFILES[tier];
  const palette = BIOME_SURFACE_PALETTES[archetype];
  const preset = LIGHTING_PRESETS[presetId];
  const sunDir = useMemo(
    () => sunAnglesToDirection(preset.sunElevationDeg, preset.sunAzimuthDeg),
    [preset.sunElevationDeg, preset.sunAzimuthDeg]
  );

  const mat = useMemo(
    () =>
      createFresnelWaterMaterial({
        shallowColor: palette.waterShallowColor,
        deepColor: palette.waterDeepColor,
        sunDir,
        enableFoam: prof.enableFoam,
      }),
    []
  );

  useEffect(() => {
    mat.uniforms.uShallow.value.set(palette.waterShallowColor);
    mat.uniforms.uDeep.value.set(palette.waterDeepColor);
    mat.uniforms.uSunDir.value.set(sunDir[0], sunDir[1], sunDir[2]).normalize();
  }, [mat, palette, sunDir]);

  useEffect(() => () => mat.dispose(), [mat]);

  useFrame((state) => {
    mat.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh name={`phase13z_water_${archetype}`} position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[width, length, prof.waterSegments, prof.waterSegments]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
}

/**
 * GPU wind-animated InstancedMesh vegetation (1 draw call for 280–860 regional tufts!).
 * Strictly clears main roads and spawn zones deterministically.
 */
export function Phase13ZInstancedGrass({
  archetype = "urban_heritage",
  seed = 101,
  radius = 120,
  roadClearHalfWidth = 11.5,
  windStrength = 0.22,
}: {
  archetype?: RegionalTerrainArchetype;
  seed?: number;
  radius?: number;
  roadClearHalfWidth?: number;
  windStrength?: number;
}) {
  const tier = useMemo(() => detectGraphicsTier(), []);
  const prof = GRAPHICS_QUALITY_PROFILES[tier];
  const palette = BIOME_SURFACE_PALETTES[archetype];
  const count = Math.max(40, Math.round(prof.grassInstanceCount * palette.grassDensityMult));
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const geo = useMemo(() => {
    // 2 crossed blade cards merged per tuft for natural 360° silhouette
    const g = new THREE.ConeGeometry(0.18, 0.72, 3, 1);
    g.translate(0, 0.36, 0);
    return g;
  }, []);

  const mat = useMemo(
    () => createSwayingFoliageMaterial(palette.grassBaseColor, palette.grassTipColor),
    []
  );

  useEffect(() => {
    mat.uniforms.uBaseColor.value.set(palette.grassBaseColor);
    mat.uniforms.uTipColor.value.set(palette.grassTipColor);
    mat.uniforms.uWindStrength.value = windStrength;
  }, [mat, palette, windStrength]);

  useEffect(() => {
    const inst = meshRef.current;
    if (!inst) return;
    const rng = mulberry32(seed);
    const dummy = new THREE.Object3D();
    let placed = 0;
    let guard = 0;
    while (placed < count && guard < count * 8) {
      guard++;
      const x = (rng() - 0.5) * radius * 2;
      const z = (rng() - 0.5) * radius * 2;
      // Clear main road crossbars & player spawn corridors
      if (Math.abs(x) < roadClearHalfWidth || Math.abs(z) < roadClearHalfWidth) continue;
      if (Math.hypot(x - 16, z - 108) < 12) continue;
      if (Math.hypot(x - 18, z - 96) < 8) continue;
      if (Math.hypot(x, z - 24) < 10) continue;
      if (Math.hypot(x + 24, z - 4) < 9.5 || Math.hypot(x - 26, z + 4) < 9.5) continue;

      const s = 0.55 + rng() * 1.15;
      dummy.position.set(x, 0, z);
      dummy.rotation.set((rng() - 0.5) * 0.14, rng() * Math.PI * 2, (rng() - 0.5) * 0.14);
      dummy.scale.set(s * 0.85, s * (0.75 + rng() * 0.9), s * 0.85);
      dummy.updateMatrix();
      inst.setMatrixAt(placed, dummy.matrix);
      placed++;
    }
    inst.count = placed;
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
  }, [count, seed, radius, roadClearHalfWidth]);

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame((state) => {
    mat.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <instancedMesh
      ref={meshRef}
      name={`phase13z_grass_${archetype}`}
      args={[geo, mat, count]}
      frustumCulled={false}
    />
  );
}

/**
 * Framed Futuristic Holographic Telemetry Console (HQ, School Science Lab, Launch & Moon).
 * Restrained cyan/amber Fresnel + scanlines with brushed-metal frame — zero neon washout.
 */
export function Phase13ZHologramConsole({
  position = [0, 0, 0],
  rotationY = 0,
  color = "#38bdf8",
  scale = 1.0,
}: {
  position?: [number, number, number];
  rotationY?: number;
  color?: string;
  scale?: number;
}) {
  const holoMat = useMemo(() => createHologramMaterial(color), [color]);
  const metal = useMemo(() => getBrushedMetalPbrSet(1, 1), []);
  const spireRef = useRef<THREE.Mesh>(null);

  useEffect(() => () => holoMat.dispose(), [holoMat]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    holoMat.uniforms.uTime.value = t;
    if (spireRef.current) {
      spireRef.current.position.y = 2.05 + Math.sin(t * 2.1) * 0.08;
      spireRef.current.rotation.y = t * 0.6;
    }
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Brushed-metal base pedestal */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 1.1, 0.55]} />
        <meshStandardMaterial
          map={metal.map}
          roughnessMap={metal.roughnessMap}
          bumpMap={metal.bumpMap}
          bumpScale={0.015}
          color="#334155"
          metalness={0.78}
          roughness={0.34}
        />
      </mesh>
      {/* Projected holographic display pane */}
      <mesh position={[0, 1.95, 0]}>
        <planeGeometry args={[2.1, 1.15]} />
        <primitive object={holoMat} attach="material" />
      </mesh>
      {/* Restrained 3D telemetry octahedron (non-ring silhouette) */}
      <mesh ref={spireRef} position={[0, 2.05, 0.18]}>
        <octahedronGeometry args={[0.18, 0]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.72} />
      </mesh>
    </group>
  );
}

/**
 * Low-gravity Lunar mineral dust wisps or subtle Earth atmospheric motes.
 * Uses a single BufferGeometry Points draw call — zero per-frame allocations!
 */
export function Phase13ZAmbientVfx({
  mode = "lunar_dust",
  radius = 75,
  height = 14,
  color = "#cbd5e1",
}: {
  mode?: "lunar_dust" | "earth_motes";
  radius?: number;
  height?: number;
  color?: string;
}) {
  const tier = useMemo(() => detectGraphicsTier(), []);
  const count = GRAPHICS_QUALITY_PROFILES[tier].dustParticleCount;
  const ptsRef = useRef<THREE.Points>(null);

  const geo = useMemo(() => {
    const rng = mulberry32(mode === "lunar_dust" ? 771 : 332);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rng() - 0.5) * radius * 2;
      pos[i * 3 + 1] = 0.4 + rng() * height;
      pos[i * 3 + 2] = (rng() - 0.5) * radius * 2;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [count, radius, height, mode]);

  useEffect(() => () => geo.dispose(), [geo]);

  useFrame((_, delta) => {
    if (!ptsRef.current) return;
    const dt = Math.min(delta, 0.05);
    ptsRef.current.rotation.y += dt * (mode === "lunar_dust" ? 0.012 : 0.02);
  });

  return (
    <points ref={ptsRef} geometry={geo} name={`phase13z_vfx_${mode}`}>
      <pointsMaterial
        color={color}
        size={mode === "lunar_dust" ? 0.24 : 0.18}
        transparent
        opacity={mode === "lunar_dust" ? 0.34 : 0.28}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

/**
 * Supersonic Mach-diamond rocket exhaust cone (5-beat ignition silhouette — no spinning torus!).
 */
export function Phase13ZThrusterPlume({
  position = [0, 0, 0],
  throttle = 0.0,
  radius = 1.1,
  length = 11,
}: {
  position?: [number, number, number];
  throttle: number;
  radius?: number;
  length?: number;
}) {
  const mat = useMemo(() => createThrusterPlumeMaterial(), []);
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame((state) => {
    mat.uniforms.uTime.value = state.clock.elapsedTime;
    mat.uniforms.uThrottle.value = throttle;
  });

  if (throttle <= 0.02) return null;
  return (
    <mesh position={[position[0], position[1] - length * 0.5, position[2]]} rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[radius, length, 16, 1, true]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
}
