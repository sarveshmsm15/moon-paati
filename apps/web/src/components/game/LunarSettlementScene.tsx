"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Stars, Html } from "@react-three/drei";
import * as THREE from "three";
import { AstronautAvatar } from "./AstronautAvatar";
import { PaatiNpc } from "./PaatiNpc";
import { SettlementCrewNpcs } from "./SettlementCrewNpcs";
import { AlienEnemies } from "./AlienEnemies";
import { GlbModel } from "./GlbModel";
import { getAssetPath } from "@/lib/assetPath";
import { INGREDIENT_CATALOG } from "@moon-paati/game-core";
import type {
  AlienEnemyState,
  AnimationState,
  AstronautCustomization,
  RemotePlayerState,
  SharedWorldState,
  Vector3Tuple,
} from "@moon-paati/shared-types";

export interface InteractableTarget {
  id: string;
  label: string;
  kind: "paati" | "stove" | "ingredient" | "oxygen" | "irrigation";
  itemId?: string;
  position: [number, number, number];
}

export const WORLD_INTERACTABLES: InteractableTarget[] = [
  { id: "paati_npc", label: "Talk to Paati", kind: "paati", position: [0, 0, -6.5] },
  { id: "kitchen_stove", label: "Cook at Paati's Stove", kind: "stove", position: [1.8, 0, -7.2] },
  { id: "greenhouse_irrigation", label: "Activate Greenhouse Irrigation", kind: "irrigation", position: [15.5, 0, -4.5] },
  { id: "node_rice", label: "Collect Starlight Rice", kind: "ingredient", itemId: "starlight_rice", position: [18.5, 0, -2.5] },
  { id: "node_curry", label: "Collect Moon Curry Leaves", kind: "ingredient", itemId: "moon_curry_leaves", position: [20.2, 0, -5.2] },
  { id: "node_tomato", label: "Collect Fresh Tomato", kind: "ingredient", itemId: "crater_tomato", position: [17.2, 0, -6.0] },
  { id: "node_chili", label: "Collect Green Chili", kind: "ingredient", itemId: "green_chili", position: [19.8, 0, -1.8] },
  { id: "node_onion", label: "Collect Crater Onion", kind: "ingredient", itemId: "crater_onion", position: [-1.5, 0, 17.5] },
  { id: "node_oil", label: "Collect Cooking Oil", kind: "ingredient", itemId: "cooking_oil", position: [-18.5, 0, -1.5] },
  { id: "node_beans", label: "Collect Roasted Moon Beans", kind: "ingredient", itemId: "roasted_moon_beans", position: [-19.8, 0, -5.5] },
  { id: "node_health", label: "Pick Up Space Health Kit", kind: "ingredient", itemId: "health_kit", position: [-16.0, 0, -6.2] },
  { id: "oxygen_console", label: "Repair Oxygen & Supply Lock", kind: "oxygen", position: [-17.8, 0, -4.0] },
  { id: "node_pepper", label: "Collect Cosmic Pepper", kind: "ingredient", itemId: "cosmic_pepper", position: [18.5, 0, 18.0] },
];

interface LunarSettlementSceneProps {
  customization: AstronautCustomization;
  displayName: string;
  remotePlayers: RemotePlayerState[];
  worldState: SharedWorldState | null;
  aliens: AlienEnemyState[];
  activeWaypoint: [number, number, number] | null;
  touchMove: { x: number; z: number };
  touchJump: boolean;
  touchSprint: boolean;
  stunTriggerSeq: number;
  onAliensUpdate: (aliens: AlienEnemyState[]) => void;
  onPlayerDamage: (amount: number) => void;
  onNearTargetChange: (target: InteractableTarget | null) => void;
  onInteract: (target: InteractableTarget) => void;
  onPlayerMoveSync: (pos: Vector3Tuple, rotY: number, anim: AnimationState) => void;
  onEnemyDefeated?: (alien: AlienEnemyState) => void;
}

