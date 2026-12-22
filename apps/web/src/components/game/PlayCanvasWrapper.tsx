"use client";

import React, { Suspense } from "react";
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
  onAliensUpdate: (aliens: AlienEnemyState[]) => void;
  onPlayerDamage: (amount: number) => void;
  onNearTargetChange: (target: InteractableTarget | null) => void;
  onInteract: (target: InteractableTarget) => void;
  onPlayerMoveSync: (pos: Vector3Tuple, rotY: number, anim: AnimationState) => void;
  onEnemyDefeated?: (alien: AlienEnemyState) => void;
}

export default function PlayCanvasWrapper(props: PlayCanvasWrapperProps) {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 5, 10], fov: 50 }}
      dpr={[1, 1.5]}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
      }}
    >
      <Suspense fallback={null}>
        <LunarSettlementScene {...props} />
      </Suspense>
    </Canvas>
  );
}
