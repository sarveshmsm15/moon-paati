"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GlbModel } from "@/components/game/GlbModel";
import { LoshCustomAvatar } from "./LoshCustomAvatar";

export interface EarthStoryObjective {
  step: number;
  title: string;
  dialogue: string;
  speaker: string;
  pos: [number, number, number];
}

export const EARTH_STORY_OBJECTIVES: EarthStoryObjective[] = [
  {
    step: 1,
    title: "Meet Kaelen at Love Park",
    speaker: "LOSH",
    dialogue: "Kaelen! The golden fountain looks magical today — are we really leaving Earth soon?",
    pos: [0, 0, -18],
  },
  {
    step: 2,
    title: "Boardwalk Coffee & Promise",
    speaker: "Kaelen Vance",
    dialogue: "Wherever the stars take us, Losh, we fly together. Let's check the training track next.",
    pos: [24, 0, -12],
  },
  {
    step: 3,
    title: "Gravity Sprint Track",
    speaker: "LOSH",
    dialogue: "1G training under the open sky feels amazing — full sprint to the south gate!",
    pos: [-26, 0, -24],
  },
  {
    step: 4,
    title: "Party Plaza with Friends & Pups",
    speaker: "Kaelen Vance",
    dialogue: "Everyone came to wish us luck before launch. Let's greet them at the plaza!",
    pos: [18, 0, 20],
  },
  {
    step: 5,
    title: "Earn Earth Flight Certificate",
    speaker: "WILDARION COMMAND",
    dialogue: "Congratulations, LOSH & Kaelen Vance! You earned your Earth Flight Certificate. Orbit & Moon unlocked!",
    pos: [0, 0, -46],
  },
];

function WalkingGlbNpc({
  file,
  startPos,
  patrolRadius = 0,
  speed = 1,
  rotY = 0,
}: {
  file: string;
  startPos: [number, number, number];
  patrolRadius?: number;
  speed?: number;
  rotY?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current || patrolRadius <= 0) return;
    const t = clock.getElapsedTime() * speed;
    ref.current.position.set(
      startPos[0] + Math.cos(t * 0.45) * patrolRadius,
      Math.abs(Math.sin(t * 3.8)) * 0.08,
      startPos[2] + Math.sin(t * 0.45) * patrolRadius
    );
    ref.current.rotation.y = -t * 0.45;
  });
  return (
    <group ref={ref} position={startPos} rotation={[0, rotY, 0]}>
      <Suspense fallback={null}>
        <GlbModel file={file} scale={1} />
      </Suspense>
    </group>
  );
}

function PartyPup({ pos, speed }: { pos: [number, number, number]; speed: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * speed;
    ref.current.position.set(
      pos[0] + Math.sin(t) * 4.5,
      Math.abs(Math.sin(t * 5.2)) * 0.24,
      pos[2] + Math.cos(t * 0.7) * 3.5
    );
    ref.current.rotation.y = Math.atan2(Math.cos(t) * 4.5, -Math.sin(t * 0.7) * 2.45);
  });
  return (
    <group ref={ref} position={pos}>
      <Suspense fallback={null}>
        <GlbModel file="ec_puppy.glb" scale={1} />
      </Suspense>
    </group>
  );
}

