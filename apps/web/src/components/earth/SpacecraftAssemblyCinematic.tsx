"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { Play, Pause, RotateCcw, Rocket, Volume2, VolumeX, X } from "lucide-react";
import { Phase13ZIbl } from "@/components/graphics/Phase13ZIbl";
import { Phase13ZThrusterPlume } from "@/components/graphics/Phase13ZEnvironment";
import { createHologramMaterial } from "@/components/graphics/phase13zShaders";
import { getBrushedMetalPbrSet } from "@/components/graphics/phase13zTextures";
import { getAssetPath } from "@/lib/assetPath";
import {
  collectProceduralHumanLimbs,
  computeHumanRigNormalization,
} from "@/components/earth/earthCharacterAndVehicleRigs";
import { EARTH_VOICE_ENGINE } from "@/lib/earthVoiceSystem";

export interface AssemblyShotDef {
  id: string;
  cutLabel: string;
  stageLabel: string;
  startSec: number;
  endSec: number;
  speaker: "Dr. Mitu" | "Gautham";
  speakerColor: string;
  line: string;
  camPos: [number, number, number];
  camLook: [number, number, number];
  orbitSpeed?: number;
}

export const ASSEMBLY_SHOTS: AssemblyShotDef[] = [
  {
    id: "shot_blueprint",
    cutLabel: "CUT 01/08",
    stageLabel: "HANGAR INITIALIZATION • 500/500 PARTS",
    startSec: 0,
    endSec: 5,
    speaker: "Dr. Mitu",
    speakerColor: "#38bdf8",
    line: "All 500 components are verified in the bay, Gautham. Initializing Wildarion-1 spacecraft assembly.",
    camPos: [7.8, 3.8, 8.6],
    camLook: [0, 0.5, 0],
    orbitSpeed: 0.14,
  },
  {
    id: "shot_stage1",
    cutLabel: "CUT 02/08",
    stageLabel: "STAGE 1 • PRIMARY STRUCTURAL FRAME",
    startSec: 5,
    endSec: 10,
    speaker: "Gautham",
    speakerColor: "#fbbf24",
    line: "Stage 1 structural spine locked onto the mount. Titanium fasteners torqued to flight spec.",
    camPos: [-5.6, 2.5, 6.2],
    camLook: [0, 0.6, 0],
    orbitSpeed: 0.1,
  },
  {
    id: "shot_stage2",
    cutLabel: "CUT 03/08",
    stageLabel: "STAGE 2 • OUTER HULL & THERMAL SHIELD",
    startSec: 10,
    endSec: 15,
    speaker: "Dr. Mitu",
    speakerColor: "#38bdf8",
    line: "Outer composite hull and reentry thermal shield sealed. Structural integrity nominal.",
    camPos: [5.4, 1.8, 5.8],
    camLook: [0, 0.4, 0],
    orbitSpeed: -0.12,
  },
  {
    id: "shot_stage3",
    cutLabel: "CUT 04/08",
    stageLabel: "STAGE 3 • PROPULSION & IGNITION TEST",
    startSec: 15,
    endSec: 20,
    speaker: "Gautham",
    speakerColor: "#fbbf24",
    line: "Propulsion bay mated. Copper ignition harness and main nozzle pressure holding green.",
    camPos: [-3.9, -0.35, 5.1],
    camLook: [0, -1.05, 0],
    orbitSpeed: 0.16,
  },
  {
    id: "shot_stage4",
    cutLabel: "CUT 05/08",
    stageLabel: "STAGE 4 • DUAL SOLAR ARRAYS",
    startSec: 20,
    endSec: 25,
    speaker: "Dr. Mitu",
    speakerColor: "#38bdf8",
    line: "Dual solar arrays deployed and buses energized. Full electrical power across all decks.",
    camPos: [0.4, 2.6, 7.2],
    camLook: [0, 0.35, 0],
    orbitSpeed: 0.12,
  },
  {
    id: "shot_stage5_6",
    cutLabel: "CUT 06/08",
    stageLabel: "STAGES 5 & 6 • AVIONICS & LIFE SUPPORT",
    startSec: 25,
    endSec: 30,
    speaker: "Gautham",
    speakerColor: "#fbbf24",
    line: "Guidance star-tracker calibrated and crew O2 scrubbers pressurized to 14.7 psi.",
    camPos: [-4.5, 3.1, 4.9],
    camLook: [0, 1.85, 0],
    orbitSpeed: -0.12,
  },
  {
    id: "shot_stage7",
    cutLabel: "CUT 07/08",
    stageLabel: "STAGE 7 • LANDING GEAR & ROLLOUT LOCK",
    startSec: 30,
    endSec: 35,
    speaker: "Dr. Mitu",
    speakerColor: "#38bdf8",
    line: "Landing gear locked and gantry retracted. All 500 components unified into one flight-ready spacecraft!",
    camPos: [4.8, 0.65, 6.1],
    camLook: [0, -0.5, 0],
    orbitSpeed: 0.15,
  },
  {
    id: "shot_ready",
    cutLabel: "CUT 08/08",
    stageLabel: "WILDARION-1 • READY FOR LAUNCH",
    startSec: 35,
    endSec: 40,
    speaker: "Gautham",
    speakerColor: "#fbbf24",
    line: "Rollout clearance granted! Proceeding to Wildarion Launch Complex.",
    camPos: [0, 2.2, 8.8],
    camLook: [0, 0.5, 0],
    orbitSpeed: 0.38,
  },
];

