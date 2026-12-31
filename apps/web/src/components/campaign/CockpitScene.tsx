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

      // Detailed continents + coastlines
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
      // Swirling cloud bands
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
      <group position={[-1.5, 1.2, -26]}>
        <mesh ref={earthRef}>
          <sphereGeometry args={[12.5, 48, 32]} />
          <meshStandardMaterial map={earthTex} roughness={0.55} metalness={0.1} />
        </mesh>
        <mesh ref={cloudRef}>
          <sphereGeometry args={[12.78, 40, 28]} />
          <meshBasicMaterial color="#bae6fd" transparent opacity={0.18} depthWrite={false} />
        </mesh>
        {/* Atmospheric Fresnel-like rim halo */}
        <mesh>
          <sphereGeometry args={[13.25, 36, 24]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.1} side={THREE.BackSide} depthWrite={false} />
        </mesh>
      </group>
      {/* Distant Moon target */}
      <group ref={moonRef} position={[-11, 6.8, -32]}>
        <mesh>
          <sphereGeometry args={[1.6, 24, 18]} />
          <meshStandardMaterial color="#e2e8f0" emissive="#94a3b8" emissiveIntensity={0.22} roughness={0.9} />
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
      ref.current.position.y = 1.9 + Math.sin(t * 1.1) * 0.22;
    }
    if (beaconRef.current) {
      const pulse = 0.6 + Math.abs(Math.sin(t * 3.5)) * 1.8;
      (beaconRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse;
    }
  });

  if (missionId === "orb_04") {
    return (
      <group ref={ref} position={[0, 1.9, -7.8]}>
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
      <group ref={ref} position={[1.2, 1.9, -6.8]}>
        <Suspense fallback={null}>
          <GlbModel file="se_satellite.glb" scale={1} />
        </Suspense>
      </group>
    );
  }
  return (
    <group ref={ref} position={[3.0, 2.3, -9.8]} rotation={[0.1, -0.5, 0.1]}>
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
  const barsRef = useRef<Array<THREE.Mesh | null>>([]);
  const yokeRef = useRef<THREE.Group>(null);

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
    if (yokeRef.current) {
      yokeRef.current.rotation.z = Math.sin(t * 1.1) * 0.09;
      yokeRef.current.rotation.x = Math.cos(t * 0.8) * 0.04;
    }
    for (let i = 0; i < barsRef.current.length; i++) {
      const m = barsRef.current[i];
      if (!m) continue;
      const h = 0.28 + Math.abs(Math.sin(t * 2.8 + i * 0.85)) * 0.72;
      m.scale.y = h;
    }
  });

  const panelColor = (id: string) =>
    activeSystems.includes(id) ? "#22c55e" : alertActive ? "#ef4444" : "#f59e0b";

  return (
    <group>
      {/* Left Holographic MFD Screen: Attitude Gyroscope */}
      <group position={[-1.45, 1.32, -1.62]} rotation={[-0.36, 0.2, 0]}>
        <mesh>
          <boxGeometry args={[0.92, 0.56, 0.03]} />
          <meshStandardMaterial color="#0b1528" emissive="#0369a1" emissiveIntensity={0.45} metalness={0.5} roughness={0.25} />
        </mesh>
        <mesh ref={gyroOuterRef} position={[0, 0.02, 0.025]}>
          <torusGeometry args={[0.17, 0.015, 8, 24]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
        <mesh ref={gyroInnerRef} position={[0, 0.02, 0.025]}>
          <torusGeometry args={[0.11, 0.012, 8, 20]} />
          <meshBasicMaterial color="#facc15" />
        </mesh>
      </group>

      {/* Center Primary MFD Screen: Live Telemetry Bars */}
      <group position={[0, 1.3, -1.68]} rotation={[-0.38, 0, 0]}>
        <mesh>
          <boxGeometry args={[1.25, 0.58, 0.03]} />
          <meshStandardMaterial color="#081226" emissive="#0284c7" emissiveIntensity={0.4} metalness={0.5} roughness={0.25} />
        </mesh>
        {[-0.4, -0.24, -0.08, 0.08, 0.24, 0.4].map((bx, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              barsRef.current[idx] = el;
            }}
            position={[bx, -0.02, 0.025]}
          >
            <boxGeometry args={[0.08, 0.34, 0.01]} />
            <meshBasicMaterial color={idx % 2 === 0 ? "#22d3ee" : "#34d399"} />
          </mesh>
        ))}
      </group>

      {/* Right Holographic MFD Screen: Lunar Orbital Radar Sweep */}
      <group position={[1.45, 1.32, -1.62]} rotation={[-0.36, -0.2, 0]}>
        <mesh>
          <boxGeometry args={[0.92, 0.56, 0.03]} />
          <meshStandardMaterial color="#0b1528" emissive="#0f766e" emissiveIntensity={0.45} metalness={0.5} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0, 0.022]}>
          <ringGeometry args={[0.15, 0.175, 24]} />
          <meshBasicMaterial color="#34d399" />
        </mesh>
        <mesh ref={radarSweepRef} position={[0, 0, 0.025]}>
          <boxGeometry args={[0.018, 0.18, 0.008]} />
          <meshBasicMaterial color="#facc15" />
        </mesh>
      </group>

      {/* Animated Pilot Flight Yoke */}
      <group ref={yokeRef} position={[-1.05, 0.96, -1.25]}>
        <mesh rotation={[0.4, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.045, 0.42, 10]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.16, 0.06]}>
          <torusGeometry args={[0.18, 0.024, 8, 20, Math.PI * 1.25]} />
          <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.35} />
        </mesh>
      </group>

      {/* 8 Live Glowing Subsystem Status Indicators along Upper Console */}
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
          <mesh key={id} position={[x, 0.98, -1.52]} rotation={[-0.45, 0, 0]}>
            <boxGeometry args={[0.42, 0.14, 0.04]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.15} roughness={0.2} />
          </mesh>
        );
      })}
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
      pulseRef.current.intensity = alertActive ? 2.6 + Math.sin(t * 7) * 1.4 : 2.1 + Math.sin(t * 1.5) * 0.25;
    }
    const bobY = Math.sin(t * 0.9) * 0.02;
    const bobX = Math.cos(t * 0.65) * 0.015;
    const desired =
      camMode === "eva"
        ? [0.6 + bobX, 2.2 + bobY, -3.4]
        : camMode === "first_person"
          ? [bobX, 1.5 + bobY, 0.65]
          : [2.8 + bobX, 2.2 + bobY, 4.1];
    camera.position.lerp(new THREE.Vector3(desired[0], desired[1], desired[2]), 0.06);
  });

  return (
    <group>
      <Stars radius={160} depth={60} count={1800} factor={2.8} fade speed={0.75} />
      <ambientLight intensity={0.65} color="#cbd5e1" />
      <directionalLight position={[12, 10, -8]} intensity={2.1} color="#f8fafc" />
      <pointLight
        ref={pulseRef}
        position={[0, 2.2, -0.6]}
        color={alertActive ? "#ef4444" : "#38bdf8"}
        distance={14}
      />
      {/* Warm dashboard instrument fill light so console is richly visible */}
      <pointLight position={[0, 1.45, -1.15]} intensity={1.4} color="#7dd3fc" distance={6} />

      <EarthOutside />
      <ExteriorMissionProp missionId={missionId} />
      {camMode === "eva" && <RexEvaAstronaut />}

      {/* Cabin floor */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.25, 6.2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.55} metalness={0.55} />
      </mesh>
      {/* Side & rear structural bulkheads */}
      <mesh position={[-3.1, 1.6, 0]}>
        <boxGeometry args={[0.25, 3.2, 6.2]} />
        <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.6} />
      </mesh>
      <mesh position={[3.1, 1.6, 0]}>
        <boxGeometry args={[0.25, 3.2, 6.2]} />
        <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.6} />
      </mesh>
      {/* Lit Lower Instrument Console */}
      <mesh position={[0, 0.72, -1.95]} rotation={[-0.28, 0, 0]}>
        <boxGeometry args={[5.8, 0.7, 1.45]} />
        <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.68} />
      </mesh>
      {/* Glowing Cyan Console Trim Strip */}
      <mesh position={[0, 1.08, -1.32]}>
        <boxGeometry args={[5.5, 0.035, 0.04]} />
        <meshBasicMaterial color={alertActive ? "#ef4444" : "#38bdf8"} />
      </mesh>
      {/* Cupola frame around Earth window */}
      <mesh position={[0, 2.85, -2.85]}>
        <boxGeometry args={[6.4, 0.3, 0.32]} />
        <meshStandardMaterial color="#475569" metalness={0.75} roughness={0.3} />
      </mesh>

      <AnimatedCockpitInstruments activeSystems={activeSystems} alertActive={alertActive} />

      {/* Pilot & Co-Pilot Seats */}
      {[-1.1, 1.1].map((x) => (
        <group key={x} position={[x, 0.52, -0.35]}>
          <mesh>
            <boxGeometry args={[0.78, 0.16, 0.72]} />
            <meshStandardMaterial color="#334155" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.55, 0.32]} rotation={[-0.12, 0, 0]}>
            <boxGeometry args={[0.74, 1.05, 0.14]} />
            <meshStandardMaterial color="#475569" roughness={0.7} />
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
      <Canvas camera={{ position: [0, 1.5, 0.65], fov: 58, near: 0.1, far: 400 }} dpr={[1, 1.5]}>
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
