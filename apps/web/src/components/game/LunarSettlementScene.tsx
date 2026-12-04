"use client";

import React, { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Stars, Html } from "@react-three/drei";
import * as THREE from "three";
import { AstronautAvatar } from "./AstronautAvatar";
import { PaatiNpc } from "./PaatiNpc";
import { INGREDIENT_CATALOG } from "@moon-paati/game-core";
import type {
  AnimationState,
  AstronautCustomization,
  RemotePlayerState,
  SharedWorldState,
  Vector3Tuple,
} from "@moon-paati/shared-types";

export interface InteractableTarget {
  id: string;
  label: string;
  kind: "paati" | "stove" | "ingredient" | "oxygen";
  itemId?: string;
  position: [number, number, number];
}

export const WORLD_INTERACTABLES: InteractableTarget[] = [
  { id: "paati_npc", label: "Talk to Paati", kind: "paati", position: [0, 0, -5.5] },
  { id: "kitchen_stove", label: "Cook at Paati's Stove", kind: "stove", position: [1.8, 0, -6.2] },
  { id: "node_rice", label: "Harvest Starlight Rice", kind: "ingredient", itemId: "starlight_rice", position: [9.5, 0, 1.2] },
  { id: "node_curry", label: "Harvest Moon Curry Leaves", kind: "ingredient", itemId: "moon_curry_leaves", position: [11.2, 0, 2.8] },
  { id: "node_tomato", label: "Harvest Crater Tomato", kind: "ingredient", itemId: "crater_tomato", position: [8.8, 0, 3.4] },
  { id: "node_onion", label: "Collect Crater Onion", kind: "ingredient", itemId: "crater_onion", position: [-1.5, 0, 11.5] },
  { id: "node_pepper", label: "Collect Cosmic Pepper", kind: "ingredient", itemId: "cosmic_pepper", position: [2.5, 0, 12.8] },
  { id: "node_beans", label: "Collect Roasted Moon Beans", kind: "ingredient", itemId: "roasted_moon_beans", position: [-11.0, 0, 3.2] },
  { id: "oxygen_console", label: "Repair Oxygen Console", kind: "oxygen", position: [-9.8, 0, 1.2] },
];

interface LunarSettlementSceneProps {
  customization: AstronautCustomization;
  displayName: string;
  remotePlayers: RemotePlayerState[];
  worldState: SharedWorldState | null;
  touchMove: { x: number; z: number };
  touchJump: boolean;
  onNearTargetChange: (target: InteractableTarget | null) => void;
  onInteract: (target: InteractableTarget) => void;
  onPlayerMoveSync: (pos: Vector3Tuple, rotY: number, anim: AnimationState) => void;
}