export const ASSEMBLY_FILM_DURATION_SEC = 40;

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function segmentProgress(elapsed: number, start: number, duration: number): number {
  return easeOutCubic((elapsed - start) / Math.max(0.01, duration));
}

/**
 * Only Dr. Mitu and Gautham are rendered in the assembly bay,
 * operating engineering consoles and watching the spacecraft come together.
 */
function AssemblySupervisorGlb({
  modelFile,
  position,
  rotY,
  isSpeaking,
  phaseOffset,
  accentColor,
}: {
  modelFile: string;
  position: [number, number, number];
  rotY: number;
  isSpeaking: boolean;
  phaseOffset: number;
  accentColor: string;
}) {
  const gltf = useGLTF(getAssetPath(`/models/${modelFile}`));
  const { cloned, norm, limbs } = useMemo(() => {
    const c = cloneSkinned(gltf.scene);
    const n = computeHumanRigNormalization(c, 1.72);
    const l = collectProceduralHumanLimbs(c);
    c.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        obj.frustumCulled = false;
      }
    });
    return { cloned: c, norm: n, limbs: l };
  }, [gltf.scene]);

  const spotRef = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() + phaseOffset;
    if (limbs.head && limbs.baseRotations.has(limbs.head)) {
      const base = limbs.baseRotations.get(limbs.head)!;
      limbs.head.rotation.y = base.y + Math.sin(t * 0.9) * 0.22;
      limbs.head.rotation.x = base.x - 0.14 + Math.sin(t * 1.1) * 0.06;
    }
    if (limbs.leftArm && limbs.baseRotations.has(limbs.leftArm)) {
      const base = limbs.baseRotations.get(limbs.leftArm)!;
      limbs.leftArm.rotation.x =
        base.x - (isSpeaking ? 0.52 + Math.sin(t * 4.5) * 0.18 : 0.28 + Math.sin(t * 1.6) * 0.05);
    }
    if (limbs.rightArm && limbs.baseRotations.has(limbs.rightArm)) {
      const base = limbs.rightArm.rotation;
      void base;
      const b = limbs.baseRotations.get(limbs.rightArm)!;
      limbs.rightArm.rotation.x =
        b.x - (isSpeaking ? 0.45 + Math.cos(t * 4.1) * 0.22 : 0.34 + Math.cos(t * 1.8) * 0.06);
    }
    if (limbs.spine && limbs.baseRotations.has(limbs.spine)) {
      limbs.spine.rotation.x =
        limbs.baseRotations.get(limbs.spine)!.x + Math.sin(t * 1.3) * 0.03;
    }
    if (spotRef.current) {
      spotRef.current.intensity = isSpeaking ? 4.2 + Math.sin(t * 5) * 0.6 : 1.4;
    }
  });

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Engineering Console Pedestal */}
      <group position={[0, 0, 0.85]}>
        <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.35, 0.96, 0.52]} />
          <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.32} />
        </mesh>
        <mesh position={[0, 1.02, 0.18]} rotation={[-0.45, 0, 0]}>
          <planeGeometry args={[1.1, 0.36]} />
          <meshBasicMaterial color={accentColor} />
        </mesh>
      </group>

      {/* Supervisor Character */}
      <group position={[0, norm.groundOffsetY, 0]} rotation={[norm.rotX, 0, norm.rotZ]} scale={norm.scale}>
        <primitive object={cloned} />
      </group>

      {/* Speaker Highlight Ring & Overhead Light */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.55, 0.72, 32]} />
        <meshBasicMaterial
          color={accentColor}
          transparent
          opacity={isSpeaking ? 0.9 : 0.28}
          side={THREE.DoubleSide}
        />
      </mesh>
      <pointLight
        ref={spotRef}
        position={[0, 2.5, 0.5]}
        color={accentColor}
        intensity={1.5}
        distance={6}
      />
    </group>
  );
}