export function LunarSettlementScene({
  customization,
  displayName,
  remotePlayers,
  worldState,
  aliens,
  activeWaypoint,
  touchMove,
  touchJump,
  touchSprint,
  stunTriggerSeq,
  onAliensUpdate,
  onPlayerDamage,
  onNearTargetChange,
  onInteract,
  onPlayerMoveSync,
  onEnemyDefeated,
}: LunarSettlementSceneProps) {
  const { camera } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const posRef = useRef(new THREE.Vector3(0, 0, 2));
  const velYRef = useRef(0);
  const rotYRef = useRef(Math.PI);
  const animRef = useRef<AnimationState>("idle");
  const cameraYaw = useRef(0);
  const isDragging = useRef(false);
  const lastMouseX = useRef(0);
  const syncTimer = useRef(0);
  const aiTimer = useRef(0);
  const lastHurtAt = useRef(0);
  const nearTargetRef = useRef<InteractableTarget | null>(null);
  const aliensRef = useRef(aliens);
  aliensRef.current = aliens;

  const playerWrapperRef = useRef<THREE.Group>(null);
  const [animState, setAnimState] = useState<AnimationState>("idle");
  const [boltPos, setBoltPos] = useState<[number, number, number] | null>(null);

  const fireStunBlaster = React.useCallback(() => {
    const dirX = Math.sin(rotYRef.current);
    const dirZ = Math.cos(rotYRef.current);
    setBoltPos([
      posRef.current.x + dirX * 2.2,
      posRef.current.y + 1.0,
      posRef.current.z + dirZ * 2.2,
    ]);
    setTimeout(() => setBoltPos(null), 180);

    const now = Date.now();
    let hitAny = false;
    const nextAliens = aliensRef.current.map((a) => {
      if (a.defeatedUntil > now) return a;
      const dx = a.position.x - posRef.current.x;
      const dz = a.position.z - posRef.current.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 6.2) {
        hitAny = true;
        const nextHp = Math.max(0, a.hp - 25);
        const knockX = a.position.x + (dx / Math.max(dist, 0.1)) * 1.4;
        const knockZ = a.position.z + (dz / Math.max(dist, 0.1)) * 1.4;
        const updated: AlienEnemyState = {
          ...a,
          hp: nextHp,
          position: { ...a.position, x: knockX, z: knockZ },
          stunnedUntil: now + 2200,
          defeatedUntil: nextHp === 0 ? now + 18000 : 0,
          discovered: true,
        };
        if (nextHp === 0) {
          onEnemyDefeated?.(updated);
        }
        return updated;
      }
      return a;
    });

    if (hitAny) {
      onAliensUpdate(nextAliens);
    }
  }, [onAliensUpdate, onEnemyDefeated]);

  const [surfaceTex, setSurfaceTex] = useState<THREE.Texture | null>(null);
  const [skyMoonTex, setSkyMoonTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load(getAssetPath("/images/moon-surface.jpg"), (tex) => {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(7, 7);
      tex.colorSpace = THREE.SRGBColorSpace;
      setSurfaceTex(tex);
    });
    loader.load(getAssetPath("/images/moon-globe.jpg"), (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      setSkyMoonTex(tex);
    });
  }, []);

  useEffect(() => {
    if (stunTriggerSeq > 0) {
      fireStunBlaster();
    }
  }, [stunTriggerSeq, fireStunBlaster]);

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
        if (e.button === 0) {
          isDragging.current = true;
          lastMouseX.current = e.clientX;
        }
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
    const isSprinting = Boolean(k["shift"]) || touchSprint;
    const speed = isSprinting ? 8.2 : 5.0;

    if (isMoving) {
      const inputVec = new THREE.Vector3(moveX, 0, moveZ).normalize();
      inputVec.applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraYaw.current);
      posRef.current.x = THREE.MathUtils.clamp(posRef.current.x + inputVec.x * speed * dt, -28, 28);
      posRef.current.z = THREE.MathUtils.clamp(posRef.current.z + inputVec.z * speed * dt, -28, 28);
      rotYRef.current = Math.atan2(inputVec.x, inputVec.z);
    }

    if ((k[" "] || touchJump) && posRef.current.y <= 0.01) {
      velYRef.current = 5.6;
    }
    velYRef.current -= 8.0 * dt;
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

    const camOffset = new THREE.Vector3(0, 4.4, 7.8).applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      cameraYaw.current
    );
    const desiredCamPos = posRef.current.clone().add(camOffset);
    camera.position.lerp(desiredCamPos, 1 - Math.exp(-8 * dt));
    camera.lookAt(posRef.current.x, posRef.current.y + 1.2, posRef.current.z);

    // Proximity check
    let closest: InteractableTarget | null = null;
    let minDist = 3.2;
    for (const target of WORLD_INTERACTABLES) {
      const d = Math.hypot(posRef.current.x - target.position[0], posRef.current.z - target.position[2]);
      if (d < minDist) {
        minDist = d;
        closest = target;
      }
    }
    if (closest?.id !== nearTargetRef.current?.id) {
      nearTargetRef.current = closest;
      onNearTargetChange(closest);
    }

    // Throttled 10Hz Alien AI update
    aiTimer.current += dt;
    if (aiTimer.current >= 0.1) {
      const stepDt = aiTimer.current;
      aiTimer.current = 0;
      const now = Date.now();
      let changed = false;

      const updatedAliens = aliensRef.current.map((a) => {
        if (a.defeatedUntil > 0 && a.defeatedUntil <= now) {
          changed = true;
          return { ...a, hp: a.maxHp, defeatedUntil: 0, position: { ...a.homePosition } };
        }
        if (a.defeatedUntil > now || a.stunnedUntil > now) return a;

        const dx = posRef.current.x - a.position.x;
        const dz = posRef.current.z - a.position.z;
        const dist = Math.hypot(dx, dz);

        if (dist <= a.detectRange) {
          changed = true;
          if (dist <= a.attackRange && now - lastHurtAt.current > 1400) {
            lastHurtAt.current = now;
            onPlayerDamage(a.damage);
          }
          const nx = dist > 0.1 ? a.position.x + (dx / dist) * a.speed * stepDt : a.position.x;
          const nz = dist > 0.1 ? a.position.z + (dz / dist) * a.speed * stepDt : a.position.z;
          return {
            ...a,
            discovered: true,
            rotationY: Math.atan2(dx, dz),
            position: { ...a.position, x: nx, z: nz },
          };
        }

        // Gentle patrol around home
        const t = now * 0.001;
        const px = a.homePosition.x + Math.sin(t + a.homePosition.z) * 1.6;
        const pz = a.homePosition.z + Math.cos(t + a.homePosition.x) * 1.6;
        if (Math.hypot(px - a.position.x, pz - a.position.z) > 0.2) {
          changed = true;
          return {
            ...a,
            position: { ...a.position, x: px, z: pz },
            rotationY: Math.atan2(px - a.position.x, pz - a.position.z),
          };
        }
        return a;
      });

      if (changed) {
        onAliensUpdate(updatedAliens);
      }
    }

    // 15Hz transform sync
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
      <fog attach="fog" args={["#050811", 26, 78]} />

      <ambientLight intensity={0.45} color="#BDD6E6" />
      <directionalLight position={[18, 26, 14]} intensity={1.6} color="#F4EFE6" castShadow />
      <Stars radius={100} depth={50} count={3500} factor={3.6} fade speed={0.3} />

      {/* Distant Earth */}
      <mesh position={[-28, 26, -45]}>
        <sphereGeometry args={[6.5, 32, 32]} />
        <meshStandardMaterial color="#2563EB" emissive="#1D4ED8" emissiveIntensity={0.45} roughness={0.6} />
      </mesh>

      {/* Blender-Exported Lunar Lander Shuttle & Indian Flag (Images 1 & 2) */}
      <group position={[-10, 0, -11]} rotation={[0, 0.5, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="lander.glb" />
        </Suspense>
      </group>
      <group position={[11, 0, -10]} rotation={[0, -0.3, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="indian_flag.glb" />
        </Suspense>
      </group>

      {/* Glowing Gold Coins along the Settlement Path (Image 1) */}
      {[
        [4, 0, -2],
        [7, 0, -2.5],
        [10, 0, -3],
        [0, 0, 7],
        [0, 0, 11],
      ].map(([cx, cy, cz], idx) => (
        <group key={idx} position={[cx, cy, cz]}>
          <Suspense fallback={null}>
            <GlbModel file="coin.glb" />
          </Suspense>
        </group>
      ))}

      {/* Orbital Moon in the Lunar Sky */}
      <mesh position={[-28, 22, -48]}>
        <sphereGeometry args={[7.5, 48, 48]} />
        <meshStandardMaterial
          map={skyMoonTex}
          color={skyMoonTex ? "#FFFFFF" : "#A0AABB"}
          roughness={0.9}
          emissive="#101524"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Expanded Lunar Terrain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[46, 64]} />
        <meshStandardMaterial
          map={surfaceTex}
          bumpMap={surfaceTex}
          bumpScale={0.28}
          color={surfaceTex ? "#9AA3B5" : "#262D3D"}
          roughness={0.95}
        />
      </mesh>

      {/* Settlement Roads */}
      <mesh position={[0, 0.02, -4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[36, 2.6]} />
        <meshStandardMaterial color="#182032" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.02, 6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.8, 28]} />
        <meshStandardMaterial color="#182032" roughness={0.8} />
      </mesh>

      {/* ZONE 0: PAATI'S LUNAR KITCHEN */}
      <group position={[0, 0, -7]}>
        <pointLight position={[0, 3.4, 0]} intensity={2.6} distance={16} color="#DE8435" />
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <cylinderGeometry args={[5.0, 5.2, 0.14, 32]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        <mesh>
          <sphereGeometry args={[5.0, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial color="#DE8435" transparent opacity={0.14} roughness={0.2} side={2} />
        </mesh>
        {/* Stove */}
        <mesh position={[1.8, 0.5, -0.2]} castShadow>
          <boxGeometry args={[1.6, 1.0, 0.9]} />
          <meshStandardMaterial color="#334155" metalness={0.4} />
        </mesh>
        <mesh position={[1.8, 1.04, -0.2]}>
          <cylinderGeometry args={[0.32, 0.35, 0.08, 16]} />
          <meshStandardMaterial color="#E40712" emissive="#DE8435" emissiveIntensity={1.0} />
        </mesh>
        <Html position={[0, 5.2, 0]} center distanceFactor={20}>
          <div className="px-3 py-1 bg-[#111726]/90 border border-[#DE8435] text-xs font-display text-[#DE8435] whitespace-nowrap">
            PAATI&apos;S LUNAR KITCHEN
          </div>
        </Html>
      </group>
      <PaatiNpc position={[0, 0, -6.5]} />

      {/* LOCATION A: LUNAR GREENHOUSE */}
      <group position={[18, 0, -4]}>
        <pointLight position={[0, 3.6, 0]} intensity={2.2} distance={16} color="#4ADE80" />
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <cylinderGeometry args={[5.4, 5.6, 0.14, 32]} />
          <meshStandardMaterial color="#142922" />
        </mesh>
        <mesh>
          <sphereGeometry args={[5.4, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial color="#4ADE80" transparent opacity={0.15} wireframe={false} side={2} />
        </mesh>
        <mesh>
          <sphereGeometry args={[5.42, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshBasicMaterial color="#BDD6E6" wireframe transparent opacity={0.22} />
        </mesh>
        {/* Hydroponic Planter Beds */}
        <mesh position={[0.5, 0.3, 1.2]} castShadow>
          <boxGeometry args={[3.2, 0.5, 1.2]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        <mesh position={[0.5, 0.65, 1.2]}>
          <boxGeometry args={[3.0, 0.2, 1.0]} />
          <meshStandardMaterial color="#22C55E" />
        </mesh>
        <Html position={[0, 5.6, 0]} center distanceFactor={20}>
          <div className="px-3 py-1 bg-[#111726]/90 border border-[#4ADE80] text-xs font-display text-[#4ADE80] whitespace-nowrap">
            LUNAR GREENHOUSE
          </div>
        </Html>
      </group>

      {/* LOCATION C: ABANDONED SUPPLY & RESEARCH STATION */}
      <group position={[-18, 0, -4]}>
        <pointLight
          position={[0, 3.2, 0]}
          intensity={2.0}
          distance={15}
          color={worldState?.oxygenRepaired ? "#4ADE80" : "#38BDF8"}
        />
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <cylinderGeometry args={[5.0, 5.2, 0.14, 32]} />
          <meshStandardMaterial color="#17253B" />
        </mesh>
        {/* Storage Building + Radar Dish */}
        <mesh position={[-1.5, 1.4, -2.5]} castShadow>
          <boxGeometry args={[3.4, 2.8, 2.8]} />
          <meshStandardMaterial color="#334155" metalness={0.4} roughness={0.5} />
        </mesh>
        <mesh position={[-1.5, 3.4, -2.5]} rotation={[0.4, 0.3, 0]}>
          <coneGeometry args={[1.2, 0.7, 16, 1, true]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.6} side={2} />
        </mesh>
        {/* Oxygen Console */}
        <mesh position={[0.2, 0.75, 0]} castShadow>
          <boxGeometry args={[1.4, 1.5, 0.7]} />
          <meshStandardMaterial color="#1E293B" metalness={0.6} />
        </mesh>
        <Html position={[0, 4.6, 0]} center distanceFactor={20}>
          <div className="px-3 py-1 bg-[#111726]/90 border border-[#38BDF8] text-xs font-display text-[#38BDF8] whitespace-nowrap">
            SUPPLY &amp; RESEARCH STATION
          </div>
        </Html>
      </group>

      {/* LOCATION B: CRATER EXPLORATION ZONE + ROVER */}
      <group position={[0, 0, 18]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <ringGeometry args={[3.5, 5.0, 32]} />
          <meshStandardMaterial color="#3B4254" roughness={0.95} />
        </mesh>
        {/* Blender-Exported Lunar Rover */}
        <group position={[-6, 0, -5]}>
          <Suspense fallback={null}>
            <GlbModel file="lunar_rover.glb" />
          </Suspense>
        </group>
        <Html position={[0, 2.8, 0]} center distanceFactor={20}>
          <div className="px-3 py-1 bg-[#111726]/90 border border-[#BDD6E6]/60 text-xs font-display text-[#BDD6E6] whitespace-nowrap">
            CRATER EXPLORATION ZONE
          </div>
        </Html>
      </group>

      {/* LOCATION D: ALIEN TERRITORY (Blender Glowing Crystals & Alien Mushrooms) */}
      <group position={[18, 0, 18]}>
        <pointLight position={[0, 3.0, 0]} intensity={2.2} distance={15} color="#A855F7" />
        <group position={[-2.5, 0, -1.5]}>
          <Suspense fallback={null}>
            <GlbModel file="crystal.glb" />
          </Suspense>
        </group>
        <group position={[2.8, 0, 1.8]} rotation={[0, 1.2, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="crystal.glb" scale={0.85} />
          </Suspense>
        </group>
        <Html position={[0, 3.4, 0]} center distanceFactor={20}>
          <div className="px-3 py-1 bg-[#111726]/90 border border-[#A855F7] text-xs font-display text-[#C084FC] whitespace-nowrap">
            ALIEN TERRITORY
          </div>
        </Html>
      </group>

      {/* Settlement Official NPCs */}
      <SettlementCrewNpcs />

      {/* Collectible Ingredient Nodes with Golden Halo Rings */}
      {WORLD_INTERACTABLES.filter((t) => t.kind === "ingredient" && t.itemId).map((node) => {
        const meta = INGREDIENT_CATALOG[node.itemId!];
        return (
          <group key={node.id} position={[node.position[0], 0.45, node.position[2]]}>
            <mesh castShadow>
              <octahedronGeometry args={[0.36, 0]} />
              <meshStandardMaterial color={meta.color} emissive={meta.color} emissiveIntensity={0.75} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.4, 0]}>
              <ringGeometry args={[0.45, 0.65, 24]} />
              <meshBasicMaterial color="#FBBF24" transparent opacity={0.7} side={2} />
            </mesh>
          </group>
        );
      })}

      {/* Active World-Space Waypoint Beam */}
      {activeWaypoint && (
        <group position={activeWaypoint}>
          <mesh position={[0, 5, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 10, 12]} />
            <meshBasicMaterial color="#FBBF24" transparent opacity={0.28} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]}>
            <ringGeometry args={[1.0, 1.35, 32]} />
            <meshBasicMaterial color="#FBBF24" transparent opacity={0.85} side={2} />
          </mesh>
        </group>
      )}

      {/* Stun Blaster Bolt */}
      {boltPos && (
        <mesh position={boltPos}>
          <sphereGeometry args={[0.22, 12, 12]} />
          <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={2.5} />
        </mesh>
      )}

      {/* 5 Stylized Alien Enemies */}
      <AlienEnemies aliens={aliens} />

      {/* Local Player Astronaut + Hovering Companion Drone */}
      <group ref={playerWrapperRef} position={[0, 0, 2]}>
        <AstronautAvatar
          position={[0, 0, 0]}
          rotationY={0}
          animation={animState}
          customization={customization}
          label={displayName}
          showCompanionDrone
        />
      </group>

      {/* Remote Duo Co-op Players */}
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