export function LunarSettlementScene({
  customization,
  displayName,
  remotePlayers,
  worldState,
  touchMove,
  touchJump,
  onNearTargetChange,
  onInteract,
  onPlayerMoveSync,
}: LunarSettlementSceneProps) {
  const { camera } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const posRef = useRef(new THREE.Vector3(0, 0, 3));
  const velYRef = useRef(0);
  const rotYRef = useRef(Math.PI);
  const animRef = useRef<AnimationState>("idle");
  const cameraYaw = useRef(0);
  const isDragging = useRef(false);
  const lastMouseX = useRef(0);
  const syncTimer = useRef(0);
  const nearTargetRef = useRef<InteractableTarget | null>(null);

  // Local visual state via ref-updated group
  const playerWrapperRef = useRef<THREE.Group>(null);
  const [animState, setAnimState] = React.useState<AnimationState>("idle");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();
      keys.current[k] = true;
      if (k === "e" && nearTargetRef.current) {
        onInteract(nearTargetRef.current);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = false;
    };
    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement)?.tagName === "CANVAS") {
        isDragging.current = true;
        lastMouseX.current = e.clientX;
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging.current) return;
      const dx = e.clientX - lastMouseX.current;
      lastMouseX.current = e.clientX;
      cameraYaw.current -= dx * 0.006;
    };
    const onPointerUp = () => {
      isDragging.current = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [onInteract]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const k = keys.current;

    let moveX = touchMove.x;
    let moveZ = touchMove.z;
    if (k["w"] || k["arrowup"]) moveZ -= 1;
    if (k["s"] || k["arrowdown"]) moveZ += 1;
    if (k["a"] || k["arrowleft"]) moveX -= 1;
    if (k["d"] || k["arrowright"]) moveX += 1;

    const isMoving = Math.abs(moveX) > 0.05 || Math.abs(moveZ) > 0.05;
    const isSprinting = Boolean(k["shift"]);
    const speed = isSprinting ? 7.2 : 4.4;

    if (isMoving) {
      const inputVec = new THREE.Vector3(moveX, 0, moveZ).normalize();
      inputVec.applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraYaw.current);
      posRef.current.x = THREE.MathUtils.clamp(posRef.current.x + inputVec.x * speed * dt, -22, 22);
      posRef.current.z = THREE.MathUtils.clamp(posRef.current.z + inputVec.z * speed * dt, -22, 22);
      rotYRef.current = Math.atan2(inputVec.x, inputVec.z);
    }

    // Low-gravity lunar jump
    if ((k[" "] || touchJump) && posRef.current.y <= 0.01) {
      velYRef.current = 5.4;
    }
    velYRef.current -= 7.8 * dt;
    posRef.current.y = Math.max(0, posRef.current.y + velYRef.current * dt);
    if (posRef.current.y === 0 && velYRef.current < 0) velYRef.current = 0;

    const nextAnim: AnimationState =
      posRef.current.y > 0.12 ? "jump" : isMoving ? (isSprinting ? "run" : "walk") : "idle";
    if (nextAnim !== animRef.current) {
      animRef.current = nextAnim;
      setAnimState(nextAnim);
    }

    if (playerWrapperRef.current) {
      playerWrapperRef.current.position.copy(posRef.current);
      playerWrapperRef.current.rotation.y = rotYRef.current;
    }

    // Smooth third-person follow camera
    const camOffset = new THREE.Vector3(0, 4.2, 7.6).applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      cameraYaw.current
    );
    const desiredCamPos = posRef.current.clone().add(camOffset);
    camera.position.lerp(desiredCamPos, 1 - Math.exp(-8 * dt));
    camera.lookAt(posRef.current.x, posRef.current.y + 1.2, posRef.current.z);

    // Proximity check
    let closest: InteractableTarget | null = null;
    let minDist = 3.1;
    for (const target of WORLD_INTERACTABLES) {
      const dx = posRef.current.x - target.position[0];
      const dz = posRef.current.z - target.position[2];
      const d = Math.hypot(dx, dz);
      if (d < minDist) {
        minDist = d;
        closest = target;
      }
    }
    if (closest?.id !== nearTargetRef.current?.id) {
      nearTargetRef.current = closest;
      onNearTargetChange(closest);
    }

    // Throttled 15Hz multiplayer transform sync
    syncTimer.current += dt;
    if (syncTimer.current >= 0.066) {
      syncTimer.current = 0;
      onPlayerMoveSync(
        { x: posRef.current.x, y: posRef.current.y, z: posRef.current.z },
        rotYRef.current,
        animRef.current
      );
    }
  });

  return (
    <>
      <color attach="background" args={["#050811"]} />
      <fog attach="fog" args={["#050811", 22, 65]} />

      <ambientLight intensity={0.4} color="#BDD6E6" />
      <directionalLight
        position={[15, 22, 12]}
        intensity={1.5}
        color="#F4EFE6"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <Stars radius={90} depth={45} count={3200} factor={3.5} fade speed={0.3} />

      {/* Distant Earth */}
      <mesh position={[-25, 24, -40]}>
        <sphereGeometry args={[5.5, 32, 32]} />
        <meshStandardMaterial color="#2563EB" emissive="#1E3A8A" emissiveIntensity={0.4} roughness={0.6} />
      </mesh>

      {/* Lunar Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[36, 64]} />
        <meshStandardMaterial color="#262D3D" roughness={0.95} />
      </mesh>

      {/* Settlement Walkways */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[2.5, 13.5, 48]} />
        <meshStandardMaterial color="#182032" roughness={0.8} />
      </mesh>

      {/* ZONE 1: PAATI'S LUNAR KITCHEN DOME */}
      <group position={[0, 0, -6]}>
        <pointLight position={[0, 3.2, 0]} intensity={2.4} distance={14} color="#DE8435" />
        <mesh position={[0, 0.05, 0]} receiveShadow>
          <cylinderGeometry args={[4.6, 4.8, 0.12, 32]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[4.6, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial
            color="#DE8435"
            transparent
            opacity={0.14}
            roughness={0.2}
            side={2}
          />
        </mesh>
        {/* Stove Counter */}
        <mesh position={[1.8, 0.5, -0.2]} castShadow>
          <boxGeometry args={[1.6, 1.0, 0.9]} />
          <meshStandardMaterial color="#334155" metalness={0.4} />
        </mesh>
        <mesh position={[1.8, 1.03, -0.2]}>
          <cylinderGeometry args={[0.32, 0.35, 0.08, 16]} />
          <meshStandardMaterial color="#E40712" emissive="#DE8435" emissiveIntensity={0.9} />
        </mesh>
        <Html position={[0, 4.8, 0]} center distanceFactor={18}>
          <div className="px-3 py-1 bg-[#111726]/90 border border-[#DE8435] text-xs font-display text-[#DE8435] whitespace-nowrap">
            PAATI&apos;S LUNAR KITCHEN
          </div>
        </Html>
      </group>

      <PaatiNpc position={[0, 0, -5.5]} />

      {/* ZONE 2: HYDROPONIC GREENHOUSE DOME */}
      <group position={[10, 0, 2]}>
        <pointLight position={[0, 3, 0]} intensity={1.8} distance={12} color="#4ADE80" />
        <mesh position={[0, 0.05, 0]} receiveShadow>
          <cylinderGeometry args={[4.2, 4.4, 0.12, 32]} />
          <meshStandardMaterial color="#142922" />
        </mesh>
        <mesh>
          <sphereGeometry args={[4.2, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial color="#4ADE80" transparent opacity={0.13} side={2} />
        </mesh>
        <Html position={[0, 4.4, 0]} center distanceFactor={18}>
          <div className="px-3 py-1 bg-[#111726]/90 border border-[#4ADE80] text-xs font-display text-[#4ADE80] whitespace-nowrap">
            HYDROPONIC GREENHOUSE
          </div>
        </Html>
      </group>

      {/* ZONE 3: RESEARCH & OXYGEN STATION */}
      <group position={[-10, 0, 2]}>
        <pointLight
          position={[0, 2.8, 0]}
          intensity={1.8}
          distance={12}
          color={worldState?.oxygenRepaired ? "#4ADE80" : "#38BDF8"}
        />
        <mesh position={[0, 0.05, 0]} receiveShadow>
          <cylinderGeometry args={[4.0, 4.2, 0.12, 32]} />
          <meshStandardMaterial color="#17253B" />
        </mesh>
        {/* Oxygen Console */}
        <mesh position={[0.2, 0.75, -0.8]} castShadow>
          <boxGeometry args={[1.4, 1.5, 0.7]} />
          <meshStandardMaterial color="#1E293B" metalness={0.6} />
        </mesh>
        <mesh position={[0.2, 1.2, -0.43]}>
          <boxGeometry args={[0.9, 0.45, 0.05]} />
          <meshStandardMaterial
            color={worldState?.oxygenRepaired ? "#4ADE80" : "#E40712"}
            emissive={worldState?.oxygenRepaired ? "#4ADE80" : "#E40712"}
            emissiveIntensity={1.2}
          />
        </mesh>
        <Html position={[0, 3.6, 0]} center distanceFactor={18}>
          <div className="px-3 py-1 bg-[#111726]/90 border border-[#38BDF8] text-xs font-display text-[#38BDF8] whitespace-nowrap">
            RESEARCH &amp; OXYGEN STATION
          </div>
        </Html>
      </group>

      {/* ZONE 4: OUTDOOR LUNAR CRATER */}
      <group position={[0, 0, 12]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <ringGeometry args={[3.0, 4.2, 32]} />
          <meshStandardMaterial color="#3B4254" roughness={0.95} />
        </mesh>
        <Html position={[0, 2.6, 0]} center distanceFactor={18}>
          <div className="px-3 py-1 bg-[#111726]/90 border border-[#BDD6E6]/60 text-xs font-display text-[#BDD6E6] whitespace-nowrap">
            LUNAR CRATER ZONE
          </div>
        </Html>
      </group>

      {/* COLLECTIBLE INGREDIENT NODES */}
      {WORLD_INTERACTABLES.filter((t) => t.kind === "ingredient" && t.itemId).map((node) => {
        const meta = INGREDIENT_CATALOG[node.itemId!];
        return (
          <group key={node.id} position={[node.position[0], 0.45, node.position[2]]}>
            <mesh castShadow>
              <octahedronGeometry args={[0.34, 0]} />
              <meshStandardMaterial
                color={meta.color}
                emissive={meta.color}
                emissiveIntensity={0.7}
              />
            </mesh>
          </group>
        );
      })}

      {/* LOCAL PLAYER ASTRONAUT */}
      <group ref={playerWrapperRef} position={[0, 0, 3]}>
        <AstronautAvatar
          position={[0, 0, 0]}
          rotationY={0}
          animation={animState}
          customization={customization}
          label={displayName}
        />
      </group>

      {/* REMOTE MULTIPLAYER ASTRONAUTS */}
      {remotePlayers.map((rp) => (
        <AstronautAvatar
          key={rp.playerId}
          position={[rp.position.x, rp.position.y, rp.position.z]}
          rotationY={rp.rotationY}
          animation={rp.animation}
          customization={rp.customization}
          label={rp.displayName}
        />
      ))}
    </>
  );
}