function HangarBayEnvironment() {
  const gantryGltf = useGLTF(getAssetPath("/models/original_rocket_gantry.glb"));
  const gantryClone = useMemo(() => {
    const c = gantryGltf.scene.clone(true);
    c.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return c;
  }, [gantryGltf.scene]);

  return (
    <group>
      {/* Launch Gantry Tower in background right */}
      <group position={[5.2, -1.78, -4.6]} scale={0.65} rotation={[0, -0.55, 0]}>
        <primitive object={gantryClone} />
      </group>

      {/* Open Aerospace Hangar Truss Arches framing the bay */}
      {[-6.5, -2.5, 1.5, 5.5].map((zPos, i) => (
        <group key={`arch_${i}`} position={[0, -1.78, zPos]}>
          <mesh position={[-8.5, 4.2, 0]}>
            <boxGeometry args={[0.38, 8.4, 0.38]} />
            <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.35} />
          </mesh>
          <mesh position={[8.5, 4.2, 0]}>
            <boxGeometry args={[0.38, 8.4, 0.38]} />
            <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.35} />
          </mesh>
          <mesh position={[0, 8.4, 0]}>
            <boxGeometry args={[17.4, 0.35, 0.38]} />
            <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.35} />
          </mesh>
        </group>
      ))}

      {/* Back Hangar Wall with Wildarion Accent Strip */}
      <mesh position={[0, 2.5, -8.5]} receiveShadow>
        <planeGeometry args={[26, 12]} />
        <meshStandardMaterial color="#070d18" metalness={0.6} roughness={0.55} />
      </mesh>
      <mesh position={[0, 4.8, -8.42]}>
        <planeGeometry args={[14, 0.14]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>

      {/* Hangar Assembly Bay Deck */}
      <mesh position={[0, -1.78, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[36, 36]} />
        <meshStandardMaterial color="#0f172a" metalness={0.65} roughness={0.42} />
      </mesh>
      {/* Safety Caution Ring */}
      <mesh position={[0, -1.75, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.2, 4.48, 64]} />
        <meshBasicMaterial color="#f59e0b" side={THREE.DoubleSide} />
      </mesh>
      {/* Overhead Bridge Crane Rail */}
      <mesh position={[0, 6.2, 0]}>
        <boxGeometry args={[18, 0.28, 0.45]} />
        <meshStandardMaterial color="#eab308" metalness={0.7} roughness={0.35} />
      </mesh>
    </group>
  );
}

function AssemblyWeldSparks({ active, position }: { active: boolean; position: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.visible = active;
    if (active) {
      groupRef.current.rotation.z = t * 11;
      groupRef.current.rotation.y = t * 7;
      const s = 0.7 + Math.abs(Math.sin(t * 24)) * 0.75;
      groupRef.current.scale.setScalar(s);
    }
  });
  return (
    <group ref={groupRef} position={position} visible={false}>
      <mesh>
        <sphereGeometry args={[0.16, 8, 8]} />
        <meshBasicMaterial color="#fde047" />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i * Math.PI) / 3;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0]} rotation={[0, 0, a]}>
            <boxGeometry args={[0.32, 0.04, 0.04]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
        );
      })}
      <pointLight color="#7dd3fc" intensity={5} distance={5} />
    </group>
  );
}

