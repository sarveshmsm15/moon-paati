"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { GlbModel } from "@/components/game/GlbModel";
import { getAssetPath } from "@/lib/assetPath";
import {
  collectProceduralHumanLimbs,
  computeHumanRigNormalization,
} from "@/components/earth/earthCharacterAndVehicleRigs";

export type CockpitCamMode = "first_person" | "cabin" | "eva";

function EarthOutside() {
  const earthRef = useRef<THREE.Mesh>(null);
  const cloudRef = useRef<THREE.Mesh>(null);
  const moonRef = useRef<THREE.Group>(null);

  const earthTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext("2d");
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 0, 512);
      grad.addColorStop(0, "#0f172a");
      grad.addColorStop(0.25, "#0369a1");
      grad.addColorStop(0.55, "#0284c7");
      grad.addColorStop(0.85, "#1e3a8a");
      grad.addColorStop(1, "#020617");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1024, 512);

      ctx.fillStyle = "#15803d";
      for (let i = 0; i < 28; i++) {
        ctx.beginPath();
        ctx.ellipse(
          (i * 117 + 70) % 980,
          90 + ((i * 73) % 330),
          38 + (i % 5) * 18,
          22 + (i % 4) * 12,
          (i % 6) * 0.45,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.fillStyle = "#854d0e";
      for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.ellipse(
          (i * 163 + 120) % 940,
          140 + ((i * 61) % 220),
          20 + (i % 3) * 12,
          12 + (i % 3) * 8,
          0.3,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255,255,255,0.34)";
      for (let i = 0; i < 42; i++) {
        ctx.beginPath();
        ctx.ellipse((i * 149) % 1000, (i * 53) % 480, 58 + (i % 4) * 20, 7, 0.12, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    if (earthRef.current) earthRef.current.rotation.y += dt * 0.055;
    if (cloudRef.current) cloudRef.current.rotation.y += dt * 0.075;
    if (moonRef.current) {
      moonRef.current.position.x = -11 + Math.sin(t * 0.15) * 1.4;
      moonRef.current.position.y = 6.8 + Math.cos(t * 0.12) * 0.5;
      moonRef.current.rotation.y += dt * 0.08;
    }
  });

  return (
    <group>
      <group position={[-1.5, 1.4, -27]}>
        <mesh ref={earthRef}>
          <sphereGeometry args={[12.5, 48, 32]} />
          <meshStandardMaterial map={earthTex} roughness={0.55} metalness={0.1} />
        </mesh>
        <mesh ref={cloudRef}>
          <sphereGeometry args={[12.78, 40, 28]} />
          <meshBasicMaterial color="#bae6fd" transparent opacity={0.18} depthWrite={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[13.25, 36, 24]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.1} side={THREE.BackSide} depthWrite={false} />
        </mesh>
      </group>
      <group ref={moonRef} position={[-11, 6.8, -32]}>
        <mesh>
          <sphereGeometry args={[1.6, 24, 18]} />
          <meshStandardMaterial color="#e2e8f0" emissive="#94a3b8" emissiveIntensity={0.25} roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}

function ExteriorMissionProp({ missionId }: { missionId?: string }) {
  const ref = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ref.current) {
      ref.current.rotation.z = Math.sin(t * 0.55) * 0.12;
      ref.current.rotation.y = Math.sin(t * 0.3) * 0.25 - 0.35;
      ref.current.position.y = 2.0 + Math.sin(t * 1.1) * 0.22;
    }
    if (beaconRef.current) {
      const pulse = 0.6 + Math.abs(Math.sin(t * 3.5)) * 1.8;
      (beaconRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse;
    }
  });

  if (missionId === "orb_04") {
    return (
      <group ref={ref} position={[0, 2.0, -8.2]}>
        <Suspense fallback={null}>
          <GlbModel file="se_space_station.glb" scale={1} />
        </Suspense>
        <mesh ref={beaconRef}>
          <torusGeometry args={[1.35, 0.05, 8, 28]} />
          <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={1.6} />
        </mesh>
      </group>
    );
  }
  if (missionId === "orb_02" || missionId === "orb_03") {
    return (
      <group ref={ref} position={[1.2, 2.0, -7.2]}>
        <Suspense fallback={null}>
          <GlbModel file="se_satellite.glb" scale={1} />
        </Suspense>
      </group>
    );
  }
  return (
    <group ref={ref} position={[3.0, 2.3, -10.2]} rotation={[0.1, -0.5, 0.1]}>
      <Suspense fallback={null}>
        <GlbModel file="se_space_shuttle.glb" scale={1} />
      </Suspense>
      <group position={[-7.5, -0.8, -5.0]}>
        <Suspense fallback={null}>
          <GlbModel file="se_asteroid_01.glb" scale={1} />
        </Suspense>
      </group>
    </group>
  );
}

