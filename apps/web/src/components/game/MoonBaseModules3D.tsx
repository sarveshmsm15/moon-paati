"use client";

import React, { Suspense, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { DistanceCull } from "./DistanceCull";
import { GlbModel } from "./GlbModel";
import { MoonExpansionBatch3 } from "./MoonExpansionBatch3";
import { MoonExpansionBatch4 } from "./MoonExpansionBatch4";

interface ModuleSpot {
  id: string;
  label: string;
  pos: [number, number, number];
  color: string;
  shape: "dome" | "tower" | "panel" | "bay" | "cyl";
}

const MODULE_SPOTS: ModuleSpot[] = [
  { id: "bm_habitat", label: "Crew Habitat", pos: [-34, 0, -28], color: "#38bdf8", shape: "dome" },
  { id: "bm_o2", label: "O2 Production", pos: [-28, 0, -34], color: "#22d3ee", shape: "cyl" },
  { id: "bm_solar", label: "Solar Array", pos: [-44, 0, -18], color: "#facc15", shape: "panel" },
  { id: "bm_battery", label: "Battery Bank", pos: [-44, 0, -26], color: "#a855f7", shape: "bay" },
  { id: "bm_greenhouse", label: "Bio Greenhouse", pos: [34, 0, -28], color: "#4ade80", shape: "dome" },
  { id: "bm_lab", label: "Research Lab", pos: [-36, 0, 26], color: "#60a5fa", shape: "bay" },
  { id: "bm_storage", label: "Storage Vault", pos: [34, 0, 26], color: "#cbd5e1", shape: "cyl" },
  { id: "bm_garage", label: "Vehicle Garage", pos: [44, 0, 14], color: "#fb923c", shape: "bay" },
  { id: "bm_comms", label: "Comms Tower", pos: [42, 0, -18], color: "#f472b6", shape: "tower" },
  { id: "bm_med", label: "Medical Bay", pos: [-26, 0, 34], color: "#f87171", shape: "dome" },
];

function BaseModuleMesh({ spot, level }: { spot: ModuleSpot; level: number }) {
  const s = 1 + (level - 1) * 0.22;
  return (
    <group position={spot.pos} scale={[s, s, s]}>
      {/* Concrete landing pad */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[3.4, 3.8, 0.16, 16]} />
        <meshStandardMaterial color="#1e293b" roughness={0.85} metalness={0.25} />
      </mesh>
      {/* Glowing level ring */}
      <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.2, 3.45, 24]} />
        <meshBasicMaterial color={spot.color} transparent opacity={0.6 + level * 0.12} side={2} />
      </mesh>

      {spot.shape === "dome" && (
        <mesh position={[0, 0.16, 0]}>
          <sphereGeometry args={[2.3, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.3} metalness={0.4} transparent opacity={0.88} />
        </mesh>
      )}
      {spot.shape === "cyl" && (
        <mesh position={[0, 1.5, 0]}>
          <cylinderGeometry args={[1.45, 1.6, 2.8, 14]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.4} metalness={0.65} />
        </mesh>
      )}
      {spot.shape === "panel" && (
        <group>
          <mesh position={[0, 1.4, 0]} rotation={[-0.45, 0, 0]}>
            <boxGeometry args={[4.6, 0.12, 2.4]} />
            <meshStandardMaterial color="#1d4ed8" emissive="#1e40af" emissiveIntensity={0.45} metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.7, 0]}>
            <cylinderGeometry args={[0.18, 0.25, 1.4, 8]} />
            <meshStandardMaterial color="#475569" metalness={0.7} />
          </mesh>
        </group>
      )}
      {spot.shape === "bay" && (
        <mesh position={[0, 1.35, 0]}>
          <boxGeometry args={[3.8, 2.4, 2.8]} />
          <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.7} />
        </mesh>
      )}
      {spot.shape === "tower" && (
        <group>
          <mesh position={[0, 3.2, 0]}>
            <cylinderGeometry args={[0.18, 0.55, 6.2, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.28} />
          </mesh>
          <mesh position={[0, 6.4, 0]}>
            <sphereGeometry args={[0.45, 12, 10]} />
            <meshStandardMaterial color={spot.color} emissive={spot.color} emissiveIntensity={1.6} />
          </mesh>
        </group>
      )}

      {/* Upgrade tier beacon pips */}
      {Array.from({ length: level }, (_, idx) => (
        <mesh key={idx} position={[-0.8 + idx * 0.8, spot.shape === "tower" ? 7.1 : 2.95, 0]}>
          <sphereGeometry args={[0.18, 8, 8]} />
          <meshBasicMaterial color={spot.color} />
        </mesh>
      ))}
    </group>
  );
}

function OrbitingSkyFleet() {
  const ref = useRef<Group>(null);
  const satRef = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ref.current) {
      ref.current.position.set(Math.cos(t * 0.14) * 78, 24 + Math.sin(t * 0.5) * 3.5, Math.sin(t * 0.14) * 78);
      ref.current.rotation.y = -t * 0.14;
    }
    if (satRef.current) {
      satRef.current.position.set(Math.cos(-t * 0.1 + 2.1) * 96, 36 + Math.cos(t * 0.4) * 4, Math.sin(-t * 0.1 + 2.1) * 96);
      satRef.current.rotation.y = t * 0.3;
    }
  });
  return (
    <group>
      <group ref={ref}>
        <Suspense fallback={null}><GlbModel file="se_spaceship.glb" scale={1.55} /></Suspense>
      </group>
      <group ref={satRef}>
        <Suspense fallback={null}><GlbModel file="se_satellite.glb" scale={1.3} /></Suspense>
      </group>
    </group>
  );
}

