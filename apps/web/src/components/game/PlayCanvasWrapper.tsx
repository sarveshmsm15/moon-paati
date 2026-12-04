"use client";

import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import type {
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
  touchMove: { x: number; z: number };
  touchJump: boolean;
  onNearTargetChange: (target: InteractableTarget | null) => void;
  onInteract: (target: InteractableTarget) => void;
  onPlayerMoveSync: (pos: Vector3Tuple, rotY: number, anim: AnimationState) => void;
}

export default function PlayCanvasWrapper(props: PlayCanvasWrapperProps) {
  return (
    <Canvas shadows camera={{ position: [0, 5, 10], fov: 50 }} dpr={[1, 1.5]}>
      <Suspense fallback={null}>
        <LunarSettlementScene {...props} />
      </Suspense>
    </Canvas>
  );
}