function RexEvaAstronaut() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.position.y = 1.65 + Math.sin(t * 1.4) * 0.14;
    ref.current.rotation.z = Math.sin(t * 0.9) * 0.08;
    ref.current.rotation.y = Math.PI + Math.sin(t * 0.5) * 0.2;
  });
  return (
    <group>
      <group ref={ref} position={[-0.7, 1.65, -4.8]} scale={0.75}>
        <Suspense fallback={null}>
          <GlbModel file="astronaut_hq.glb" scale={1} />
        </Suspense>
      </group>
      <mesh position={[-0.35, 1.45, -3.8]} rotation={[0.18, -0.32, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 2.2, 6]} />
        <meshStandardMaterial color="#facc15" emissive="#f59e0b" emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

/**
 * Live 3D Digital Mission Elapsed Time & TLI Countdown Board mounted inside the Space Room.
 */
function MissionTimerBoard3D({
  activeSystemsCount,
  alertActive,
}: {
  activeSystemsCount: number;
  alertActive: boolean;
}) {
  const { canvas, tex } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 256;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return { canvas: c, tex: t };
  }, []);

  const lastTickRef = useRef(-1);

  useFrame(({ clock }) => {
    const secTotal = Math.floor(clock.getElapsedTime());
    if (secTotal === lastTickRef.current) return;
    lastTickRef.current = secTotal;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const metSec = secTotal + 252; // 00:04:12 starting mission elapsed time
    const mm = String(Math.floor(metSec / 60) % 60).padStart(2, "0");
    const ss = String(metSec % 60).padStart(2, "0");
    const tliRem = Math.max(0, 180 - (secTotal % 180));
    const tliM = String(Math.floor(tliRem / 60)).padStart(2, "0");
    const tliS = String(tliRem % 60).padStart(2, "0");

    ctx.fillStyle = "#040b18";
    ctx.fillRect(0, 0, 1024, 256);

    ctx.strokeStyle = alertActive ? "#ef4444" : "#38bdf8";
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 1008, 240);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 24px monospace";
    ctx.fillText("WILDARION ORBITAL COMMAND  •  MET", 36, 48);

    ctx.fillStyle = alertActive ? "#fca5a5" : "#38bdf8";
    ctx.font = "bold 76px monospace";
    ctx.fillText(`00:${mm}:${ss}`, 34, 134);

    ctx.fillStyle = "#facc15";
    ctx.font = "bold 48px monospace";
    ctx.fillText(`TLI  T-${tliM}:${tliS}`, 500, 126);

    ctx.fillStyle = "#34d399";
    ctx.font = "bold 26px monospace";
    ctx.fillText(
      `ALT 210.4 KM   |   VEL 7.67 KM/S   |   SYS ${activeSystemsCount}/8 ONLINE`,
      36,
      208
    );

    tex.needsUpdate = true;
  });

  useEffect(() => {
    return () => tex.dispose();
  }, [tex]);

  return (
    <group position={[0, 3.15, -3.1]}>
      <mesh>
        <boxGeometry args={[3.9, 1.02, 0.14]} />
        <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0, 0.08]}>
        <planeGeometry args={[3.72, 0.9]} />
        <meshBasicMaterial map={tex} />
      </mesh>
    </group>
  );
}

/**
 * 3D Seated Crew Member operating a dual-monitor space command workstation.
 */
