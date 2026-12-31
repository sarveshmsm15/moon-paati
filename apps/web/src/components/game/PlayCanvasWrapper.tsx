"use client";

import React, { Component, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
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
  LunarDustStormLevel,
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
  astronautSpeedMult?: number;
  botSpeedMult?: number;
  floatAltitude?: number;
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
  teleportTarget?: { pos: [number, number, number]; seq: number } | null;
  activeChallengePos?: [number, number, number] | null;
  builtBaseModules?: Record<string, number>;
  dustStorm?: LunarDustStormLevel;
  meteorShowerActive?: boolean;
  alignedTowerIds?: string[];
  triangulatedSignalIds?: string[];
  facilityLevels?: Record<string, number>;
  solvedChamberIds?: string[];
  pacifiedTerritoryIds?: string[];
  bossStage?: 1 | 2 | 3;
  bossDefeated?: boolean;
  scannedTrackIds?: string[];
  neutralizedPatrolIds?: string[];
  revealedCamoIds?: string[];
  reinforcedDefenseIds?: string[];
  rescuedResearcherIds?: string[];
  invasionActive?: boolean;
  investigatedNestIds?: string[];
  decodedGlyphIds?: string[];
  collectedTechIds?: string[];
  enemyAwareness?: import("@moon-paati/game-core").EnemyAwarenessLevel;
  triggeredHazardIds?: string[];
  clearedZeroGIds?: string[];
  defenceCompleted?: boolean;
  legendaryBossDefeated?: boolean;
  capturedSpecimenIds?: string[];
  completedO2MissionIds?: string[];
  ecosystemState?: import("@moon-paati/game-core").EcosystemBalanceState;
  completedTrainingCount?: number;
  loshStage?: number;
  discoveredClueCount?: number;
  recoveredAstronautIds?: string[];
  multiRegionCompletedCount?: number;
  expeditionComplete?: boolean;
  legendaryCount?: number;
  postCampaignCount?: number;
  activeSpeakerId?: "rex" | "mitu" | "gautham" | "losh" | "npc" | null;
  lipSyncActive?: boolean;
  exertionLevel?: import("@moon-paati/game-core").ExertionLevel;
  activeBroadcastId?: string | null;
  activeCompanionId?: string;
  lastAlienAudioId?: string | null;
  activeGroundVehicleId?: string;
  hoverAltitudeM?: number;
  droneDeployed?: boolean;
  personalInFlight?: boolean;
  hullIntegrityPct?: number;
  flightStageIndex?: number;
  paintHex?: string;
  underglowHex?: string;
  hqExpandedCount?: number;
  labUpgradeCount?: number;
  quartersThemeHex?: string;
  assembledCount?: number;
  extractorActiveCount?: number;
  unlockedTechCount?: number;
  completedExperimentCount?: number;
  suitTrimHex?: string;
  habitatCount?: number;
  oxygenDistributionActive?: boolean;
  batteryKwh?: number;
  harvestedFoodUnits?: number;
  engineUpgradeCount?: number;
  securityActiveCount?: number;
  curatedExhibitCount?: number;
  unlockedMilestoneCount?: number;
  expeditionCount?: number;
  bossEngagedCount?: number;
  scienceEventCount?: number;
  roverRacesRecorded?: number;
  photoCount?: number;
  pinnedEvidenceCount?: number;
  coopBuildStagesTotal?: number;
  speedrunClearedCount?: number;
  profileEmblemHex?: string;
  unlockedBadgeCount?: number;
  seasonalReplayedCount?: number;
  solvedPuzzleCount?: number;
  spectatorActive?: boolean;
  weatherId?: "clear" | "monsoon-rain" | "lunar-dust" | "polar-mist";
  rainWetness?: number;
  fogEnabled?: boolean;
  iblIntensity?: number;
  daylightPhaseId?: "dawn" | "noon" | "golden-hour" | "night";
  suspensionProfileId?: "moon-rock-crawler" | "chennai-urban" | "polar-soft-damp";
  footprintsEnabled?: boolean;
  waterRippleCount?: number;
  windPresetId?: "calm" | "coastal-breeze" | "monsoon-gust";
  fracturedPropCount?: number;
  lastImpulseMeters?: number;
  visorCoatingId?: "gold-iri-shield" | "clear-quartz" | "polar-polarized";
  suitIntegrityPct?: number;
  activeHoloScreen?: "research-telemetry" | "bharat-36-map" | "mission-ops-feed";
  holoStoryClueCount?: number;
  masteryRank36?: number;
  alienTechCount36?: number;
  decodedArchiveCount?: number;
  legendaryCraftStage?: number;
  survivalModeActive?: boolean;
  permadeathOptIn?: boolean;
  activeQuarterlyCount?: number;
  catalogedAlienCount?: number;
  curatedHallCount?: number;
  interplanetaryCount?: number;
  universeSectorCount?: number;
  hostingEnv?: "development" | "testing" | "production";
  bundleCacheGeneration?: number;
  ciGatesPassedCount?: number;
  restoreDrillVerified?: boolean;
}

