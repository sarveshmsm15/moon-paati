"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import * as THREE from "three";
import { GlbModel } from "@/components/game/GlbModel";
import PromotedSketchfabCluster from "@/components/game/PromotedSketchfabCluster";
import Phase13YAssetCluster from "@/components/game/Phase13YAssetCluster";
import { Phase13ZIbl } from "@/components/graphics/Phase13ZIbl";
import { Phase13ZDiagnostics } from "@/components/graphics/Phase13ZDiagnostics";
import {
  Phase13ZHologramConsole,
  Phase13ZSkyDome,
  Phase13ZThrusterPlume,
} from "@/components/graphics/Phase13ZEnvironment";
import { getConcretePadPbrSet } from "@/components/graphics/phase13zTextures";

export type LaunchCamMode = "pad" | "tower" | "wide" | "follow" | "free";
export type CampaignSceneId = "recruitment" | "training" | "engineering" | "control" | "launch" | "log";

export interface LaunchVfxSceneProps {
  activeScene: CampaignSceneId;
  launchStep: number; // 1..20
  hasEngineFault: boolean;
  hasElectricalFault: boolean;
  hasActiveFire: boolean;
  camMode: LaunchCamMode;
  windStrength?: number;
}

/** Soft radial cloud texture so smoke & fire look wispy and photorealistic — ZERO blocky facets! */
function createSoftGlowTexture(inner: string, mid: string, outer: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, inner);
    g.addColorStop(0.42, mid);
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function SoftParticlePlume({
  ignitionLevel,
  ascentY,
  hasEngineFault,
  hasElectricalFault,
  hasActiveFire,
  windStrength,
}: {
  ignitionLevel: number;
  ascentY: number;
  hasEngineFault: boolean;
  hasElectricalFault: boolean;
  hasActiveFire: boolean;
  windStrength: number;
}) {
  const smokeGeoRef = useRef<THREE.BufferGeometry | null>(null);
  const fireGeoRef = useRef<THREE.BufferGeometry | null>(null);
  const sparkGeoRef = useRef<THREE.BufferGeometry | null>(null);

  const smokeTex = useMemo(
    () =>
      createSoftGlowTexture(
        "rgba(226, 232, 240, 0.42)",
        "rgba(148, 163, 184, 0.22)",
        "rgba(30, 41, 59, 0)"
      ),
    []
  );
  const fireTex = useMemo(
    () =>
      createSoftGlowTexture(
        "rgba(255, 250, 210, 0.95)",
        "rgba(249, 115, 22, 0.65)",
        "rgba(185, 28, 28, 0)"
      ),
    []
  );
  const sparkTex = useMemo(
    () =>
      createSoftGlowTexture(
        "rgba(254, 240, 138, 1)",
        "rgba(251, 191, 36, 0.55)",
        "rgba(245, 158, 11, 0)"
      ),
    []
  );

  useEffect(() => {
    return () => {
      smokeTex.dispose();
      fireTex.dispose();
      sparkTex.dispose();
    };
  }, [smokeTex, fireTex, sparkTex]);

  const smokeCount = 150;
  const fireCount = 75;
  const sparkCount = 48;

  const smokeSeeds = useMemo(
    () =>
      Array.from({ length: smokeCount }, (_, i) => ({
        angle: (i / smokeCount) * Math.PI * 2 + Math.random() * 0.5,
        phase: Math.random(),
        spread: 1.5 + Math.random() * 14,
        speed: 0.16 + Math.random() * 0.3,
      })),
    []
  );

  const fireSeeds = useMemo(
    () =>
      Array.from({ length: fireCount }, () => ({
        angle: Math.random() * Math.PI * 2,
        phase: Math.random(),
        spread: Math.random() * 1.4,
        speed: 1.8 + Math.random() * 1.8,
      })),
    []
  );

  const sparkSeeds = useMemo(
    () =>
      Array.from({ length: sparkCount }, () => ({
        angle: Math.random() * Math.PI * 2,
        phase: Math.random(),
        radius: 0.8 + Math.random() * 5.2,
        speed: 0.9 + Math.random() * 1.4,
      })),
    []
  );

  const smokePositions = useMemo(() => new Float32Array(smokeCount * 3), []);
  const firePositions = useMemo(() => new Float32Array(fireCount * 3), []);
  const sparkPositions = useMemo(() => new Float32Array(sparkCount * 3), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const showSmoke = ignitionLevel > 0.05 || hasActiveFire;
    const showFire = ignitionLevel > 0.08 || hasActiveFire;
    const showSparks = showFire || hasElectricalFault || hasEngineFault;

    // 1. Soft Wispy Ground Smoke & Steam (never hides the rocket!)
    for (let i = 0; i < smokeCount; i++) {
      const s = smokeSeeds[i];
      if (!showSmoke) {
        smokePositions[i * 3 + 1] = -999;
      } else {
        const life = (s.phase + t * s.speed) % 1;
        const r = 1.6 + life * s.spread * (0.65 + ignitionLevel * 0.9);
        smokePositions[i * 3] = Math.cos(s.angle) * r + life * 6.0 * windStrength;
        smokePositions[i * 3 + 1] = 0.6 + life * (hasActiveFire ? 10 : 5.5 + ignitionLevel * 3.5);
        smokePositions[i * 3 + 2] = Math.sin(s.angle) * r * 0.85;
      }
    }
    if (smokeGeoRef.current) smokeGeoRef.current.attributes.position.needsUpdate = true;

    // 2. Layered Hot Rocket Exhaust Plume / Equipment Fire
    for (let i = 0; i < fireCount; i++) {
      const f = fireSeeds[i];
      if (!showFire) {
        firePositions[i * 3 + 1] = -999;
      } else {
        const life = (f.phase + t * f.speed) % 1;
        const r = f.spread * (0.25 + life * 1.15);
        firePositions[i * 3] = Math.cos(f.angle + t * 2) * r;
        firePositions[i * 3 + 1] = hasActiveFire && ignitionLevel < 0.15
          ? 1.2 + life * 5.2
          : Math.max(0.25, ascentY + 1.8 - life * (4.2 + ignitionLevel * 6.5));
        firePositions[i * 3 + 2] = Math.sin(f.angle + t * 2) * r;
      }
    }
    if (fireGeoRef.current) fireGeoRef.current.attributes.position.needsUpdate = true;

    // 3. Soft Glowing Embers & Sparks
    for (let i = 0; i < sparkCount; i++) {
      const sp = sparkSeeds[i];
      if (!showSparks) {
        sparkPositions[i * 3 + 1] = -999;
      } else {
        const life = (sp.phase + t * sp.speed) % 1;
        sparkPositions[i * 3] = Math.cos(sp.angle) * sp.radius * life + (hasElectricalFault ? 3.5 : 0);
        sparkPositions[i * 3 + 1] = 1.4 + life * 11;
        sparkPositions[i * 3 + 2] = Math.sin(sp.angle) * sp.radius * life;
      }
    }
    if (sparkGeoRef.current) sparkGeoRef.current.attributes.position.needsUpdate = true;
  });

  return (
    <group>
      <points frustumCulled={false}>
        <bufferGeometry ref={smokeGeoRef}>
          <bufferAttribute attach="attributes-position" args={[smokePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={smokeTex}
          size={11}
          transparent
          opacity={0.45}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      <points frustumCulled={false}>
        <bufferGeometry ref={fireGeoRef}>
          <bufferAttribute attach="attributes-position" args={[firePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={fireTex}
          size={6.5}
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      <points frustumCulled={false}>
        <bufferGeometry ref={sparkGeoRef}>
          <bufferAttribute attach="attributes-position" args={[sparkPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={sparkTex}
          size={1.6}
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      {(ignitionLevel > 0.08 || hasActiveFire) && (
        <pointLight
          position={[0, Math.max(2.5, ascentY + 2), 0]}
          color="#fb923c"
          intensity={32 + ignitionLevel * 42}
          distance={70}
          decay={2}
        />
      )}
    </group>
  );
}

function SceneCameraAndWorld({
  activeScene,
  launchStep,
  hasEngineFault,
  hasElectricalFault,
  hasActiveFire,
  camMode,
  windStrength = 1,
}: LaunchVfxSceneProps) {
  const { camera } = useThree();
  const rocketRef = useRef<THREE.Group | null>(null);
  const bounceLightRef = useRef<THREE.PointLight | null>(null);
  const ascentRef = useRef(0);
  const userOrbitedRef = useRef(false);

  const ignitionLevel =
    launchStep >= 12 ? 1.0 : launchStep >= 10 ? 0.65 : hasEngineFault ? 0.35 : 0.0;
  const targetAscent =
    launchStep >= 17 ? 52 : launchStep >= 14 ? 32 : launchStep >= 13 ? 18 : launchStep >= 12 ? 8 : 0;

  // Reset free-orbit override whenever user switches scene or camera button
  useEffect(() => {
    userOrbitedRef.current = camMode === "free";
  }, [activeScene, camMode]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    ascentRef.current += (targetAscent - ascentRef.current) * (1 - Math.exp(-1.5 * dt));

    if (rocketRef.current) {
      const shake = ignitionLevel * 0.14;
      rocketRef.current.position.set(
        Math.sin(t * 40) * shake,
        ascentRef.current,
        Math.cos(t * 36) * shake
      );
    }
    if (bounceLightRef.current) {
      bounceLightRef.current.position.y = 3.0 + ascentRef.current * 0.4;
    }

    if (!userOrbitedRef.current) {
      let desiredPos: [number, number, number] = [28, 12, 32];
      let lookTarget: [number, number, number] = [0, 10, 0];

      if (activeScene === "recruitment") {
        desiredPos = [-22, 7.5, 22];
        lookTarget = [-15, 2.2, 12];
      } else if (activeScene === "training") {
        desiredPos = [24, 9, 24];
        lookTarget = [18, 2.6, 10];
      } else if (activeScene === "engineering") {
        desiredPos = [24, 6.5, -16];
        lookTarget = [12, 2.4, -6];
      } else if (activeScene === "control") {
        desiredPos = [-36, 11, 24];
        lookTarget = [-24, 4, 14];
      } else if (camMode === "tower") {
        desiredPos = [12, 20 + ascentRef.current * 0.4, 18];
        lookTarget = [0, 10 + ascentRef.current * 0.85, 0];
      } else if (camMode === "follow") {
        desiredPos = [26, 16 + ascentRef.current * 0.9, 32];
        lookTarget = [0, 9 + ascentRef.current * 0.85, 0];
      } else if (camMode === "wide") {
        desiredPos = [52, 26 + ascentRef.current * 0.3, 52];
        lookTarget = [0, 10 + ascentRef.current * 0.5, 0];
      } else {
        desiredPos = [40, 18, 46];
        lookTarget = [0, 12 + ascentRef.current * 0.8, 0];
      }

      camera.position.lerp(new THREE.Vector3(...desiredPos), 1 - Math.exp(-3.0 * dt));
      camera.lookAt(...lookTarget);
    }
  });

  return (
    <group>
      <Stars radius={240} depth={80} count={1800} factor={3} fade speed={0.5} />

      {/* Grounded Aerospace Campus Apron */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <circleGeometry args={[120, 64]} />
        <meshStandardMaterial color="#0f172a" roughness={0.92} metalness={0.18} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[12.5, 13.6, 48]} />
        <meshBasicMaterial color={hasEngineFault || hasActiveFire ? "#ef4444" : "#d4af37"} side={THREE.DoubleSide} />
      </mesh>

      {/* Scene 5 / Centerpiece: Falcon 9 & Launch Tower */}
      <group ref={rocketRef}>
        <Suspense fallback={null}>
          <GlbModel file="ws_falcon9_pad.glb" scale={1.0} />
        </Suspense>
      </group>

      {/* Scene 1: Recruitment Hologram Console */}
      <group position={[-15, 0, 12]} rotation={[0, 0.65, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="ws_hologram_console.glb" scale={1.35} />
        </Suspense>
      </group>

      {/* Scene 2: Training & Space Capsule Bay */}
      <group position={[18, 0, 10]} rotation={[0, -0.5, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="ws_space_capsule.glb" scale={1.15} />
        </Suspense>
      </group>

      {/* Scene 3: Emergency Fire Truck & Fuel Tanker */}
      <group position={[-20, 0, -6]} rotation={[0, 1.1, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="ws_fire_truck.glb" scale={1.25} />
        </Suspense>
      </group>
      <group position={[19, 0, -8]} rotation={[0, -1.2, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="ws_fuel_tanker.glb" scale={1.25} />
        </Suspense>
      </group>

      {/* Twin Pad Floodlight Towers */}
      <group position={[-14, 0, -16]} rotation={[0, 0.7, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="ws_floodlight.glb" scale={1.35} />
        </Suspense>
      </group>
      <group position={[14, 0, -17]} rotation={[0, -0.7, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="ws_floodlight.glb" scale={1.35} />
        </Suspense>
      </group>

      {/* Scene 4: Mission Control Satellite Dish */}
      <group position={[-28, 0, 14]} rotation={[0, 0.9, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="ws_satellite_dish.glb" scale={1.2} />
        </Suspense>
      </group>

      {/* Spacecraft Assembly Hangar (optimized from 43.7 MB → 6.3 MB in Blender 5.3) */}
      <group position={[34, 0, -24]} rotation={[0, -0.65, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="ws_space_hangar.glb" scale={1.45} />
        </Suspense>
      </group>

      {/* Soft Realistic Exhaust, Fire, Smoke & Sparks */}
      <SoftParticlePlume
        ignitionLevel={ignitionLevel}
        ascentY={ascentRef.current}
        hasEngineFault={hasEngineFault}
        hasElectricalFault={hasElectricalFault}
        hasActiveFire={hasActiveFire}
        windStrength={windStrength}
      />

      <OrbitControls
        enableDamping
        dampingFactor={0.07}
        maxPolarAngle={Math.PI * 0.49}
        minDistance={6}
        maxDistance={120}
        onStart={() => {
          userOrbitedRef.current = true;
        }}
      />

      <ambientLight intensity={0.34} color="#dbeafe" />
      <directionalLight position={[42, 68, 32]} intensity={1.72} color="#fff7ed" />
      <directionalLight position={[-35, 22, -45]} intensity={0.85} color="#38bdf8" />
      <Phase13ZIbl intensity={0.68} exposure={0.98} />
      <Phase13ZSkyDome presetId="launch_twilight" cloudCover={0.28} radius={340} />
      <Phase13ZDiagnostics sceneName="launch_complex" />
      <Phase13ZHologramConsole position={[-10, 0, 12]} rotationY={0.65} color="#f59e0b" scale={0.95} />
      <LaunchPadConcreteApron />
      <Phase13ZThrusterPlume
        position={[0, 2.2 + ascentRef.current, 0]}
        throttle={Math.min(1, ignitionLevel)}
        radius={1.4}
        length={14}
      />
      {/* Phase 13AB: Pad ignition ground bounce light & expanding exhaust dust ring */}
      {ignitionLevel > 0.05 && (
        <group>
          <pointLight
            ref={bounceLightRef}
            position={[0, 3.0, 0]}
            color="#fdba74"
            intensity={ignitionLevel * 18}
            distance={36}
            decay={2}
          />
          <mesh position={[0, 0.28, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.5, 4.5 + ignitionLevel * 9.5, 28]} />
            <meshBasicMaterial
              color="#fed7aa"
              transparent
              opacity={Math.min(0.45, ignitionLevel * 0.42)}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}
      <PromotedSketchfabCluster zone="launch" position={[0, 0, 0]} offset={0} limit={6} scale={0.95} />
      <PromotedSketchfabCluster zone="launch" position={[0, 0, -28]} offset={6} limit={4} scale={0.95} />
      <Phase13YAssetCluster environment="launch" zoneId="launch_complex" maxItems={20} />
    </group>
  );
}

function LaunchPadConcreteApron() {
  const tex = React.useMemo(() => getConcretePadPbrSet(6, 6), []);
  return (
    <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[48, 36]} />
      <meshStandardMaterial
        map={tex.map}
        roughnessMap={tex.roughnessMap}
        bumpMap={tex.bumpMap}
        bumpScale={0.04}
        color="#64748b"
        roughness={0.82}
        metalness={0.18}
      />
    </mesh>
  );
}

export function LaunchVfxScene(props: LaunchVfxSceneProps) {
  return (
    <div className="w-full h-full relative bg-[#030712]">
      <Canvas camera={{ position: [28, 11, 32], fov: 46, near: 0.5, far: 450 }} dpr={[1, 1.5]}>
        <color attach="background" args={["#040916"]} />
        <fog attach="fog" args={["#040916", 65, 220]} />
        <SceneCameraAndWorld {...props} />
      </Canvas>
    </div>
  );
}
