"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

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

function WalkingCharacter({
  color,
  hairColor,
  startPos,
  patrolRadius = 0,
  speed = 1,
}: {
  color: string;
  hairColor: string;
  startPos: [number, number, number];
  patrolRadius?: number;
  speed?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Mesh>(null);
  const legR = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * speed;
    if (patrolRadius > 0) {
      const x = startPos[0] + Math.cos(t * 0.45) * patrolRadius;
      const z = startPos[2] + Math.sin(t * 0.45) * patrolRadius;
      ref.current.position.set(x, 0, z);
      ref.current.rotation.y = -t * 0.45;
      if (legL.current && legR.current) {
        legL.current.rotation.x = Math.sin(t * 4.5) * 0.45;
        legR.current.rotation.x = -Math.sin(t * 4.5) * 0.45;
      }
    }
  });

  return (
    <group ref={ref} position={startPos}>
      {/* Legs */}
      <mesh ref={legL} position={[-0.14, 0.45, 0]}>
        <boxGeometry args={[0.18, 0.82, 0.18]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>
      <mesh ref={legR} position={[0.14, 0.45, 0]}>
        <boxGeometry args={[0.18, 0.82, 0.18]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>
      {/* Torso */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <boxGeometry args={[0.52, 0.68, 0.28]} />
        <meshStandardMaterial color={color} roughness={0.45} metalness={0.25} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.72, 0]} castShadow>
        <sphereGeometry args={[0.24, 14, 12]} />
        <meshStandardMaterial color="#f5d0b5" roughness={0.6} />
      </mesh>
      {/* Hair */}
      <mesh position={[0, 1.84, -0.04]}>
        <sphereGeometry args={[0.25, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
        <meshStandardMaterial color={hairColor} roughness={0.75} />
      </mesh>
    </group>
  );
}

function PartyPup({ pos, speed }: { pos: [number, number, number]; speed: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * speed;
    ref.current.position.set(pos[0] + Math.sin(t) * 4.5, Math.abs(Math.sin(t * 5)) * 0.22, pos[2] + Math.cos(t * 0.7) * 3.5);
    ref.current.rotation.y = Math.atan2(Math.cos(t) * 4.5, -Math.sin(t * 0.7) * 2.45);
  });
  return (
    <group ref={ref} position={pos}>
      <mesh position={[0, 0.28, 0]}>
        <boxGeometry args={[0.32, 0.28, 0.56]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.44, 0.3]}>
        <sphereGeometry args={[0.17, 10, 10]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.48, -0.32]} rotation={[0.6, 0, 0]}>
        <boxGeometry args={[0.07, 0.26, 0.07]} />
        <meshStandardMaterial color="#d97706" />
      </mesh>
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
  const camYaw = useRef(0);
  const beaconRef = useRef<THREE.Mesh>(null);

  const buildings = useMemo(
    () => [
      { pos: [-38, 14, -18] as [number, number, number], size: [12, 28, 12] as [number, number, number], col: "#1e293b" },
      { pos: [-38, 10, 16] as [number, number, number], size: [14, 20, 10] as [number, number, number], col: "#334155" },
      { pos: [40, 18, -22] as [number, number, number], size: [14, 36, 14] as [number, number, number], col: "#0f172a" },
      { pos: [42, 11, 14] as [number, number, number], size: [12, 22, 12] as [number, number, number], col: "#1e3a8a" },
      { pos: [-18, 15, -56] as [number, number, number], size: [16, 30, 12] as [number, number, number], col: "#0f172a" },
      { pos: [20, 16, -58] as [number, number, number], size: [16, 32, 12] as [number, number, number], col: "#1e293b" },
    ],
    []
  );

  const trees = useMemo<[number, number][]>(
    () => [
      [-10, -10], [10, -10], [-10, 8], [10, 8],
      [-20, -28], [20, -28], [-22, 22], [22, 24],
      [-14, -38], [14, -38], [30, 2], [-30, 2],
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

    // TRUE EARTH 1G GRAVITY (-9.81 m/s² -> snappy, grounded, zero floating!)
    if ((k[" "] || touchJump) && posRef.current.y <= 0.02) {
      velYRef.current = 5.4;
    }
    if (posRef.current.y > 0 || velYRef.current > 0) {
      velYRef.current -= 16.5 * dt; // crisp Earth game gravity feel
      posRef.current.y = Math.max(0, posRef.current.y + velYRef.current * dt);
      if (posRef.current.y === 0 && velYRef.current < 0) velYRef.current = 0;
    }

    if (playerRef.current) {
      playerRef.current.position.copy(posRef.current);
      playerRef.current.rotation.y = rotYRef.current;
    }

    // Smooth third-person follow camera
    const desired = new THREE.Vector3(
      posRef.current.x + Math.sin(camYaw.current) * 0,
      posRef.current.y + 4.8,
      posRef.current.z + 9.2
    );
    camera.position.lerp(desired, 1 - Math.exp(-8 * dt));
    camera.lookAt(posRef.current.x, posRef.current.y + 1.5, posRef.current.z - 2.0);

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
      <fog attach="fog" args={["#7dd3fc", 65, 180]} />
      <ambientLight intensity={0.68} color="#fef3c7" />
      <directionalLight position={[35, 55, 25]} intensity={1.9} color="#fff7ed" castShadow />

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

      {/* Love Park Glowing Heart Fountain */}
      <group position={[0, 0, -18]}>
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[4.2, 4.6, 0.7, 24]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <cylinderGeometry args={[3.6, 3.6, 0.08, 24]} />
          <meshStandardMaterial color="#0ea5e9" emissive="#38bdf8" emissiveIntensity={0.4} roughness={0.1} />
        </mesh>
        <mesh position={[0, 2.2, 0]}>
          <torusGeometry args={[1.1, 0.16, 12, 24]} />
          <meshStandardMaterial color="#f43f5e" emissive="#f43f5e" emissiveIntensity={1.1} />
        </mesh>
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

      {/* Futuristic City Skyscrapers */}
      {buildings.map((b, i) => (
        <mesh key={i} position={b.pos} castShadow receiveShadow>
          <boxGeometry args={b.size} />
          <meshStandardMaterial color={b.col} metalness={0.55} roughness={0.3} />
        </mesh>
      ))}

      {/* Park Trees */}
      {trees.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 1.4, 0]}>
            <cylinderGeometry args={[0.25, 0.35, 2.8, 8]} />
            <meshStandardMaterial color="#78350f" roughness={0.9} />
          </mesh>
          <mesh position={[0, 3.6, 0]}>
            <coneGeometry args={[1.8, 3.2, 10]} />
            <meshStandardMaterial color="#15803d" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Heroine LOSH (Player-Controlled, Grounded in 1G Earth Gravity!) */}
      <group ref={playerRef} position={[0, 0, 6]}>
        <WalkingCharacter color="#ec4899" hairColor="#1e1b4b" startPos={[0, 0, 0]} />
      </group>

      {/* Partner Kaelen Vance + Walking City Girls & Citizens */}
      <WalkingCharacter color="#0ea5e9" hairColor="#0f172a" startPos={[2.2, 0, -15]} />
      <WalkingCharacter color="#a855f7" hairColor="#451a03" startPos={[-12, 0, -8]} patrolRadius={5} speed={1.1} />
      <WalkingCharacter color="#f43f5e" hairColor="#18181b" startPos={[14, 0, 6]} patrolRadius={6} speed={0.95} />
      <WalkingCharacter color="#22c55e" hairColor="#3b0764" startPos={[16, 0, -24]} patrolRadius={4.5} speed={1.2} />
      <WalkingCharacter color="#f59e0b" hairColor="#0f172a" startPos={[-18, 0, 10]} patrolRadius={5.5} speed={1.0} />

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
    <Canvas shadows camera={{ position: [0, 4.8, 15.2], fov: 54, near: 0.2, far: 300 }} dpr={[1, 1.5]}>
      <EarthCityWorld {...props} />
    </Canvas>
  );
}