function SeatedCrewWorkstation3D({
  modelFile,
  position,
  rotY,
  phaseOffset,
  stationLabel,
}: {
  modelFile: string;
  position: [number, number, number];
  rotY: number;
  phaseOffset: number;
  stationLabel: string;
}) {
  const gltf = useGLTF(getAssetPath(`/models/${modelFile}`));
  const { cloned, norm, limbs } = useMemo(() => {
    const c = cloneSkinned(gltf.scene);
    const n = computeHumanRigNormalization(c, 1.56);
    const l = collectProceduralHumanLimbs(c);
    return { cloned: c, norm: n, limbs: l };
  }, [gltf.scene]);

  const barRefs = useRef<Array<THREE.Mesh | null>>([]);
  const crewGroupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() + phaseOffset;
    if (limbs.head && limbs.baseRotations.has(limbs.head)) {
      limbs.head.rotation.y =
        limbs.baseRotations.get(limbs.head)!.y + Math.sin(t * 0.9) * 0.18;
    }
    if (limbs.leftArm && limbs.baseRotations.has(limbs.leftArm)) {
      limbs.leftArm.rotation.x =
        limbs.baseRotations.get(limbs.leftArm)!.x - 0.55 + Math.sin(t * 6.5) * 0.08;
    }
    if (limbs.rightArm && limbs.baseRotations.has(limbs.rightArm)) {
      limbs.rightArm.rotation.x =
        limbs.baseRotations.get(limbs.rightArm)!.x - 0.55 + Math.cos(t * 6.0) * 0.08;
    }
    if (limbs.spine && limbs.baseRotations.has(limbs.spine)) {
      limbs.spine.rotation.x =
        limbs.baseRotations.get(limbs.spine)!.x + Math.sin(t * 1.4) * 0.03;
    }
    for (let i = 0; i < barRefs.current.length; i++) {
      const m = barRefs.current[i];
      if (!m) continue;
      m.scale.y = 0.35 + Math.abs(Math.sin(t * 2.4 + i * 0.9)) * 0.65;
    }
  });

  return (
    <group position={position} rotation={[0, rotY, 0]} name={stationLabel}>
      {/* Workstation Desk */}
      <mesh position={[0, 0.72, -0.58]} castShadow receiveShadow>
        <boxGeometry args={[1.55, 0.08, 0.72]} />
        <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.3} />
      </mesh>
      <mesh position={[-0.68, 0.36, -0.58]}>
        <boxGeometry args={[0.08, 0.72, 0.62]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0.68, 0.36, -0.58]}>
        <boxGeometry args={[0.08, 0.72, 0.62]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* Glowing Keyboard Console */}
      <mesh position={[0, 0.77, -0.38]} rotation={[-0.12, 0, 0]}>
        <boxGeometry args={[0.62, 0.03, 0.22]} />
        <meshStandardMaterial color="#0f172a" emissive="#0284c7" emissiveIntensity={0.45} />
      </mesh>

      {/* Dual Angled Computer Monitors */}
      {[-0.36, 0.36].map((mx, mi) => (
        <group key={mi} position={[mx, 1.06, -0.74]} rotation={[0, mi === 0 ? 0.16 : -0.16, 0]}>
          <mesh>
            <boxGeometry args={[0.64, 0.42, 0.04]} />
            <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.024]}>
            <planeGeometry args={[0.58, 0.36]} />
            <meshBasicMaterial color={mi === 0 ? "#082f49" : "#064e3b"} />
          </mesh>
          {[-0.16, -0.05, 0.06, 0.17].map((bx, bi) => (
            <mesh
              key={bi}
              ref={(el) => {
                barRefs.current[mi * 4 + bi] = el;
              }}
              position={[bx, -0.02, 0.028]}
            >
              <boxGeometry args={[0.05, 0.22, 0.005]} />
              <meshBasicMaterial color={mi === 0 ? "#38bdf8" : "#34d399"} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Ergonomic Mission Chair */}
      <group position={[0, 0.46, 0.16]}>
        <mesh>
          <boxGeometry args={[0.56, 0.1, 0.54]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.23, 0]}>
          <cylinderGeometry args={[0.05, 0.08, 0.42, 8]} />
          <meshStandardMaterial color="#64748b" metalness={0.7} />
        </mesh>
        <mesh position={[0, 0.44, 0.24]} rotation={[-0.1, 0, 0]}>
          <boxGeometry args={[0.52, 0.82, 0.1]} />
          <meshStandardMaterial color="#334155" roughness={0.65} />
        </mesh>
      </group>

      {/* Seated 3D Crew Operator facing the dual monitors (-Z) */}
      <group ref={crewGroupRef} position={[0, 0.18, 0.12]} rotation={[0, Math.PI, 0]}>
        <group
          position={[0, norm.groundOffsetY * 0.72, 0]}
          rotation={[norm.rotX, 0, norm.rotZ]}
          scale={norm.scale * 0.88}
        >
          <primitive object={cloned} />
        </group>
      </group>
    </group>
  );
}

