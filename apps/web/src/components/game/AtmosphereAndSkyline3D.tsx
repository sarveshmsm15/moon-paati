"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export type QualityTier = "low" | "medium" | "high" | "ultra";
export type TimeOfDayMode = "auto" | "sunrise" | "day" | "sunset" | "night";
export type WeatherMode = "clear" | "aurora" | "meteor" | "dust" | "rain";

interface DynamicAtmosphereProps {
  timeMode: TimeOfDayMode;
  weather: WeatherMode;
  quality: QualityTier;
}

/**
 * Dynamic Day/Night lighting + Fog + Weather particle system.
 * Uses zero pointLights for locked 60 FPS across phones, tablets & desktops.
 */
function DynamicAtmosphereInner({ timeMode, weather, quality }: DynamicAtmosphereProps) {
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const weatherRef = useRef<THREE.Points>(null);

  const particleCount = quality === "low" ? 80 : quality === "medium" ? 180 : quality === "high" ? 320 : 480;

  const weatherGeo = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pos[i * 3] = (Math.sin(i * 19.3) * 0.5) * 180;
      pos[i * 3 + 1] = ((i * 7.1) % 45) + 1;
      pos[i * 3 + 2] = (Math.cos(i * 23.7) * 0.5) * 180;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [particleCount]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    // Compute normalized time phase [0..1]
    const phase =
      timeMode === "sunrise"
        ? 0.22
        : timeMode === "day"
          ? 0.5
          : timeMode === "sunset"
            ? 0.78
            : timeMode === "night"
              ? 0.02
              : (t * 0.012) % 1;

    const sunAngle = phase * Math.PI * 2;
    const elev = Math.sin(sunAngle) * 0.5 + 0.5; // 0 = night, 1 = noon

    if (sunRef.current) {
      sunRef.current.position.set(Math.cos(sunAngle) * 42, 16 + elev * 38, Math.sin(sunAngle) * 32);
      sunRef.current.intensity = 1.35 + elev * 1.65;
      if (timeMode === "sunset" || (timeMode === "auto" && phase > 0.68 && phase < 0.85)) {
        sunRef.current.color.set("#FDBA74");
      } else if (timeMode === "sunrise" || (timeMode === "auto" && phase > 0.14 && phase < 0.3)) {
        sunRef.current.color.set("#FDE68A");
      } else if (timeMode === "night" || elev < 0.25) {
        sunRef.current.color.set("#93C5FD");
      } else {
        sunRef.current.color.set("#FFFDF5");
      }
    }

    if (hemiRef.current) {
      hemiRef.current.intensity = 0.85 + elev * 0.65;
      hemiRef.current.color.set(
        weather === "aurora" ? "#67E8F9" : elev < 0.3 ? "#64748B" : "#E2E8F0"
      );
    }

    if (fogRef.current) {
      if (weather === "dust") {
        fogRef.current.color.set("#291A0D");
        fogRef.current.near = 45;
        fogRef.current.far = 210;
      } else if (weather === "rain") {
        fogRef.current.color.set("#041122");
        fogRef.current.near = 65;
        fogRef.current.far = 240;
      } else if (timeMode === "sunset") {
        fogRef.current.color.set("#1C0C1E");
        fogRef.current.near = 95;
        fogRef.current.far = 310;
      } else {
        fogRef.current.color.set("#020410");
        fogRef.current.near = 115;
        fogRef.current.far = quality === "ultra" ? 420 : quality === "high" ? 360 : 310;
      }
    }

    if (weatherRef.current && weather !== "clear") {
      weatherRef.current.rotation.y += dt * (weather === "dust" ? 0.35 : 0.06);
      const posAttr = weatherRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const fallSpeed = weather === "rain" ? 26 : weather === "meteor" ? 20 : weather === "dust" ? 2.5 : 1.2;
      for (let i = 1; i < arr.length; i += 3) {
        arr[i] -= fallSpeed * dt;
        if (arr[i] < 0.5) arr[i] = 44;
      }
      posAttr.needsUpdate = true;
    }
  });

  const castShadow = quality === "high" || quality === "ultra";
  const shadowSize = quality === "ultra" ? 1024 : 512;

  return (
    <>
      <fog ref={fogRef} attach="fog" args={["#020410", 115, 340]} />
      <hemisphereLight ref={hemiRef} args={["#E2E8F0", "#3B4252", 1.25]} />
      <directionalLight
        ref={sunRef}
        position={[24, 30, 18]}
        intensity={2.45}
        color="#FFFDF5"
        castShadow={castShadow}
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-left={-32}
        shadow-camera-right={32}
        shadow-camera-top={32}
        shadow-camera-bottom={-32}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-18, 12, -18]} intensity={0.72} color="#38BDF8" />

      {weather !== "clear" && (
        <points ref={weatherRef} geometry={weatherGeo}>
          <pointsMaterial
            size={weather === "meteor" ? 0.72 : weather === "aurora" ? 0.55 : weather === "dust" ? 0.38 : 0.28}
            color={
              weather === "rain"
                ? "#38BDF8"
                : weather === "dust"
                  ? "#F59E0B"
                  : weather === "meteor"
                    ? "#FDE047"
                    : "#E879F9"
            }
            transparent
            opacity={weather === "aurora" ? 0.6 : 0.78}
            depthWrite={false}
            sizeAttenuation
          />
        </points>
      )}
    </>
  );
}