function EarthCityWorld({
  touchMove,
  touchJump,
  activeStep,
  onPosUpdate,
  onReachObjective,
}: {
  touchMove: { x: number; z: number };
  touchJump: boolean;
  activeStep: number;
  onPosUpdate: (x: number, z: number) => void;
  onReachObjective: (step: number) => void;
}) {
  const { camera } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const playerRef = useRef<THREE.Group>(null);
  const posRef = useRef(new THREE.Vector3(0, 0, 6));
  const velYRef = useRef(0);
  const rotYRef = useRef(Math.PI);
  const syncRef = useRef(0);
  const beaconRef = useRef<THREE.Mesh>(null);

  const palms = useMemo<[number, number][]>(
    () => [
      [-10, -10], [10, -10], [-10, 8], [10, 8],
      [-20, -28], [20, -28], [-22, 22], [22, 24],
      [-14, -38], [14, -38],
    ],
    []
  );

  useEffect(() => {
    const down = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = true; };
    const up = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  const objective = EARTH_STORY_OBJECTIVES[Math.min(activeStep - 1, EARTH_STORY_OBJECTIVES.length - 1)];

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const k = keys.current;
    let mx = touchMove.x;
    let mz = touchMove.z;
    if (k["w"] || k["arrowup"]) mz -= 1;
    if (k["s"] || k["arrowdown"]) mz += 1;
    if (k["a"] || k["arrowleft"]) mx -= 1;
    if (k["d"] || k["arrowright"]) mx += 1;

    const moving = Math.abs(mx) > 0.05 || Math.abs(mz) > 0.05;
    const speed = k["shift"] ? 13.5 : 8.5;
    if (moving) {
      const v = new THREE.Vector3(mx, 0, mz).normalize();
      posRef.current.x = THREE.MathUtils.clamp(posRef.current.x + v.x * speed * dt, -52, 52);
      posRef.current.z = THREE.MathUtils.clamp(posRef.current.z + v.z * speed * dt, -56, 36);
      rotYRef.current = Math.atan2(v.x, v.z);
    }

    // TRUE EARTH 1G GRAVITY (grounded walking/running & crisp jump — NO floating!)
    if ((k[" "] || touchJump) && posRef.current.y <= 0.02) {
      velYRef.current = 5.6;
    }
    if (posRef.current.y > 0 || velYRef.current > 0) {
      velYRef.current -= 16.5 * dt;
      posRef.current.y = Math.max(0, posRef.current.y + velYRef.current * dt);
      if (posRef.current.y === 0 && velYRef.current < 0) velYRef.current = 0;
    }

    if (playerRef.current) {
      playerRef.current.position.copy(posRef.current);
      playerRef.current.rotation.y = rotYRef.current;
    }

    const desired = new THREE.Vector3(posRef.current.x, posRef.current.y + 4.2, posRef.current.z + 8.6);
    camera.position.lerp(desired, 1 - Math.exp(-8 * dt));
    camera.lookAt(posRef.current.x, posRef.current.y + 1.4, posRef.current.z - 1.5);

    if (beaconRef.current) {
      beaconRef.current.rotation.y += dt * 1.9;
      beaconRef.current.position.y = 3.2 + Math.sin(performance.now() * 0.004) * 0.35;
    }

    if (objective && Math.hypot(posRef.current.x - objective.pos[0], posRef.current.z - objective.pos[2]) < 4.5) {
      onReachObjective(objective.step);
    }

    syncRef.current += dt;
    if (syncRef.current > 0.2) {
      syncRef.current = 0;
      onPosUpdate(posRef.current.x, posRef.current.z);
    }
  });

  return (
    <group>
      {/* Bright Daylight Golden-Hour Earth Sky */}
      <color attach="background" args={["#38bdf8"]} />
      <fog attach="fog" args={["#bae6fd", 65, 180]} />
      <ambientLight intensity={0.78} color="#fef3c7" />
      <directionalLight position={[35, 55, 25]} intensity={2.0} color="#fff7ed" castShadow />

      {/* Lush Green Park Ground + Paved Boulevard */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[160, 160]} />
        <meshStandardMaterial color="#16a34a" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.02, -10]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 120]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.02, -18]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[90, 10]} />
        <meshStandardMaterial color="#475569" roughness={0.85} />
      </mesh>

      {/* Real Sketchfab Stylized Love Park Fountain + Glowing Heart Arch */}
      <group position={[0, 0, -18]}>
        <Suspense fallback={null}><GlbModel file="ec_fountain.glb" scale={1} /></Suspense>
        <mesh position={[0, 3.6, 0]}>
          <torusGeometry args={[1.05, 0.14, 12, 24]} />
          <meshStandardMaterial color="#f43f5e" emissive="#f43f5e" emissiveIntensity={1.2} />
        </mesh>
      </group>

      {/* Real Sketchfab Futuristic City Skylines */}
      <group position={[-36, 0, -14]} rotation={[0, 0.6, 0]}>
        <Suspense fallback={null}><GlbModel file="ec_city_pack.glb" scale={1} /></Suspense>
      </group>
      <group position={[36, 0, -24]} rotation={[0, -0.5, 0]}>
        <Suspense fallback={null}><GlbModel file="ec_metropolis.glb" scale={1} /></Suspense>
      </group>
      <group position={[36, 0, 16]}>
        <Suspense fallback={null}><GlbModel file="ec_shiny_bldg.glb" scale={1} /></Suspense>
      </group>
      <group position={[-36, 0, 18]} rotation={[0, Math.PI, 0]}>
        <Suspense fallback={null}><GlbModel file="ec_shiny_bldg.glb" scale={1} /></Suspense>
      </group>

      {/* Wildarion Spaceport Launch Arch */}
      <group position={[0, 0, -46]}>
        <mesh position={[-5, 4, 0]}>
          <boxGeometry args={[1.2, 8, 1.2]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.7} />
        </mesh>
        <mesh position={[5, 4, 0]}>
          <boxGeometry args={[1.2, 8, 1.2]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.7} />
        </mesh>
        <mesh position={[0, 8, 0]}>
          <boxGeometry args={[12, 1.2, 1.4]} />
          <meshStandardMaterial color="#facc15" emissive="#f59e0b" emissiveIntensity={0.5} />
        </mesh>
      </group>

      {/* Coconut Palms & Bamboo Bushes */}
      {palms.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, i * 0.9, 0]}>
          <Suspense fallback={null}><GlbModel file="ec_palm_tree.glb" scale={1} /></Suspense>
        </group>
      ))}
      {[[-14, -22], [14, -22], [-18, 4], [18, 4]].map(([x, z], i) => (
        <group key={`bm_${i}`} position={[x, 0, z]}>
          <Suspense fallback={null}><GlbModel file="ec_bamboo.glb" scale={1} /></Suspense>
        </group>
      ))}

      {/* Futuristic Sci-Fi Cars, Park Benches & Solar LED Street Lights */}
      <group position={[-8.5, 0, -6]} rotation={[0, 0.25, 0]}>
        <Suspense fallback={null}><GlbModel file="ec_scifi_car.glb" scale={1} /></Suspense>
      </group>
      <group position={[9.5, 0, -24]} rotation={[0, -1.5, 0]}>
        <Suspense fallback={null}><GlbModel file="ec_scifi_car.glb" scale={1} /></Suspense>
      </group>
      {[[-7, -14], [7, -14]].map(([x, z], i) => (
        <group key={`b_${i}`} position={[x, 0, z]} rotation={[0, i === 0 ? 1.57 : -1.57, 0]}>
          <Suspense fallback={null}><GlbModel file="ec_bench.glb" scale={1} /></Suspense>
        </group>
      ))}
      {[[-6.5, -2], [6.5, -2], [-6.5, -30], [6.5, -30]].map(([x, z], i) => (
        <group key={`l_${i}`} position={[x, 0, z]} rotation={[0, i % 2 === 0 ? 0 : Math.PI, 0]}>
          <Suspense fallback={null}><GlbModel file="ec_street_light.glb" scale={1} /></Suspense>
        </group>
      ))}

      {/* Playable Heroine LOSH (Custom 4-View Avatar from user's uploaded front/back/left/right photos!) */}
      <group ref={playerRef} position={[0, 0, 6]}>
        <Suspense fallback={null}><LoshCustomAvatar height={1.82} /></Suspense>
      </group>

      {/* Partner Kaelen Vance + Walking City Girls & Citizens */}
      <WalkingGlbNpc file="ec_kaelen_boy.glb" startPos={[2.4, 0, -15]} rotY={-0.35} />
      <WalkingGlbNpc file="ec_city_girl_2.glb" startPos={[-12, 0, -8]} patrolRadius={5} speed={1.1} />
      <WalkingGlbNpc file="ec_city_girl_2.glb" startPos={[14, 0, 6]} patrolRadius={6} speed={0.95} />
      <WalkingGlbNpc file="ec_losh_girl.glb" startPos={[18, 0, -24]} patrolRadius={4.5} speed={1.15} />

      {/* Party Pups running around the plaza */}
      <PartyPup pos={[4, 0, -12]} speed={1.4} />
      <PartyPup pos={[-6, 0, 12]} speed={1.25} />
      <PartyPup pos={[18, 0, 18]} speed={1.55} />

      {/* Active Golden Story Objective Beacon */}
      {objective && (
        <group position={objective.pos}>
          <mesh ref={beaconRef} position={[0, 3.2, 0]}>
            <octahedronGeometry args={[0.75, 0]} />
            <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={1.6} />
          </mesh>
          <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.2, 2.7, 28]} />
            <meshBasicMaterial color="#facc15" side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export default function EarthWorldScene(props: {
  touchMove: { x: number; z: number };
  touchJump: boolean;
  activeStep: number;
  onPosUpdate: (x: number, z: number) => void;
  onReachObjective: (step: number) => void;
}) {
  return (
    <Canvas shadows camera={{ position: [0, 4.2, 14.6], fov: 54, near: 0.2, far: 300 }} dpr={[1, 1.5]}>
      <EarthCityWorld {...props} />
    </Canvas>
  );
}
