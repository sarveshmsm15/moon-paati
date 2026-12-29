"use client";

import React, { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import * as THREE from "three";
import { GlbModel } from "@/components/game/GlbModel";

export type CockpitCamMode = "first_person" | "cabin" | "eva";

function EarthOutside() {
  const earthRef = useRef<THREE.Mesh>(null);
  const cloudRef = useRef<THREE.Mesh>(null);

  const earthTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext("2d");
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, "#1e3a8a");
      grad.addColorStop(0.5, "#0284c7");
      grad.addColorStop(1, "#0f172a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 256);
      ctx.fillStyle = "#15803d";
      for (let i = 0; i < 18; i++) {
        ctx.beginPath();
        ctx.ellipse(
          (i * 67 + 40) % 480,
          45 + ((i * 43) % 165),
          22 + (i % 4) * 14,
          14 + (i % 3) * 10,
          (i % 5) * 0.4,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      for (let i = 0; i < 24; i++) {
        ctx.fillRect((i * 89) % 500, (i * 37) % 240, 48, 8);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (earthRef.current) earthRef.current.rotation.y += dt * 0.045;
    if (cloudRef.current) cloudRef.current.rotation.y += dt * 0.06;
  });

  return (
    <group position={[0, 1.5, -26]}>
      <mesh ref={earthRef}>
        <sphereGeometry args={[12, 32, 24]} />
        <meshStandardMaterial map={earthTex} roughness={0.65} metalness={0.08} />
      </mesh>
      <mesh ref={cloudRef}>
        <sphereGeometry args={[12.28, 28, 20]} />
        <meshBasicMaterial color="#93c5fd" transparent opacity={0.14} depthWrite={false} />
      </mesh>
    </group>
  );
}

function ExteriorMissionProp({ missionId }: { missionId?: string }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.rotation.z = Math.sin(t * 0.45) * 0.14;
    ref.current.position.y = 1.65 + Math.sin(t * 0.9) * 0.18;
  });

  if (missionId === "orb_04") {
    return (
      <group ref={ref} position={[0, 1.65, -7.2]}>
        <Suspense fallback={null}>
          <GlbModel file="se_space_station.glb" scale={1} />
        </Suspense>
        <mesh>
          <torusGeometry args={[1.35, 0.05, 8, 24]} />
          <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={1.6} />
        </mesh>
      </group>
    );
  }
  if (missionId === "orb_02" || missionId === "orb_03") {
    return (
      <group ref={ref} position={[1.2, 1.65, -6.5]}>
        <Suspense fallback={null}>
          <GlbModel file="se_satellite.glb" scale={1} />
        </Suspense>
      </group>
    );
  }
  return (
    <group ref={ref} position={[3.2, 2.2, -9.5]} rotation={[0.1, -0.5, 0.1]}>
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
    ref.current.position.y = 1.65 + Math.sin(t * 1.4) * 0.12;
    ref.current.rotation.z = Math.sin(t * 0.9) * 0.08;
    ref.current.rotation.y = Math.PI + Math.sin(t * 0.5) * 0.18;
  });
  return (
    <group>
      <group ref={ref} position={[-0.7, 1.65, -4.8]} scale={0.75}>
        <Suspense fallback={null}>
          <GlbModel file="astronaut_hq.glb" scale={1} />
        </Suspense>
      </group>
      {/* Safety tether connecting Rex to the spacecraft cupola */}
      <mesh position={[-0.35, 1.45, -3.8]} rotation={[0.18, -0.32, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 2.2, 6]} />
        <meshStandardMaterial color="#facc15" emissive="#f59e0b" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
}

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
      pulseRef.current.intensity = alertActive ? 2.4 + Math.sin(t * 7) * 1.4 : 1.5;
    }
    const desired =
      camMode === "eva"
        ? [0.6, 2.2, -3.4]
        : camMode === "first_person"
          ? [0, 1.45, 0.65]
          : [2.8, 2.2, 4.1];
    camera.position.lerp(new THREE.Vector3(desired[0], desired[1], desired[2]), 0.06);
  });

  const panelColor = (id: string) =>
    activeSystems.includes(id) ? "#22c55e" : alertActive ? "#ef4444" : "#f59e0b";

  return (
    <group>
      <Stars radius={160} depth={60} count={1400} factor={2.5} fade speed={0.4} />
      <ambientLight intensity={0.42} color="#cbd5e1" />
      <directionalLight position={[12, 10, -8]} intensity={1.8} color="#f8fafc" />
      <pointLight
        ref={pulseRef}
        position={[0, 2.3, -0.8]}
        color={alertActive ? "#ef4444" : "#38bdf8"}
        distance={12}
      />

      <EarthOutside />
      <ExteriorMissionProp missionId={missionId} />
      {camMode === "eva" && <RexEvaAstronaut />}

      {/* Cabin floor */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.25, 6.2]} />
        <meshStandardMaterial color="#111827" roughness={0.65} metalness={0.55} />
      </mesh>
      {/* Side & rear structural bulkheads */}
      <mesh position={[-3.1, 1.6, 0]}>
        <boxGeometry args={[0.25, 3.2, 6.2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.65} />
      </mesh>
      <mesh position={[3.1, 1.6, 0]}>
        <boxGeometry args={[0.25, 3.2, 6.2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.65} />
      </mesh>
      {/* Lower instrument desk */}
      <mesh position={[0, 0.85, -2.0]} rotation={[-0.25, 0, 0]}>
        <boxGeometry args={[5.8, 0.65, 1.4]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.7} />
      </mesh>
      {/* Cupola frame around Earth window */}
      <mesh position={[0, 2.85, -2.85]}>
        <boxGeometry args={[6.4, 0.35, 0.35]} />
        <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.35} />
      </mesh>

      {/* 8 Live Glowing Subsystem Status Indicators along the Cockpit Console */}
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
        const x = -2.1 + idx * 0.6;
        const col = panelColor(id);
        return (
          <mesh key={id} position={[x, 1.18, -1.78]} rotation={[-0.45, 0, 0]}>
            <boxGeometry args={[0.44, 0.28, 0.04]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.85} roughness={0.25} />
          </mesh>
        );
      })}

      {/* Pilot & Co-Pilot Seats */}
      {[-1.1, 1.1].map((x) => (
        <group key={x} position={[x, 0.52, -0.35]}>
          <mesh>
            <boxGeometry args={[0.78, 0.16, 0.72]} />
            <meshStandardMaterial color="#334155" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.55, 0.32]} rotation={[-0.12, 0, 0]}>
            <boxGeometry args={[0.74, 1.05, 0.14]} />
            <meshStandardMaterial color="#475569" roughness={0.75} />
          </mesh>
        </group>
      ))}

      <OrbitControls
        enablePan={false}
        minDistance={1.8}
        maxDistance={6.5}
        target={[0, 1.35, -2.5]}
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
      <Canvas camera={{ position: [0, 1.45, 0.65], fov: 56, near: 0.1, far: 400 }} dpr={[1, 1.5]}>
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