function AdaptiveQualityMonitor({
  minDpr,
  maxDpr,
  isCompact,
}: {
  minDpr: number;
  maxDpr: number;
  isCompact: boolean;
}) {
  const { gl } = useThree();
  const samplesRef = useRef<number[]>([]);
  const dprRef = useRef(maxDpr);
  const accRef = useRef(0);

  useFrame((_, delta) => {
    const ms = Math.min(delta * 1000, 250);
    samplesRef.current.push(ms);
    if (samplesRef.current.length > 60) samplesRef.current.shift();

    accRef.current += delta;
    if (accRef.current < 1.25 || samplesRef.current.length < 15) return;
    accRef.current = 0;

    const arr = samplesRef.current;
    const sum = arr.reduce((a, b) => a + b, 0);
    const avgMs = sum / arr.length;
    const sorted = [...arr].sort((a, b) => b - a);
    const p99Ms = sorted[0] ?? avgMs;
    const fps = avgMs > 0 ? Math.min(120, Math.round(1000 / avgMs)) : 60;
    const low1 = p99Ms > 0 ? Math.min(fps, Math.round(1000 / p99Ms)) : fps;

    // Smooth adaptive DPR governor (zero React re-renders)
    const lowTarget = isCompact ? 28 : 44;
    const highTarget = isCompact ? 50 : 56;
    if (fps < lowTarget && dprRef.current > minDpr) {
      dprRef.current = Math.max(minDpr, +(dprRef.current - 0.1).toFixed(2));
      gl.setPixelRatio(dprRef.current);
    } else if (fps > highTarget && dprRef.current < maxDpr) {
      dprRef.current = Math.min(maxDpr, +(dprRef.current + 0.05).toFixed(2));
      gl.setPixelRatio(dprRef.current);
    }

    const perfMem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
    (window as unknown as { __MP_PERF__?: Record<string, number> }).__MP_PERF__ = {
      fps,
      low1,
      frameMs: +avgMs.toFixed(1),
      calls: gl.info.render.calls,
      triangles: gl.info.render.triangles,
      geometries: gl.info.memory.geometries,
      textures: gl.info.memory.textures,
      heapMB: perfMem ? Math.round(perfMem.usedJSHeapSize / 1048576) : 0,
      dpr: dprRef.current,
    };
  });

  return null;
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
      <div className="mp-3d-canvas-wrap w-full h-full">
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
        <AdaptiveQualityMonitor
          minDpr={qTier === "low" ? 0.65 : isTouchOrCompact ? 0.72 : 0.85}
          maxDpr={dprRange[1]}
          isCompact={isTouchOrCompact}
        />
        <Suspense fallback={null}>
          <LunarSettlementScene {...props} isCompact={isTouchOrCompact} />
        </Suspense>
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}

const PlayCanvasWrapper = React.memo(PlayCanvasWrapperInner);
export default PlayCanvasWrapper;