function AssemblyCinematicScene({
  elapsedSec,
  activeShot,
}: {
  elapsedSec: number;
  activeShot: AssemblyShotDef;
}) {
  const metalPbr = useMemo(() => getBrushedMetalPbrSet(2, 2), []);
  const blueprintMat = useMemo(() => createHologramMaterial("#38bdf8"), []);
  useEffect(() => () => blueprintMat.dispose(), [blueprintMat]);

  const targetVec = useMemo(() => new THREE.Vector3(), []);
  const lookVec = useMemo(() => new THREE.Vector3(0, 0.4, 0), []);
  const armLeftRef = useRef<THREE.Group>(null);
  const armRightRef = useRef<THREE.Group>(null);

  // Stage progress values (0..1)
  const p1 = segmentProgress(elapsedSec, 5, 3.8); // Structural frame descends
  const p2 = segmentProgress(elapsedSec, 10, 3.8); // Outer hull slides in from L/R
  const p3 = segmentProgress(elapsedSec, 15, 3.6); // Propulsion rises into aft
  const p4 = segmentProgress(elapsedSec, 20, 3.8); // Solar arrays attach & unfold
  const p56 = segmentProgress(elapsedSec, 25, 3.8); // Life support & nosecone avionics
  const p7 = segmentProgress(elapsedSec, 30, 3.6); // Landing gear & gantry retract

  const isWelding =
    (elapsedSec >= 5.5 && elapsedSec < 9.5) ||
    (elapsedSec >= 10.5 && elapsedSec < 14.5) ||
    (elapsedSec >= 25.5 && elapsedSec < 29.5);

  const isComplete = elapsedSec >= 33.5;

  useFrame(({ camera, clock }) => {
    const t = clock.getElapsedTime();
    blueprintMat.uniforms.uTime.value = t;

    const orbitAngle = (activeShot.orbitSpeed ?? 0) * (elapsedSec - activeShot.startSec);
    const cos = Math.cos(orbitAngle);
    const sin = Math.sin(orbitAngle);
    const [cx, cy, cz] = activeShot.camPos;
    const rx = cx * cos - cz * sin;
    const rz = cx * sin + cz * cos;

    targetVec.set(rx, cy, rz);
    camera.position.lerp(targetVec, 0.065);
    lookVec.lerp(new THREE.Vector3(...activeShot.camLook), 0.08);
    camera.lookAt(lookVec);

    if (armLeftRef.current) {
      armLeftRef.current.rotation.y = isComplete ? -0.95 : -0.25 + Math.sin(t * 1.4) * 0.25;
    }
    if (armRightRef.current) {
      armRightRef.current.rotation.y = isComplete ? 0.95 : 0.25 - Math.cos(t * 1.3) * 0.25;
    }
  });

  const craneHoistY = elapsedSec >= 5 && elapsedSec < 10 ? 5.6 - p1 * 2.8 : 5.8;

  return (
    <group>
      <ambientLight intensity={0.68} />
      <hemisphereLight args={["#bae6fd", "#0f172a", 0.72]} />
      <directionalLight position={[8, 12, 8]} intensity={1.7} color="#f8fafc" castShadow />
      <directionalLight position={[-7, 6, -6]} intensity={0.85} color="#38bdf8" />
      <pointLight position={[0, 5.2, 2.5]} intensity={1.8} distance={14} color="#fef3c7" />
      <Phase13ZIbl intensity={1.25} exposure={1.08} />

      <Suspense fallback={null}>
        <HangarBayEnvironment />
      </Suspense>

      {/* ONLY Dr. Mitu (left) and Gautham (right) in the assembly bay */}
      <Suspense fallback={null}>
        <AssemblySupervisorGlb
          modelFile="ec5_dr_mitu_sci.glb"
          position={[-3.6, -1.78, 2.4]}
          rotY={2.45}
          isSpeaking={activeShot.speaker === "Dr. Mitu"}
          phaseOffset={0.3}
          accentColor="#38bdf8"
        />
        <AssemblySupervisorGlb
          modelFile="ec5_dr_scp.glb"
          position={[3.6, -1.78, 2.4]}
          rotY={-2.45}
          isSpeaking={activeShot.speaker === "Gautham"}
          phaseOffset={1.9}
          accentColor="#fbbf24"
        />
      </Suspense>

      {/* Dual Robotic Assembly Arms */}
      <group ref={armLeftRef} position={[-3.1, -1.75, 0]}>
        <mesh position={[0, 1.3, 0]} rotation={[0, 0, -0.18]}>
          <boxGeometry args={[0.24, 2.7, 0.24]} />
          <meshStandardMaterial color="#eab308" metalness={0.7} roughness={0.32} />
        </mesh>
        <mesh position={[0.9, 2.45, 0]} rotation={[0, 0, -1.25]}>
          <boxGeometry args={[0.16, 2.1, 0.16]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>
      <group ref={armRightRef} position={[3.1, -1.75, 0]}>
        <mesh position={[0, 1.3, 0]} rotation={[0, 0, 0.18]}>
          <boxGeometry args={[0.24, 2.7, 0.24]} />
          <meshStandardMaterial color="#eab308" metalness={0.7} roughness={0.32} />
        </mesh>
        <mesh position={[-0.9, 2.45, 0]} rotation={[0, 0, 1.25]}>
          <boxGeometry args={[0.16, 2.1, 0.16]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>

      {/* Overhead Crane Cable during Stage 1 */}
      {elapsedSec >= 4.5 && elapsedSec < 10 && (
        <mesh position={[0, (6.2 + craneHoistY) / 2, 0]}>
          <cylinderGeometry args={[0.03, 0.03, Math.max(0.2, 6.2 - craneHoistY), 8]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.2} />
        </mesh>
      )}

      {/* Pad Status Beacons */}
      {[[-2.6, -2.2], [2.6, -2.2], [-2.6, 2.2], [2.6, 2.2]].map(([px, pz], idx) => (
        <group key={idx} position={[px, -1.78, pz]}>
          <mesh position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.06, 0.09, 1.0, 8]} />
            <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.05, 0]}>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshBasicMaterial color={isComplete ? "#22c55e" : "#f59e0b"} />
          </mesh>
        </group>
      ))}

      {/* Central Launch Mount Platform */}
      <mesh position={[0, -1.62, 0]} receiveShadow>
        <cylinderGeometry args={[3.3, 3.7, 0.34, 32]} />
        <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.42} />
      </mesh>
      <mesh position={[0, -1.44, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.35, 2.6, 40]} />
        <meshBasicMaterial color={isComplete ? "#22c55e" : "#38bdf8"} side={THREE.DoubleSide} />
      </mesh>

      {/* Holographic Blueprint before Stage 2 seals */}
      {p2 < 0.98 && (
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[1.0, 1.12, 3.6, 24, 1, true]} />
          <primitive object={blueprintMat} attach="material" />
        </mesh>
      )}

      {/* STAGE 1: Primary Structural Frame (descends smoothly) */}
      {elapsedSec >= 5 && (
        <group position={[0, (1 - p1) * 4.2, 0]}>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.88, 0.96, 3.4, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.82} roughness={0.28} wireframe={p2 < 0.4} />
          </mesh>
          <mesh position={[0, 2.25, 0]}>
            <coneGeometry args={[0.88, 0.95, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.32} wireframe={p2 < 0.4} />
          </mesh>
        </group>
      )}

      {/* STAGE 2: Outer Hull & Thermal Shield (two halves clamp in from left & right) */}
      {elapsedSec >= 10 && (
        <group>
          <group position={[-(1 - p2) * 3.4, 0.3, 0]}>
            <mesh>
              <cylinderGeometry args={[0.98, 1.08, 3.1, 28, 1, false, 0, Math.PI]} />
              <meshStandardMaterial
                map={metalPbr.map}
                roughnessMap={metalPbr.roughnessMap}
                bumpMap={metalPbr.bumpMap}
                bumpScale={0.025}
                color="#e2e8f0"
                metalness={0.62}
                roughness={0.26}
              />
            </mesh>
          </group>
          <group position={[(1 - p2) * 3.4, 0.3, 0]}>
            <mesh>
              <cylinderGeometry args={[0.98, 1.08, 3.1, 28, 1, false, Math.PI, Math.PI]} />
              <meshStandardMaterial
                map={metalPbr.map}
                roughnessMap={metalPbr.roughnessMap}
                bumpMap={metalPbr.bumpMap}
                bumpScale={0.025}
                color="#e2e8f0"
                metalness={0.62}
                roughness={0.26}
              />
            </mesh>
          </group>
          <mesh position={[0, -1.2 + (1 - p2) * -1.4, 0]}>
            <cylinderGeometry args={[1.08, 1.18, 0.36, 28]} />
            <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.58} />
          </mesh>
        </group>
      )}

      {/* STAGE 3: Propulsion Section & Thruster Test Pulse */}
      {elapsedSec >= 15 && (
        <group position={[0, -1.35 - (1 - p3) * 1.6, 0]}>
          <mesh>
            <coneGeometry args={[0.74, 0.64, 20, 1, true]} />
            <meshStandardMaterial color="#475569" metalness={0.86} roughness={0.24} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -0.15, 0]}>
            <sphereGeometry args={[0.28, 12, 12]} />
            <meshBasicMaterial color="#f97316" />
          </mesh>
        </group>
      )}
      <Phase13ZThrusterPlume
        position={[0, -1.65, 0]}
        throttle={elapsedSec >= 17 && elapsedSec < 20.5 ? 0.72 : isComplete ? 0.48 : 0}
        radius={0.44}
        length={2.3}
      />

      {/* STAGE 4: Dual Solar Arrays (attach & unfold outward) */}
      {elapsedSec >= 20 && (
        <group position={[0, 0.15, 0]}>
          <group position={[-1.08, 0, 0]} rotation={[0, 0, (1 - p4) * 1.35]}>
            <mesh position={[-1.08, 0, 0]} scale={[Math.max(0.15, p4), 1, 1]}>
              <boxGeometry args={[2.15, 0.08, 0.96]} />
              <meshStandardMaterial color="#1d4ed8" metalness={0.74} roughness={0.2} />
            </mesh>
          </group>
          <group position={[1.08, 0, 0]} rotation={[0, 0, -(1 - p4) * 1.35]}>
            <mesh position={[1.08, 0, 0]} scale={[Math.max(0.15, p4), 1, 1]}>
              <boxGeometry args={[2.15, 0.08, 0.96]} />
              <meshStandardMaterial color="#1d4ed8" metalness={0.74} roughness={0.2} />
            </mesh>
          </group>
        </group>
      )}

      {/* STAGES 5 & 6: Crew Life Support Ring & Guidance Nosecone */}
      {elapsedSec >= 25 && (
        <>
          <group position={[0, 1.15 + (1 - p56) * 1.5, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.02, 0.095, 12, 32]} />
              <meshStandardMaterial color="#a855f7" emissive="#7e22ce" emissiveIntensity={0.75} />
            </mesh>
          </group>
          <group position={[0, 2.75 + (1 - p56) * 2.2, 0]}>
            <mesh position={[0, 0.3, 0]}>
              <cylinderGeometry args={[0.05, 0.07, 0.78, 10]} />
              <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.74, 0]}>
              <sphereGeometry args={[0.14, 12, 12]} />
              <meshBasicMaterial color="#22c55e" />
            </mesh>
          </group>
        </>
      )}

      {/* STAGE 7: Four Shock-Absorbing Landing Gear Assemblies */}
      {elapsedSec >= 30 &&
        [0, 1, 2, 3].map((i) => {
          const ang = (i * Math.PI) / 2 + Math.PI / 4;
          return (
            <group
              key={i}
              position={[Math.cos(ang) * (0.85 + p7 * 0.35), -1.25, Math.sin(ang) * (0.85 + p7 * 0.35)]}
              rotation={[0, -ang, (1 - p7) * -0.65]}
            >
              <mesh position={[0.25, -0.1, 0]} rotation={[0, 0, -0.5]}>
                <boxGeometry args={[0.12, 0.85, 0.14]} />
                <meshStandardMaterial color="#eab308" metalness={0.74} roughness={0.28} />
              </mesh>
              <mesh position={[0.48, -0.45, 0]}>
                <cylinderGeometry args={[0.22, 0.24, 0.08, 14]} />
                <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.45} />
              </mesh>
            </group>
          );
        })}

      <AssemblyWeldSparks active={isWelding} position={[0.95, 0.5, 0.65]} />
    </group>
  );
}

