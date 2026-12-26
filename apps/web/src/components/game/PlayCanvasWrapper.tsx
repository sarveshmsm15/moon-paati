"use client";

import React, { Component, Suspense, useCallback, useEffect, useRef, useState } from "react";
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
import type {
  ExpeditionSiteDef,
  OwnedPet,
  PlacedFurniture,
} from "@moon-paati/game-core";
import type {
  QualityTier,
  TimeOfDayMode,
  WeatherMode,
} from "./AtmosphereAndSkyline3D";
import type { VehicleStyle } from "./EnvironmentPanelModal";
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
  activeVehicle?: "none" | "bike" | "car" | "scooter" | "drone";
  botMode?: "patrol" | "follow";
  activePet?: OwnedPet | null;
  homeStyleId?: string;
  wallColor?: string;
  furniture?: PlacedFurniture[];
  expeditions?: ExpeditionSiteDef[];
  openedChestIds?: string[];
  paintingUrl?: string | null;
  playerEmote?: string | null;
  quality?: QualityTier;
  timeMode?: TimeOfDayMode;
  weather?: WeatherMode;
  vehicleStyle?: VehicleStyle;
  bikeUnlocked?: boolean;
  carUnlocked?: boolean;
  collectedNodeIds?: string[];
  collectedCoinIds?: string[];
  onCoinCollected?: (coinId: string) => void;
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

function PlayCanvasWrapperInner(props: PlayCanvasWrapperProps) {
  const [contextLost, setContextLost] = useState(false);
  const [canvasKey, setCanvasKey] = useState(0);
  const cleanupRef = useRef<(() => void) | null>(null);

  const isTouchOrCompact =
    typeof window !== "undefined" &&
    (window.innerWidth < 1280 ||
      window.innerHeight < 600 ||
      (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
      navigator.maxTouchPoints > 0);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
    };
  }, []);

  const handleCreated = useCallback(
    ({ gl }: { gl: THREE.WebGLRenderer }) => {
      cleanupRef.current?.();
      const canvas = gl.domElement;
      const onLost = (e: Event) => {
        e.preventDefault();
        setContextLost(true);
      };
      const onRestored = () => {
        setContextLost(false);
      };
      canvas.addEventListener("webglcontextlost", onLost, false);
      canvas.addEventListener("webglcontextrestored", onRestored, false);
      cleanupRef.current = () => {
        canvas.removeEventListener("webglcontextlost", onLost);
        canvas.removeEventListener("webglcontextrestored", onRestored);
      };
    },
    []
  );

  if (contextLost) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#01030D] text-white p-6 text-center gap-4">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#FFD400]">
          Recovering Lunar 3D View…
        </h2>
        <p className="text-xs sm:text-sm text-white/75 max-w-sm">
          Your device temporarily paused WebGL to free graphics memory. Tap below to resume cleanly.
        </p>
        <button
          type="button"
          onClick={() => {
            setContextLost(false);
            setCanvasKey((k) => k + 1);
          }}
          className="sp-btn-yellow px-6 py-2.5 text-xs uppercase"
        >
          Resume 3D World
        </button>
      </div>
    );
  }

  const qTier = props.quality ?? (isTouchOrCompact ? "medium" : "high");
  const dprRange: [number, number] =
    qTier === "low"
      ? [0.75, 0.9]
      : qTier === "medium"
        ? [1, 1.1]
        : qTier === "high"
          ? [1, 1.25]
          : [1, 1.5];

  return (
    <SceneErrorBoundary>
      <Canvas
        key={canvasKey}
        shadows={qTier === "high" || qTier === "ultra"}
        camera={{ position: [0, 5, 10], fov: 50, near: 0.25, far: 1650 }}
        // Scalable resolution profiles (LOW/MEDIUM/HIGH/ULTRA) for smooth FPS across all hardware
        dpr={dprRange}
        gl={{
          antialias: qTier !== "low",
          powerPreference: "high-performance",
          failIfMajorPerformanceCaveat: false,
          stencil: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: qTier === "ultra" ? 1.24 : 1.18,
        }}
        onCreated={handleCreated}
      >
        <color attach="background" args={["#020512"]} />
        <Suspense fallback={null}>
          <LunarSettlementScene {...props} isCompact={isTouchOrCompact} />
        </Suspense>
      </Canvas>
    </SceneErrorBoundary>
  );
}

const PlayCanvasWrapper = React.memo(PlayCanvasWrapperInner);
export default PlayCanvasWrapper;
