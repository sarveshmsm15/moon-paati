"use client";

import React, { Component, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import type {
  AlienEnemyState,
  AnimationState,
  AstronautCustomization,
  RemotePlayerState,
  SharedWorldState,
  Vector3Tuple,
} from "@moon-paati/shared-types";
import {
  LunarSettlementScene,
  type InteractableTarget,
} from "@/components/game/LunarSettlementScene";

interface PlayCanvasWrapperProps {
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
  cameraZoom?: number;
  onCameraZoomChange?: (zoom: number) => void;
  onAliensUpdate: (aliens: AlienEnemyState[]) => void;
  onPlayerDamage: (amount: number) => void;
  onNearTargetChange: (target: InteractableTarget | null) => void;
  onInteract: (target: InteractableTarget) => void;
  onPlayerMoveSync: (pos: Vector3Tuple, rotY: number, anim: AnimationState) => void;
  onEnemyDefeated?: (alien: AlienEnemyState) => void;
  onCombatHit?: (damage: number, crit: boolean) => void;
  onStarGatePassed?: (gateId: number, totalPassed: number) => void;
  activeVehicle?: "none" | "bike" | "car";
  bikeUnlocked?: boolean;
  carUnlocked?: boolean;
}

class SceneErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || "3D scene error" };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-[#000015] text-white p-6 text-center gap-4">
          <h2 className="font-display text-2xl font-bold text-[#FFD400]">
            Lunar 3D Renderer Paused
          </h2>
          <p className="text-sm text-white/75 max-w-md">
            Your browser had trouble initializing WebGL ({this.state.message}). Click below to
            retry.
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: "" })}
            className="sp-btn-yellow px-6 py-2.5 text-xs uppercase"
          >
            Reload 3D World
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function PlayCanvasWrapper(props: PlayCanvasWrapperProps) {
  const isTouchOrCompact =
    typeof window !== "undefined" &&
    (window.innerWidth < 1280 ||
      window.innerHeight < 600 ||
      (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
      navigator.maxTouchPoints > 0);

  return (
    <SceneErrorBoundary>
      <Canvas
        shadows={!isTouchOrCompact}
        camera={{ position: [0, 5, 10], fov: 50, near: 0.2, far: 950 }}
        dpr={isTouchOrCompact ? 0.85 : [1, 1.35]}
        gl={{
          antialias: !isTouchOrCompact,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
      >
        <Suspense fallback={null}>
          <LunarSettlementScene {...props} isCompact={isTouchOrCompact} />
        </Suspense>
      </Canvas>
    </SceneErrorBoundary>
  );
}