function AnimatedCockpitInstruments({
  activeSystems,
  alertActive,
}: {
  activeSystems: string[];
  alertActive: boolean;
}) {
  const gyroOuterRef = useRef<THREE.Mesh>(null);
  const gyroInnerRef = useRef<THREE.Mesh>(null);
  const radarSweepRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (gyroOuterRef.current) {
      gyroOuterRef.current.rotation.z = t * 0.9;
      gyroOuterRef.current.rotation.x = Math.sin(t * 0.7) * 0.35;
    }
    if (gyroInnerRef.current) {
      gyroInnerRef.current.rotation.y = t * 1.4;
    }
    if (radarSweepRef.current) {
      radarSweepRef.current.rotation.z = -t * 2.2;
    }
  });

  const panelColor = (id: string) =>
    activeSystems.includes(id) ? "#22c55e" : alertActive ? "#ef4444" : "#f59e0b";

  return (
    <group>
      {/* Left Holographic MFD */}
      <group position={[-1.4, 1.38, -2.55]} rotation={[-0.25, 0.22, 0]}>
        <mesh>
          <boxGeometry args={[0.85, 0.5, 0.03]} />
          <meshStandardMaterial color="#0b1528" emissive="#0369a1" emissiveIntensity={0.45} metalness={0.5} roughness={0.25} />
        </mesh>
        <mesh ref={gyroOuterRef} position={[0, 0.02, 0.025]}>
          <torusGeometry args={[0.16, 0.015, 8, 24]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
        <mesh ref={gyroInnerRef} position={[0, 0.02, 0.025]}>
          <torusGeometry args={[0.1, 0.012, 8, 20]} />
          <meshBasicMaterial color="#facc15" />
        </mesh>
      </group>

      {/* Right Lunar Radar MFD */}
      <group position={[1.4, 1.38, -2.55]} rotation={[-0.25, -0.22, 0]}>
        <mesh>
          <boxGeometry args={[0.85, 0.5, 0.03]} />
          <meshStandardMaterial color="#0b1528" emissive="#0f766e" emissiveIntensity={0.45} metalness={0.5} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0, 0.022]}>
          <ringGeometry args={[0.14, 0.165, 24]} />
          <meshBasicMaterial color="#34d399" />
        </mesh>
        <mesh ref={radarSweepRef} position={[0, 0, 0.025]}>
          <boxGeometry args={[0.018, 0.17, 0.008]} />
          <meshBasicMaterial color="#facc15" />
        </mesh>
      </group>

      {/* 8 Live Glowing Subsystem Status Indicators along Forward Console */}
      {[
        "power_bus",
        "life_support",
        "comms_uplink",
        "rcs_attitude",
        "nav_computer",
        "thermal_loop",
        "cargo_lock",
        "lunar_radar",
      ].map((id, idx) => {
        const x = -1.75 + idx * 0.5;
        const col = panelColor(id);
        return (
          <mesh key={id} position={[x, 1.08, -2.72]} rotation={[-0.35, 0, 0]}>
            <boxGeometry args={[0.38, 0.12, 0.04]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.15} roughness={0.2} />
          </mesh>
        );
      })}
    </group>
  );
}

const CREW_STATIONS: ReadonlyArray<{
  modelFile: string;
  position: [number, number, number];
  rotY: number;
  phaseOffset: number;
  label: string;
}> = [
  { modelFile: "ec5_dr_mitu_sci.glb", position: [-2.15, 0, -0.8], rotY: 0.35, phaseOffset: 0.2, label: "station_mitu" },
  { modelFile: "ec2_craftsman.glb", position: [2.15, 0, -0.8], rotY: -0.35, phaseOffset: 1.4, label: "station_gautham" },
  { modelFile: "ec2_city_girl_3.glb", position: [-2.35, 0, 1.4], rotY: 0.55, phaseOffset: 2.6, label: "station_flight_eng" },
  { modelFile: "ec4_jane_walk.glb", position: [2.35, 0, 1.4], rotY: -0.55, phaseOffset: 3.8, label: "station_telemetry" },
  { modelFile: "astronaut_hq.glb", position: [0, 0, -1.75], rotY: 0, phaseOffset: 4.9, label: "station_commander" },
];