export default function SpacecraftAssemblyCinematic({
  onProceedToCampaign,
  onClose,
}: {
  onProceedToCampaign: () => void;
  onClose: () => void;
}) {
  const [elapsedSec, setElapsedSec] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [autoRedirectSec, setAutoRedirectSec] = useState<number | null>(null);
  const lastSpokenShotRef = useRef<string | null>(null);

  const activeShot = useMemo(() => {
    return (
      ASSEMBLY_SHOTS.find((s) => elapsedSec >= s.startSec && elapsedSec < s.endSec) ??
      ASSEMBLY_SHOTS[ASSEMBLY_SHOTS.length - 1]
    );
  }, [elapsedSec]);

  const finished = elapsedSec >= ASSEMBLY_FILM_DURATION_SEC;
  const pct = Math.min(100, Math.round((elapsedSec / ASSEMBLY_FILM_DURATION_SEC) * 100));

  useEffect(() => {
    if (!playing || finished) return;
    const id = setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 0.05;
        return next >= ASSEMBLY_FILM_DURATION_SEC ? ASSEMBLY_FILM_DURATION_SEC : next;
      });
    }, 50);
    return () => clearInterval(id);
  }, [playing, finished]);

  // Speak Dr. Mitu / Gautham line on each shot transition
  useEffect(() => {
    if (muted || !playing) return;
    if (lastSpokenShotRef.current === activeShot.id) return;
    lastSpokenShotRef.current = activeShot.id;
    EARTH_VOICE_ENGINE.unlock();
    EARTH_VOICE_ENGINE.speak({
      speaker: activeShot.speaker,
      text: activeShot.line,
      mood: activeShot.id === "shot_ready" ? "excited" : "normal",
      force: true,
    });
  }, [activeShot, muted, playing]);

  // Optional 4s smooth handoff countdown to /campaign once assembly film completes
  useEffect(() => {
    if (!finished) {
      setAutoRedirectSec(null);
      return;
    }
    setAutoRedirectSec(4);
  }, [finished]);

  useEffect(() => {
    if (autoRedirectSec === null) return;
    if (autoRedirectSec <= 0) {
      onProceedToCampaign();
      return;
    }
    const t = setTimeout(() => setAutoRedirectSec((s) => (s !== null ? s - 1 : null)), 1000);
    return () => clearTimeout(t);
  }, [autoRedirectSec, onProceedToCampaign]);

  const handleReplay = () => {
    lastSpokenShotRef.current = null;
    setAutoRedirectSec(null);
    setElapsedSec(0);
    setPlaying(true);
  };

  return (
    <div
      data-testid="spacecraft-assembly-cinematic"
      className="fixed inset-0 z-[9999] bg-black flex flex-col justify-between select-none"
    >
      {/* 3D Hangar Assembly Canvas */}
      <div className="absolute inset-0">
        <Canvas camera={{ position: [7.8, 3.8, 8.6], fov: 44 }} dpr={[1, 1.5]} shadows>
          <AssemblyCinematicScene elapsedSec={elapsedSec} activeShot={activeShot} />
        </Canvas>
      </div>

      {/* Top Letterbox Film Bar */}
      <div className="relative z-10 bg-gradient-to-b from-black/95 via-black/75 to-transparent px-4 sm:px-6 pt-3 pb-6 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="px-2.5 py-1 rounded-full bg-sky-500/20 border border-sky-400/40 text-sky-300 text-[10px] font-black tracking-widest">
            {activeShot.cutLabel}
          </span>
          <div>
            <div className="text-[11px] sm:text-xs font-extrabold tracking-wider text-white">
              WILDARION-1 SPACECRAFT ASSEMBLY FILM
            </div>
            <div className="text-[10px] text-amber-300 font-semibold">{activeShot.stageLabel}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[10px] font-bold">
            500 / 500 COMPONENTS • DR. MITU &amp; GAUTHAM
          </span>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            title={muted ? "Unmute Voice" : "Mute Voice"}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            title="Return to Earth World"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Ready-for-Launch Completion Overlay */}
      {finished && (
        <div className="relative z-10 mx-auto my-auto max-w-md w-[92%] rounded-2xl border border-emerald-400/45 bg-slate-950/85 backdrop-blur-xl p-5 text-center shadow-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-black tracking-widest uppercase">
            <Rocket className="w-3.5 h-3.5" /> Spacecraft Assembly Complete
          </div>
          <h2 className="text-lg sm:text-xl font-black text-white">
            WILDARION-1 READY FOR LAUNCH
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Dr. Mitu and Gautham have unified all 500 components across 7 stages. Launch Complex clearance is active.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <button
              type="button"
              data-testid="assembly-proceed-campaign-btn"
              onClick={onProceedToCampaign}
              className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Rocket className="w-4 h-4" />
              Enter Launch Campaign{autoRedirectSec !== null ? ` (${autoRedirectSec}s)` : ""} →
            </button>
            <button
              type="button"
              onClick={handleReplay}
              className="py-2.5 px-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs cursor-pointer flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Replay
            </button>
          </div>
        </div>
      )}

      {/* Bottom Cinematic Subtitles & Film Scrubber */}
      <div className="relative z-10 bg-gradient-to-t from-black/95 via-black/80 to-transparent px-4 sm:px-6 pt-8 pb-4 space-y-3">
        {/* Clean Box-Free Cinematic Subtitle */}
        <div className="text-center max-w-2xl mx-auto px-3 pointer-events-none">
          <div
            className="text-[10px] font-black tracking-[0.22em] uppercase mb-1"
            style={{ color: activeShot.speakerColor, textShadow: "0 2px 8px rgba(0,0,0,0.95)" }}
          >
            {activeShot.speaker}
          </div>
          <p
            className="text-xs sm:text-sm md:text-base font-semibold text-white leading-snug"
            style={{ textShadow: "0 2px 10px rgba(0,0,0,0.95), 0 0 22px rgba(0,0,0,0.85)" }}
          >
            {activeShot.line}
          </p>
        </div>

        {/* 8-Cut Timeline Scrubber */}
        <div className="max-w-4xl mx-auto space-y-2">
          <div className="grid grid-cols-8 gap-1">
            {ASSEMBLY_SHOTS.map((shot) => {
              const active = shot.id === activeShot.id;
              const done = elapsedSec >= shot.endSec;
              return (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => {
                    lastSpokenShotRef.current = null;
                    setAutoRedirectSec(null);
                    setElapsedSec(shot.startSec + 0.05);
                    setPlaying(true);
                  }}
                  title={shot.stageLabel}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    active ? "bg-sky-400 scale-y-125" : done ? "bg-emerald-400/80" : "bg-white/20 hover:bg-white/40"
                  }`}
                />
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setAutoRedirectSec(null);
                  setPlaying((p) => !p);
                }}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center gap-1.5 cursor-pointer"
              >
                {playing && !finished ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {playing && !finished ? "Pause" : "Play"}
              </button>
              <button
                type="button"
                onClick={handleReplay}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Replay
              </button>
              <span className="font-mono text-slate-300">
                {Math.floor(elapsedSec)}s / {ASSEMBLY_FILM_DURATION_SEC}s ({pct}%)
              </span>
            </div>

            <button
              type="button"
              data-testid="assembly-skip-to-campaign-btn"
              onClick={onProceedToCampaign}
              className="px-4 py-1.5 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Rocket className="w-3.5 h-3.5" /> Proceed to Launch (/campaign) →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
