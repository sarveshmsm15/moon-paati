"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, useAnimations, useGLTF } from "@react-three/drei";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import * as THREE from "three";
import type { AnimationState, AstronautCustomization } from "@moon-paati/shared-types";
import { getAssetPath } from "@/lib/assetPath";
import { GlbModel, ModelErrorBoundary } from "./GlbModel";

interface AstronautAvatarProps {
  position: [number, number, number];
  rotationY: number;
  animation: AnimationState;
  customization: AstronautCustomization;
  label?: string;
  showCompanionDrone?: boolean;
  isFloating?: boolean;
  isFiring?: boolean;
}

function AnimatedAstronautHq({
  animation,
  isFloating,
  wristBoneRef,
}: {
  animation: AnimationState;
  isFloating: boolean;
  wristBoneRef: React.MutableRefObject<THREE.Object3D | null>;
}) {
  const url = getAssetPath("/models/astronaut_hq.glb");
  const { scene, animations } = useGLTF(url);
  const groupRef = useRef<THREE.Group>(null);

  const clonedScene = useMemo(() => {
    const copy = cloneSkinned(scene) as THREE.Group;
    copy.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        mesh.frustumCulled = false;
        if (mesh.material && !Array.isArray(mesh.material)) {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          if ("envMapIntensity" in mat) {
            mat.envMapIntensity = 1.25;
          }
        }
      }
    });
    return copy;
  }, [scene]);

  useEffect(() => {
    let found: THREE.Object3D | null = null;
    clonedScene.traverse((obj) => {
      if (!found && obj.name && /r_?wrist|righthand|r_?hand/i.test(obj.name)) {
        found = obj;
      }
    });
    wristBoneRef.current = found;
    return () => {
      wristBoneRef.current = null;
    };
  }, [clonedScene, wristBoneRef]);

  const { actions, names } = useAnimations(animations, groupRef);

  useEffect(() => {
    if (!names.length) return;
    let targetClip = "idle";
    if (animation === "run" || animation === "walk") {
      targetClip = names.includes("moon_walk") ? "moon_walk" : names[0];
    } else if (animation === "jump") {
      targetClip = names.includes("floating") ? "floating" : names[0];
    } else if (isFloating && names.includes("floating")) {
      targetClip = "floating";
    } else if (names.includes("idle")) {
      targetClip = "idle";
    } else {
      targetClip = names[0];
    }

    const active = actions[targetClip];
    if (!active) return;

    Object.entries(actions).forEach(([key, action]) => {
      if (key !== targetClip && action && action.isRunning()) {
        action.fadeOut(0.32);
      }
    });

    active.reset();
    active.timeScale =
      animation === "run" ? 1.55 : animation === "walk" ? 1.15 : isFloating ? 0.85 : 1.0;
    active.fadeIn(0.32).play();

    return () => {
      active.fadeOut(0.24);
    };
  }, [actions, names, animation, isFloating]);

  return (
    <group ref={groupRef}>
      <primitive object={clonedScene} />
    </group>
  );
}

function AnimatedBotVipe() {
  const url = getAssetPath("/models/sf_bot_vipe.glb");
  const { scene, animations } = useGLTF(url);
  const groupRef = useRef<THREE.Group>(null);

  const clonedScene = useMemo(() => {
    const copy = cloneSkinned(scene) as THREE.Group;
    copy.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        mesh.frustumCulled = false;
      }
    });
    return copy;
  }, [scene]);

  const { actions, names } = useAnimations(animations, groupRef);

  useEffect(() => {
    if (!names.length) return;
    const targetClip = names.find((n) => /vipe/i.test(n)) || names[0];
    const active = actions[targetClip];
    if (!active) return;
    active.reset().fadeIn(0.2).play();
    return () => {
      active.fadeOut(0.15);
    };
  }, [actions, names]);

  return (
    <group ref={groupRef}>
      <primitive object={clonedScene} />
    </group>
  );
}