/**
 * Physically renders constructed Lunar Base modules from `moonpaati_space_exp_v1`
 * right onto the live Moon surface around the core settlement ring.
 */
function MoonBaseModules3DInner({
  builtModules = {},
}: {
  builtModules?: Record<string, number>;
}) {
  return (
    <group>
      <OrbitingSkyFleet />
      <MoonExpansionBatch3 />
      <MoonExpansionBatch4 />
      {MODULE_SPOTS.map((spot) => {
        const lvl = builtModules[spot.id] ?? 0;
        if (lvl <= 0) return null;
        return (
          <DistanceCull key={spot.id} center={spot.pos} maxDist={220}>
            <BaseModuleMesh spot={spot} level={lvl} />
          </DistanceCull>
        );
      })}

      {/* Newly downloaded & Blender-optimized CC BY 4.0 Sketchfab Space Expansion Showcase */}
      <DistanceCull center={[-14, 0, 22]} maxDist={140}>
        <group position={[-14, 0, 22]} rotation={[0, 0.7, 0]}>
          <Suspense fallback={null}><GlbModel file="se_lunar_rover.glb" scale={1.15} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[16, 0, -20]} maxDist={140}>
        <group position={[16, 0, -20]} rotation={[0, -0.5, 0]}>
          <Suspense fallback={null}><GlbModel file="se_solar_panel.glb" scale={1.4} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[26, 0, 14]} maxDist={140}>
        <group position={[26, 0, 14]}>
          <Suspense fallback={null}><GlbModel file="se_pyramid_relic.glb" scale={1.6} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[-24, 0, 18]} maxDist={140}>
        <group position={[-24, 0, 18]} rotation={[0, 1.1, 0]}>
          <Suspense fallback={null}><GlbModel file="se_sat_dish.glb" scale={1.2} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[0, 14, -46]} maxDist={220}>
        <group position={[0, 14, -46]} rotation={[0, 0.4, 0.08]}>
          <Suspense fallback={null}><GlbModel file="se_spaceship.glb" scale={1.6} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[-28, 22, -52]} maxDist={240}>
        <group position={[-28, 22, -52]}>
          <Suspense fallback={null}><GlbModel file="se_asteroid_02.glb" scale={1.8} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[8, 0, -14]} maxDist={120}>
        <group position={[8, 0, -14]} rotation={[0, -0.35, 0]}>
          <Suspense fallback={null}><GlbModel file="se_astronaut.glb" scale={1.0} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[52, 0, -34]} maxDist={180}>
        <group position={[52, 0, -34]} rotation={[0, -0.8, 0]}>
          <Suspense fallback={null}><GlbModel file="se_space_wlp8.glb" scale={1.25} /></Suspense>
        </group>
      </DistanceCull>

      {/* Batch 2 CC BY 4.0 Sketchfab Expansion: Portals, Crystals, Mushrooms, Bots & Crates */}
      <DistanceCull center={[0, 0, -48]} maxDist={180}>
        <group position={[0, 0, -48]}>
          <Suspense fallback={null}><GlbModel file="se2_stargate.glb" scale={1.3} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[-52, 0, -8]} maxDist={170}>
        <group position={[-52, 0, -8]} rotation={[0, 1.2, 0]}>
          <Suspense fallback={null}><GlbModel file="se2_scifi_portal.glb" scale={1.2} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[-10, 0, -18]} maxDist={130}>
        <group position={[-10, 0, -18]} rotation={[0, 0.35, 0]}>
          <Suspense fallback={null}><GlbModel file="se2_cute_robots.glb" scale={1.0} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[12, 0, -10]} maxDist={130}>
        <group position={[12, 0, -10]} rotation={[0, -0.4, 0]}>
          <Suspense fallback={null}><GlbModel file="se2_robotic_arm.glb" scale={1.1} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[22, 0, 26]} maxDist={140}>
        <group position={[22, 0, 26]}>
          <Suspense fallback={null}><GlbModel file="se2_purple_crystal.glb" scale={1.5} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[-22, 0, -28]} maxDist={140}>
        <group position={[-22, 0, -28]}>
          <Suspense fallback={null}><GlbModel file="se2_stylized_crystal.glb" scale={1.35} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[-6, 0, 14]} maxDist={120}>
        <group position={[-6, 0, 14]}>
          <Suspense fallback={null}><GlbModel file="se2_scifi_crate.glb" scale={1.15} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[18, 0, -30]} maxDist={140}>
        <group position={[18, 0, -30]}>
          <Suspense fallback={null}><GlbModel file="se2_glow_mushroom.glb" scale={1.2} /></Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[28, 0, -38]} maxDist={150}>
        <group position={[28, 0, -38]}>
          <Suspense fallback={null}><GlbModel file="se2_alien_mushroom.glb" scale={1.2} /></Suspense>
        </group>
      </DistanceCull>
    </group>
  );
}

export const MoonBaseModules3D = React.memo(MoonBaseModules3DInner);