function InteriorContent({
  activeSystems,
  camMode,
  alertActive,
  missionId,
}: {
  activeSystems: string[];
  camMode: CockpitCamMode;
  alertActive: boolean;
  missionId?: string;
}) {
  const pulseRef = useRef<THREE.PointLight>(null);

  useFrame(({ clock, camera }) => {
    const t = clock.getElapsedTime();
    if (pulseRef.current) {
      pulseRef.current.intensity = alertActive ? 2.8 + Math.sin(t * 7) * 1.4 : 2.3 + Math.sin(t * 1.5) * 0.25;
    }
    const bobY = Math.sin(t * 0.85) * 0.025;
    const bobX = Math.cos(t * 0.6) * 0.02;
    const desired =
      camMode === "eva"
        ? [0.6 + bobX, 2.2 + bobY, -3.6]
        : camMode === "first_person"
          ? [bobX, 2.05 + bobY, 3.15]
          : [3.2 + bobX, 2.65 + bobY, 4.4];
    camera.position.lerp(new THREE.Vector3(desired[0], desired[1], desired[2]), 0.06);
  });

  return (
    <group>
      <Stars radius={160} depth={60} count={1800} factor={2.8} fade speed={0.75} />
      <hemisphereLight args={["#e0f2fe", "#1e293b", 0.95]} />
      <ambientLight intensity={0.75} color="#e2e8f0" />
      <directionalLight position={[12, 12, -8]} intensity={2.2} color="#f8fafc" />
      <pointLight
        ref={pulseRef}
        position={[0, 3.1, 0.2]}
        color={alertActive ? "#ef4444" : "#bae6fd"}
        distance={16}
      />
      <pointLight position={[-2.4, 2.4, 0.8]} intensity={1.5} color="#38bdf8" distance={9} />
      <pointLight position={[2.4, 2.4, 0.8]} intensity={1.5} color="#38bdf8" distance={9} />

      <EarthOutside />
      <ExteriorMissionProp missionId={missionId} />
      {camMode === "eva" && <RexEvaAstronaut />}

      {/* Lit Orbital Command Deck Floor */}
      <mesh position={[0, -0.1, 0.4]} receiveShadow>
        <boxGeometry args={[8.4, 0.2, 8.8]} />
        <meshStandardMaterial color="#334155" roughness={0.48} metalness={0.55} />
      </mesh>
      {/* Illuminated Walkway Strips */}
      {[-0.95, 0.95].map((wx) => (
        <mesh key={wx} position={[wx, 0.01, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.08, 6.2]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
      ))}

      {/* Ribbed Space Room Side Bulkheads & Ceiling Light Panels */}
      <mesh position={[-4.1, 1.9, 0.4]}>
        <boxGeometry args={[0.25, 4.0, 8.8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.62} />
      </mesh>
      <mesh position={[4.1, 1.9, 0.4]}>
        <boxGeometry args={[0.25, 4.0, 8.8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.62} />
      </mesh>
      <mesh position={[0, 3.85, 0.4]}>
        <boxGeometry args={[8.4, 0.2, 8.8]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.65} />
      </mesh>
      {[-1.5, 1.2].map((cz) => (
        <mesh key={cz} position={[0, 3.72, cz]}>
          <boxGeometry args={[4.8, 0.05, 0.28]} />
          <meshBasicMaterial color="#bae6fd" />
        </mesh>
      ))}

      {/* Lower Forward Window Bulkhead */}
      <mesh position={[0, 0.55, -3.2]}>
        <boxGeometry args={[8.2, 1.1, 0.45]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.65} />
      </mesh>
      {/* Glowing Cyan Trim along Forward Console */}
      <mesh position={[0, 1.12, -2.95]}>
        <boxGeometry args={[7.8, 0.04, 0.05]} />
        <meshBasicMaterial color={alertActive ? "#ef4444" : "#38bdf8"} />
      </mesh>

      <MissionTimerBoard3D
        activeSystemsCount={activeSystems.length}
        alertActive={alertActive}
      />
      <AnimatedCockpitInstruments activeSystems={activeSystems} alertActive={alertActive} />

      {/* 5 Seated Crew Operators in Front of Dual-Monitor Computers */}
      {CREW_STATIONS.map((st) => (
        <Suspense key={st.label} fallback={null}>
          <SeatedCrewWorkstation3D
            modelFile={st.modelFile}
            position={st.position}
            rotY={st.rotY}
            phaseOffset={st.phaseOffset}
            stationLabel={st.label}
          />
        </Suspense>
      ))}

      <OrbitControls
        enablePan={false}
        minDistance={2.2}
        maxDistance={7.5}
        target={[0, 1.35, -1.8]}
      />
    </group>
  );
}

export default function CockpitScene({
  activeSystems,
  camMode,
  alertActive,
  missionId,
}: {
  activeSystems: string[];
  camMode: CockpitCamMode;
  alertActive: boolean;
  missionId?: string;
}) {
  return (
    <div className="w-full h-full">
      <Canvas camera={{ position: [0, 2.05, 3.15], fov: 58, near: 0.1, far: 400 }} dpr={[1, 1.5]}>
        <color attach="background" args={["#020512"]} />
        <InteriorContent
          activeSystems={activeSystems}
          camMode={camMode}
          alertActive={alertActive}
          missionId={missionId}
        />
      </Canvas>
    </div>
  );
}