function AstronautAvatarInner({
  position,
  rotationY,
  animation,
  customization,
  label,
  showCompanionDrone = false,
  isFloating = true,
  isFiring = false,
}: AstronautAvatarProps) {
  const bodyRef = useRef<THREE.Group>(null);
  const wristBoneRef = useRef<THREE.Object3D | null>(null);
  const droneRef = useRef<THREE.Group>(null);
  const thrusterRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const recoilRef = useRef(0);
  const floatBlendRef = useRef(isFloating ? 1 : 0);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    if (isFiring) {
      recoilRef.current = 0.24;
    } else {
      recoilRef.current *= 0.82;
    }

    // Smoothly blend between grounded walking (Paati's Kitchen) and smooth zero-G floating (everywhere on Moon)
    const targetFloat = isFloating ? 1 : 0;
    floatBlendRef.current += (targetFloat - floatBlendRef.current) * (1 - Math.exp(-5.5 * dt));
    const fb = floatBlendRef.current;

    const bobSpeed = animation === "run" ? 10.5 : animation === "walk" ? 6.5 : 0;
    const walkBobY = bobSpeed > 0 ? Math.abs(Math.sin(t * bobSpeed)) * (animation === "run" ? 0.11 : 0.05) : 0;
    const walkRoll = bobSpeed > 0 ? Math.sin(t * bobSpeed) * (animation === "run" ? 0.035 : 0.018) : 0;
    const floatBobY = 0.58 + Math.sin(t * 2.15) * 0.14;
    const floatTilt = animation === "run" ? 0.28 : animation === "walk" ? 0.14 : animation === "jump" ? -0.08 : 0.04;
    const floatRoll = Math.sin(t * 1.45) * 0.045;

    if (bodyRef.current) {
      const targetY = floatBobY * fb + walkBobY * (1 - fb);
      bodyRef.current.position.y += (targetY - bodyRef.current.position.y) * (1 - Math.exp(-10 * dt));
      bodyRef.current.position.z = -recoilRef.current * (0.3 + 0.15 * fb);
      const targetTilt = floatTilt * fb - recoilRef.current * (0.2 + 0.1 * fb);
      bodyRef.current.rotation.x += (targetTilt - bodyRef.current.rotation.x) * (1 - Math.exp(-8 * dt));
      const targetRoll = floatRoll * fb + walkRoll * (1 - fb);
      bodyRef.current.rotation.z += (targetRoll - bodyRef.current.rotation.z) * (1 - Math.exp(-8 * dt));
    }

    if (thrusterRef.current) {
      thrusterRef.current.visible = fb > 0.04;
      const thrustPower =
        (animation === "run" ? 1.45 : animation === "walk" ? 1.0 : animation === "jump" ? 1.75 : 0.55) +
        Math.sin(t * 18) * 0.1;
      thrusterRef.current.scale.set(0.85 + 0.2 * fb, thrustPower * fb, 0.85 + 0.2 * fb);
    }

    if (ringRef.current) {
      const ringScale = 1 + fb * 0.16;
      ringRef.current.scale.set(ringScale, ringScale, 1);
    }

    if (droneRef.current) {
      const targetDroneY = 1.48 + fb * 0.42 + Math.sin(t * 2.8) * 0.14;
      droneRef.current.position.y += (targetDroneY - droneRef.current.position.y) * (1 - Math.exp(-6 * dt));
      droneRef.current.position.x = -1.12 + Math.sin(t * 1.15) * 0.08;
      droneRef.current.position.z = -0.18 + Math.cos(t * 1.15) * 0.08;
      droneRef.current.rotation.y = Math.sin(t * 0.85) * 0.22;
      droneRef.current.rotation.x = (animation === "run" ? 0.2 : animation === "walk" ? 0.1 : 0.02) * fb;
    }
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {label && (
        <Html position={[0, isFloating ? 2.85 : 2.35, 0]} center zIndexRange={[10, 0]}>
          <div className="px-2 py-0.5 bg-[#000015]/85 border border-[#D91F40]/70 rounded text-[9px] font-orbitron font-bold uppercase tracking-wider text-white whitespace-nowrap pointer-events-none">
            {label}
          </div>
        </Html>
      )}

      <group ref={bodyRef}>
        <ModelErrorBoundary fallback={<GlbModel file="astronaut.glb" />}>
          <Suspense fallback={<GlbModel file="astronaut.glb" />}>
            <AnimatedAstronautHq
              animation={animation}
              isFloating={isFloating}
              wristBoneRef={wristBoneRef}
            />
          </Suspense>
        </ModelErrorBoundary>

        {isFiring && (
          <mesh position={[0.3, 1.15, 0.72]}>
            <sphereGeometry args={[0.16, 10, 10]} />
            <meshStandardMaterial color="#FEF08A" emissive="#38BDF8" emissiveIntensity={4} transparent opacity={0.95} />
          </mesh>
        )}
        <group ref={thrusterRef} position={[0, 0.72, -0.32]} visible={isFloating}>
          <mesh position={[-0.18, 0, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.06, 0.28, 8]} />
            <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={2.2} transparent opacity={0.82} />
          </mesh>
          <mesh position={[0.18, 0, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.06, 0.28, 8]} />
            <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={2.2} transparent opacity={0.82} />
          </mesh>
        </group>
      </group>

      {/* Hero Tactical Ring */}
      <mesh ref={ringRef} position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.52, 0.62, 24]} />
        <meshBasicMaterial
          color={customization.visorTint || "#38BDF8"}
          transparent
          opacity={0.75}
          side={2}
        />
      </mesh>

      {/* Animated Companion Bot Vipe (CC BY 4.0 by OSCAR CREATIVO, sf_bot_vipe.glb) */}
      {showCompanionDrone && (
        <group ref={droneRef} position={[-1.12, 1.48, -0.18]}>
          <ModelErrorBoundary fallback={<GlbModel file="drone.glb" />}>
            <Suspense fallback={<GlbModel file="drone.glb" />}>
              <AnimatedBotVipe />
            </Suspense>
          </ModelErrorBoundary>
          <mesh position={[0, -0.12, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.1, 0.28, 10]} />
            <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.8} transparent opacity={0.78} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export const AstronautAvatar = React.memo(AstronautAvatarInner);