export const DynamicAtmosphere = React.memo(DynamicAtmosphereInner);

/**
 * Colossal Neon Orbital Megacity Skyline Backdrop inspired by the attached concept art:
 * - GPU-instanced skyscraper spires with glowing neon cyan/magenta/gold bands
 * - Concentric glowing orbital hub rings & turquoise light cascades
 * - Giant backlit cratered crescent moon framing the horizon
 * - 4 live flying starships gliding smoothly across the sky!
 */
function OrbitalMegacityBackdrop3DInner({ quality }: { quality: QualityTier }) {
  const towersRef = useRef<THREE.InstancedMesh>(null);
  const stripsRef = useRef<THREE.InstancedMesh>(null);
  const shipsRef = useRef<Array<THREE.Group | null>>([]);
  const hubRingRef = useRef<THREE.Mesh>(null);

  const towerCount = quality === "low" ? 18 : quality === "medium" ? 28 : 42;

  const towerSpecs = useMemo(() => {
    return Array.from({ length: towerCount }, (_, i) => {
      const spread = (i / Math.max(1, towerCount - 1) - 0.5) * 185;
      const centerFactor = 1 - Math.abs(spread) / 110;
      const h = 24 + Math.max(0.1, centerFactor) * 92 + ((i * 17) % 28);
      const w = 5.5 + (i % 4) * 2.1;
      const z = -12 + ((i * 29) % 34) - 16;
      const color = i % 3 === 0 ? "#38BDF8" : i % 3 === 1 ? "#E879F9" : "#FACC15";
      return { x: spread, z, w, h, color };
    });
  }, [towerCount]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    if (towersRef.current) {
      towerSpecs.forEach((s, i) => {
        dummy.position.set(s.x, s.h * 0.5, s.z);
        dummy.scale.set(s.w, s.h, s.w * 0.85);
        dummy.rotation.set(0, (i % 5) * 0.12, 0);
        dummy.updateMatrix();
        towersRef.current!.setMatrixAt(i, dummy.matrix);
      });
      towersRef.current.instanceMatrix.needsUpdate = true;
    }
    if (stripsRef.current) {
      towerSpecs.forEach((s, i) => {
        dummy.position.set(s.x, s.h * 0.62, s.z + s.w * 0.46);
        dummy.scale.set(0.85, s.h * 0.46, 0.35);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        stripsRef.current!.setMatrixAt(i, dummy.matrix);
        col.set(s.color);
        stripsRef.current!.setColorAt(i, col);
      });
      stripsRef.current.instanceMatrix.needsUpdate = true;
      if (stripsRef.current.instanceColor) stripsRef.current.instanceColor.needsUpdate = true;
    }
  }, [towerSpecs]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (hubRingRef.current) {
      hubRingRef.current.rotation.z = t * 0.08;
    }
    shipsRef.current.forEach((g, i) => {
      if (!g) return;
      const dir = i % 2 === 0 ? 1 : -1;
      const speed = 14 + i * 3.5;
      const x = (((t * speed * dir + i * 70 + 180) % 360) + 360) % 360 - 180;
      g.position.set(x, 46 + i * 16 + Math.sin(t * 0.8 + i) * 3.5, -24 + (i - 1.5) * 26);
      g.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    });
  });

  return (
    <group position={[0, -2, -520]}>
      {/* Giant Backlit Horizon Moon Sphere */}
      <mesh position={[0, 125, -140]}>
        <sphereGeometry args={[185, 36, 28]} />
        <meshStandardMaterial color="#CBD5E1" emissive="#1E293B" emissiveIntensity={0.45} roughness={0.9} />
      </mesh>

      {/* Concentric Neon Orbital Hub Rings */}
      <mesh ref={hubRingRef} position={[0, 10, 26]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[62, 1.8, 8, 64]} />
        <meshBasicMaterial color="#E879F9" transparent opacity={0.85} />
      </mesh>
      <mesh position={[0, 6, 26]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[76, 1.2, 8, 64]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.72} />
      </mesh>

      {/* 3 Luminous Turquoise Light-Cascade Energy Pillars */}
      {[-36, 0, 36].map((cx) => (
        <mesh key={cx} position={[cx, 6, 56]}>
          <planeGeometry args={[11, 26]} />
          <meshBasicMaterial color="#22D3EE" transparent opacity={0.55} side={2} />
        </mesh>
      ))}

      {/* GPU-Instanced Futuristic Skyscraper Spires (1 draw call!) */}
      <instancedMesh ref={towersRef} args={[undefined, undefined, towerCount]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#0F172A" metalness={0.75} roughness={0.28} />
      </instancedMesh>

      {/* GPU-Instanced Glowing Neon Tower Strips (1 draw call!) */}
      <instancedMesh ref={stripsRef} args={[undefined, undefined, towerCount]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#FFFFFF" />
      </instancedMesh>

      {/* Live Flying Starship Skyway Traffic */}
      {[0, 1, 2, 3].map((i) => (
        <group
          key={i}
          ref={(el) => {
            shipsRef.current[i] = el;
          }}
        >
          <mesh>
            <boxGeometry args={[5.8, 2.8, 16.5]} />
            <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0, -8.5]}>
            <boxGeometry args={[3.8, 1.1, 1.2]} />
            <meshBasicMaterial color={i % 2 === 0 ? "#38BDF8" : "#E879F9"} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export const OrbitalMegacityBackdrop3D = React.memo(OrbitalMegacityBackdrop3DInner);
