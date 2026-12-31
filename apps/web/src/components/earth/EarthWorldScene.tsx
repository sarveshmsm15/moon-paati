"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import * as THREE from "three";
import { GlbModel } from "@/components/game/GlbModel";
import PromotedSketchfabCluster from "@/components/game/PromotedSketchfabCluster";
import Phase13YAssetCluster from "@/components/game/Phase13YAssetCluster";
import { Phase13ZIbl } from "@/components/graphics/Phase13ZIbl";
import { Phase13ZDiagnostics } from "@/components/graphics/Phase13ZDiagnostics";
import {
  Phase13ZAmbientVfx,
  Phase13ZBiomeTerrain,
  Phase13ZHologramConsole,
  Phase13ZInstancedGrass,
  Phase13ZSkyDome,
  Phase13ZWaterSurface,
} from "@/components/graphics/Phase13ZEnvironment";
import { getAsphaltPbrSet } from "@/components/graphics/phase13zTextures";
import {
  ChennaiAdyarStreetDetails,
  RegionalRoadsideDetails,
} from "@/components/earth/ChennaiStreetDetails";
import {
  DelhiIndiaGateMonument,
  RegionalLandmark,
  RegionalMountainRanges,
  RegionalTerrainRelief,
} from "@/components/earth/RegionalLandmarksAndPeaks";
import { PHASE13Z_AUDIO } from "@/components/graphics/phase13zAudio";
import ProceduralRegionalProps from "@/components/earth/ProceduralRegionalProps";
import { getAssetPath } from "@/lib/assetPath";
import { cityAmbience } from "@/lib/cityAmbience";
import {
  collectProceduralHumanLimbs,
  computeHumanRigNormalization,
  getVehicleOrientationSpec,
  type ProceduralHumanLimbs,
} from "@/components/earth/earthCharacterAndVehicleRigs";
import type { RemotePlayerState } from "@moon-paati/shared-types";
import {
  ANNA_SALAI_BUS_STOPS,
  CHENNAI_RAIN_PUDDLES,
  CHENNAI_SIDEWALK_ZONES,
  CHENNAI_STATIC_COLLIDERS,
  CHENNAI_TRAFFIC_INTERSECTIONS,
  CITY_SCHOOL_ROOMS,
  DEFAULT_EXTENDED_CAMERA_PREFS,
  EXTRACTION_INTERACTION_RADIUS_M,
  MALL_FURNITURE_PROPS,
  MALL_FLOOR_HEIGHT,
  MALL_NPCS,
  OUTDOOR_PEDESTRIANS,
  REGIONAL_ENVIRONMENT_PROFILES_36,
  REGIONAL_EXPEDITIONS_36,
  REGIONAL_WILDLIFE_BY_ARCHETYPE,
  REGIONAL_WORLD_CATALOG_36,
  SCHOOL_EXIT_POS,
  SCHOOL_FURNITURE_PROPS,
  SCHOOL_LOSH_MEETING_POS,
  SCHOOL_NPCS,
  SCHOOL_UPPER_FLOOR_Y,
  SpatialColliderGrid,
  TNAGAR_MALL_SHOPS,
  buildInteriorPropColliders,
  buildMallColliders,
  buildRegionalColliders,
  buildSchoolColliders,
  canPedestrianCrossSafely,
  computeDayNightLighting,
  computeRoadMaterialParams,
  computeStreamedDistricts,
  computeTrafficVehicleStep,
  createNpcRuntime,
  filterNpcsByDensity,
  getMallFloorY,
  getRainParticleCount,
  getScheduleDensityMultiplier,
  getSchoolFloorY,
  getSidewalkElevation,
  getSmoothingRate,
  getTrafficSignalState,
  hashString13Y,
  stepLivingNpcAgent,
  shouldUpdateNpcFrame,
  type NpcBehaviorState,
  resolveAxisSeparatedCollision,
  resolveCameraCollision,
  resolveEarthLightingPreset,
  resolveEarthSurfaceMaterial,
  stepBusRoute,
  stepChennaiMetroTrain,
  stepInteriorNpc,
  stepVerticalPhysics,
  type ResourceSiteDef,
  CHENNAI_AIRPORT_POS,
  CHENNAI_HOSPITAL_POS,
  CHENNAI_METRO_STATIONS,
  CHENNAI_PORT_POS,
  CHENNAI_STREET_FESTIVALS,
  CITY_POWER_SUBSTATIONS,
  CITY_SERVICE_ROBOTS,
  CONSTRUCTION_SITES,
  FLOOD_DRAINAGE_ZONES,
  FUTURISTIC_CHENNAI_DISTRICTS,
  HOLOGRAPHIC_ADS,
  ROOFTOP_VERTICAL_FARMS,
  UNDERGROUND_TUNNEL_PORTALS,
  UNDERGROUND_VAULT_POS,
  createInitialChennaiMetroTrain,
  type AutonomousTaxiState,
  type BusRouteState,
  type ConstructionStage,
  type DensityTier,
  type EarthColliderDef,
  type EffectQuality,
  type ExtendedCameraPrefs,
  type InteriorNpcDef,
  type InteriorPropDef,
  type OutdoorPedestrianDef,
  type SurfaceMaterial13AB,
  type TrafficIntersectionDef,
} from "@moon-paati/game-core";

export interface EarthStoryObjective {
  step: number;
  title: string;
  dialogue: string;
  speaker: string;
  pos: [number, number, number];
}

export interface EarthBuildingDef {
  id: string;
  name: string;
  pos: [number, number, number];
  roofHeight: number;
  interiorSummary: string;
  activities: string[];
}

export const EARTH_BUILDINGS: EarthBuildingDef[] = [
  {
    id: "home",
    name: "Rex's Adyar Home",
    pos: [26, 0, 110],
    roofHeight: 5.5,
    interiorSummary: "Rex's bedroom, study desk, and family dining room in Adyar, Chennai.",
    activities: ["Check Smartphone Messages", "Eat Idli & Filter Coffee Breakfast", "Pack School Bag"],
  },
  {
    id: "school",
    name: "Chennai City School",
    pos: [-118, 0, -34],
    roofHeight: 6.5,
    interiorSummary: "Classrooms, Science Lab, Library, and School Canteen where Rex meets LOSH.",
    activities: ["Attend Aerospace Science Class", "Visit Library with LOSH", "Canteen Chai Break"],
  },
  {
    id: "mall",
    name: "T. Nagar Shopping Complex",
    pos: [156, 0, -32],
    roofHeight: 7.0,
    interiorSummary: "Bustling multi-floor Chennai bazaar with clothing, electronics, and snack counters.",
    activities: ["Browse Bookshop", "Buy Gift for LOSH", "Climb to Rooftop Terrace"],
  },
  {
    id: "chai",
    name: "Adyar Chai Corner",
    pos: [-18, 0, 56],
    roofHeight: 3.4,
    interiorSummary: "Warm roadside tea stall serving masala chai, samosas, and filter coffee.",
    activities: ["Order Masala Chai", "Chat with Neighborhood Friends"],
  },
  {
    id: "hospital",
    name: "Egmore Civic Hospital",
    pos: [-158, 0, -150],
    roofHeight: 7.5,
    interiorSummary: "Medical checkup wing and astronaut fitness screening clinic.",
    activities: ["Check Fitness & Vitals", "Speak with Medical Staff"],
  },
  {
    id: "research",
    name: "Wildarion Research Park",
    pos: [0, 0, -330],
    roofHeight: 6.0,
    interiorSummary: "Dr. Mitu's bio-lab, robotics bay, and Wildarion Launcher preparation deck.",
    activities: ["Bio-Lab Screening with Dr. Mitu", "Inspect Telemetry Console"],
  },
];

export const EARTH_STORY_OBJECTIVES: EarthStoryObjective[] = [
  {
    step: 1,
    title: "Morning on South Ring Road",
    speaker: "Rex",
    dialogue: "Another bright morning in the city! Let's head out to MG Road and walk to City School.",
    pos: [0, 0, 75],
  },
  {
    step: 2,
    title: "Meet LOSH at City School",
    speaker: "LOSH",
    dialogue: "Hey Rex! You made it to City School! Want to walk together toward Love Fountain & the Market?",
    pos: [-110, 0, -52],
  },
  {
    step: 3,
    title: "Love Fountain Plaza Together",
    speaker: "LOSH",
    dialogue: "Being with you turns every ordinary street into an adventure, Rex. Look at the fountain!",
    pos: [0, 0, -120],
  },
  {
    step: 4,
    title: "Bazaar & Chai Corner",
    speaker: "Rex",
    dialogue: "First filter coffee & snacks at the Commercial Market, then we explore the West Civic District!",
    pos: [130, 0, -60],
  },
  {
    step: 5,
    title: "Civic Hospital & Fire Station",
    speaker: "LOSH",
    dialogue: "Every district here is so wide and alive! Hey, notice the Wildarion signs pointing north?",
    pos: [-130, 0, -180],
  },
  {
    step: 6,
    title: "Ferris Wheel & Metro Park",
    speaker: "Rex",
    dialogue: "From the Ferris Wheel you can spot a secret aerospace complex beyond Research Expressway!",
    pos: [130, 0, -180],
  },
  {
    step: 7,
    title: "Wildarion Research Park & Dr. Mitu",
    speaker: "Dr. Mitu",
    dialogue: "Welcome, Rex & LOSH! Our medical & robotics team has cleared you to inspect our lunar spacecraft!",
    pos: [0, 0, -320],
  },
  {
    step: 8,
    title: "Spaceport Pad & Flight Certificate",
    speaker: "WILDARION COMMAND",
    dialogue: "Earth Flight Certificate earned by Rex! Board Wildarion Crew Launch to begin your Moon mission!",
    pos: [0, 0, -430],
  },
];

function NormalizedVehicleMesh({
  file,
  wheelSpinRef,
  steerRef,
  braking = false,
  headlightsOn = true,
  accentColor = "#38bdf8",
}: {
  file: string;
  wheelSpinRef?: React.MutableRefObject<number>;
  steerRef?: React.MutableRefObject<number>;
  braking?: boolean;
  headlightsOn?: boolean;
  accentColor?: string;
}) {
  const { scene } = useGLTF(getAssetPath(`/models/${file}`));
  const spec = useMemo(() => getVehicleOrientationSpec(file), [file]);

  const { model, groundY, nativeWheels } = useMemo(() => {
    const c = scene.clone(true);
    c.rotation.y = spec.forwardYawOffset;
    c.updateMatrixWorld(true);
    c.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    const box = new THREE.Box3().setFromObject(c);
    const sz = box.getSize(new THREE.Vector3());
    const len = sz.z > 0.2 ? sz.z : spec.targetLengthM;
    const baseScale = THREE.MathUtils.clamp(spec.targetLengthM / len, 0.35, 3.5);
    const sX = baseScale * spec.widthFactor;
    c.scale.set(sX, baseScale, baseScale);
    c.updateMatrixWorld(true);
    const groundedBox = new THREE.Box3().setFromObject(c);
    const offY = Number.isFinite(groundedBox.min.y) ? -groundedBox.min.y : 0;
    const foundWheels: THREE.Object3D[] = [];
    c.traverse((obj) => {
      if (/wheel|tire|tyre|felga/i.test(obj.name || "")) {
        foundWheels.push(obj);
      }
    });
    return { model: c, groundY: offY, nativeWheels: foundWheels };
  }, [scene, spec]);

  useFrame(() => {
    const spin = wheelSpinRef?.current ?? 0;
    const steer = steerRef?.current ?? 0;
    nativeWheels.forEach((w) => {
      w.rotation.x = spin;
    });
    void steer;
  });

  const hw = spec.wheelHalfWidth;

  return (
    <group>
      <group position={[0, groundY, 0]}>
        <primitive object={model} />
      </group>
      {headlightsOn && (
        <>
          {hw === 0 ? (
            <mesh position={[0, spec.headlightY, spec.targetLengthM * 0.45]}>
              <sphereGeometry args={[0.11, 10, 10]} />
              <meshBasicMaterial color="#fef9c3" />
            </mesh>
          ) : (
            <>
              <mesh position={[-hw * 0.68, spec.headlightY, spec.targetLengthM * 0.46]}>
                <boxGeometry args={[0.28, 0.11, 0.08]} />
                <meshBasicMaterial color="#fef08a" />
              </mesh>
              <mesh position={[hw * 0.68, spec.headlightY, spec.targetLengthM * 0.46]}>
                <boxGeometry args={[0.28, 0.11, 0.08]} />
                <meshBasicMaterial color="#fef08a" />
              </mesh>
            </>
          )}
        </>
      )}
      <mesh position={[0, spec.headlightY + 0.04, -spec.targetLengthM * 0.46]}>
        <boxGeometry args={[Math.max(0.28, hw * 1.45), 0.1, 0.07]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive={braking ? "#ff2222" : accentColor === "#ef4444" ? "#ef4444" : "#991b1b"}
          emissiveIntensity={braking ? 3.2 : 1.0}
        />
      </mesh>
    </group>
  );
}

function RexHumanController({
  isMoving,
  isSprinting,
  isJumping,
  isCrawling,
  isRiding,
  loshInCar = false,
  steerRef,
  driveSpeedRef,
  surfaceRef,
}: {
  isMoving: boolean;
  isSprinting: boolean;
  isJumping: boolean;
  isCrawling: boolean;
  isRiding: boolean;
  loshInCar?: boolean;
  steerRef?: React.MutableRefObject<number>;
  driveSpeedRef?: React.MutableRefObject<number>;
  surfaceRef?: React.MutableRefObject<SurfaceMaterial13AB>;
}) {
  const wasFootDownRef = useRef(true);
  const url = getAssetPath("/models/ec3_lp_man.glb");
  const { scene, animations } = useGLTF(url);
  const wrapperRef = useRef<THREE.Group>(null);
  const groundedRef = useRef(false);

  const cloned = useMemo(() => {
    const copy = cloneSkinned(scene) as THREE.Object3D;
    copy.traverse((obj) => {
      if (obj.name === "Sketchfab_model") {
        obj.position.y = 0;
      }
      if (obj.name === "ManArmature") {
        obj.rotation.x = 0;
      }
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return copy;
  }, [scene]);

  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionsRef = useRef<Record<string, THREE.AnimationAction>>({});
  const currentClipRef = useRef<string>("");
  const footOffsetRef = useRef<number>(0);
  const parentWpRef = useRef(new THREE.Vector3());
  const footWpRef = useRef(new THREE.Vector3());
  const footBonesRef = useRef<THREE.Object3D[]>([]);

  useEffect(() => {
    const bones: THREE.Object3D[] = [];
    cloned.traverse((obj) => {
      if (/foot|toe/i.test(obj.name)) bones.push(obj);
    });
    footBonesRef.current = bones;
  }, [cloned]);

  useEffect(() => {
    groundedRef.current = false;
    footOffsetRef.current = 0;
    if (!animations || animations.length === 0) return;
    const mixer = new THREE.AnimationMixer(cloned);
    mixerRef.current = mixer;
    const map: Record<string, THREE.AnimationAction> = {};
    animations.forEach((clip) => {
      map[clip.name.toLowerCase()] = mixer.clipAction(clip);
    });
    actionsRef.current = map;

    const initialName = map["idle"] ? "idle" : Object.keys(map)[0];
    if (initialName && map[initialName]) {
      map[initialName].reset().play();
      currentClipRef.current = initialName;
    }

    return () => {
      mixer.stopAllAction();
      mixerRef.current = null;
      actionsRef.current = {};
      currentClipRef.current = "";
    };
  }, [cloned, animations]);

  useEffect(() => {
    const map = actionsRef.current;
    if (!Object.keys(map).length) return;
    const desired = isMoving || isJumping
      ? map["walk"]
        ? "walk"
        : Object.keys(map)[0]
      : map["idle"]
        ? "idle"
        : Object.keys(map)[0];

    const nextAction = map[desired];
    if (!nextAction) return;
    nextAction.timeScale = isJumping ? 0.6 : isSprinting ? 1.65 : isMoving ? 1.15 : 1.0;

    if (currentClipRef.current !== desired) {
      const prevAction = map[currentClipRef.current];
      if (prevAction) prevAction.fadeOut(0.18);
      nextAction.reset().fadeIn(0.18).play();
      currentClipRef.current = desired;
    }
  }, [isMoving, isSprinting, isJumping]);

  const wheelSpinRef = useRef(0);
  const internalSteerRef = useRef(0);
  const steeringWheelRef = useRef<THREE.Mesh>(null);
  const carChassisRef = useRef<THREE.Group>(null);
  const activeSteerRef = steerRef ?? internalSteerRef;

  const { scene: loshWalkScene, animations: loshWalkAnims } = useGLTF(getAssetPath("/models/ec_losh_girl.glb"));
  const { loshCarRig, loshNorm } = useMemo(() => {
    const c = cloneSkinned(loshWalkScene) as THREE.Object3D;
    let m: THREE.AnimationMixer | null = null;
    if (loshWalkAnims && loshWalkAnims.length > 0) {
      m = new THREE.AnimationMixer(c);
      const act = m.clipAction(loshWalkAnims[0]);
      act.play();
      m.update(0.05);
      act.paused = true;
    }
    const norm = computeHumanRigNormalization(c, 1.56);
    m?.stopAllAction();
    return { loshCarRig: c, loshNorm: norm };
  }, [loshWalkScene, loshWalkAnims]);

  useFrame((_, delta) => {
    const safeDt = Math.min(delta, 0.05);
    if (mixerRef.current) {
      mixerRef.current.update(safeDt);
    }
    if (isRiding) {
      const spd = driveSpeedRef?.current ?? (isMoving ? 24 : 0);
      wheelSpinRef.current += (spd / 0.36) * safeDt;
      if (steeringWheelRef.current) {
        steeringWheelRef.current.rotation.z = -(activeSteerRef.current || 0) * 1.15;
      }
      if (carChassisRef.current) {
        carChassisRef.current.rotation.z = THREE.MathUtils.lerp(
          carChassisRef.current.rotation.z,
          -(activeSteerRef.current || 0) * 0.035,
          1 - Math.exp(-8 * safeDt)
        );
        carChassisRef.current.rotation.x = THREE.MathUtils.lerp(
          carChassisRef.current.rotation.x,
          spd > 2 ? -0.018 : 0.01,
          1 - Math.exp(-8 * safeDt)
        );
      }
    }
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    if (isRiding) {
      footOffsetRef.current += (0.28 - footOffsetRef.current) * (1 - Math.exp(-16 * safeDt));
      wrapper.position.y = footOffsetRef.current;
      return;
    }

    if (isJumping) {
      wrapper.position.y = footOffsetRef.current;
      return;
    }

    const parent = wrapper.parent;
    if (!parent) return;
    parent.updateWorldMatrix(true, true);
    parent.getWorldPosition(parentWpRef.current);

    let minFootLocalY = Infinity;
    for (const bone of footBonesRef.current) {
      bone.getWorldPosition(footWpRef.current);
      const localY = footWpRef.current.y - parentWpRef.current.y;
      if (Number.isFinite(localY) && localY < minFootLocalY) {
        minFootLocalY = localY;
      }
    }

    if (Number.isFinite(minFootLocalY)) {
      if (isMoving && !isJumping && !isRiding) {
        const footNowDown = minFootLocalY <= 0.085;
        if (footNowDown && !wasFootDownRef.current) {
          PHASE13Z_AUDIO.playFootstep(surfaceRef?.current ?? "asphalt", isSprinting);
        }
        wasFootDownRef.current = footNowDown;
      } else {
        wasFootDownRef.current = true;
      }
      const targetOffset = THREE.MathUtils.clamp(
        wrapper.position.y + (0.03 - minFootLocalY),
        -1.5,
        2.5
      );
      if (!groundedRef.current) {
        footOffsetRef.current = targetOffset;
        groundedRef.current = true;
      } else {
        footOffsetRef.current += (targetOffset - footOffsetRef.current) * (1 - Math.exp(-18 * safeDt));
      }
      wrapper.position.y = footOffsetRef.current;
    }
  });

  return (
    <group>
      <group
        ref={wrapperRef}
        position={isRiding ? [-0.46, 0.28, -0.15] : undefined}
        rotation={isRiding ? [-0.14, 0, 0] : undefined}
        scale={isRiding ? 1.15 : isCrawling ? [1.55, 0.85, 1.55] : 1.55}
      >
        <primitive object={cloned} />
      </group>
      {isRiding && (
        <group ref={carChassisRef} position={[0, 0, 0]}>
          <Suspense fallback={null}>
            <NormalizedVehicleMesh
              file="ec2_sports_car.glb"
              wheelSpinRef={wheelSpinRef}
              steerRef={activeSteerRef}
              braking={!isMoving}
              headlightsOn
            />
          </Suspense>
          <mesh position={[0, 0.72, 0.56]} rotation={[0.18, 0, 0]}>
            <boxGeometry args={[1.42, 0.22, 0.36]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.65} />
          </mesh>
          <mesh position={[0, 0.82, 0.5]} rotation={[0.25, 0, 0]}>
            <boxGeometry args={[0.64, 0.11, 0.05]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
          <mesh ref={steeringWheelRef} position={[-0.42, 0.82, 0.36]} rotation={[-0.35, 0, 0]}>
            <torusGeometry args={[0.15, 0.025, 8, 18]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
          </mesh>
          {[-0.42, 0.42].map((sx, si) => (
            <group key={`seat_${si}`} position={[sx, 0.38, -0.2]}>
              <mesh position={[0, 0.22, -0.15]} rotation={[-0.18, 0, 0]}>
                <boxGeometry args={[0.42, 0.52, 0.1]} />
                <meshStandardMaterial color="#1e293b" roughness={0.7} />
              </mesh>
              <mesh position={[0, -0.02, 0.04]}>
                <boxGeometry args={[0.42, 0.1, 0.4]} />
                <meshStandardMaterial color="#1e293b" roughness={0.7} />
              </mesh>
            </group>
          ))}
          {loshInCar && (
            <group position={[0.42, 0.3, -0.12]} rotation={[-0.1, -0.14, 0]}>
              <group
                position={[0, loshNorm.groundOffsetY * 0.72, 0]}
                rotation={[loshNorm.rotX, 0, loshNorm.rotZ]}
                scale={loshNorm.scale * 0.86}
              >
                <primitive object={loshCarRig} />
              </group>
            </group>
          )}
        </group>
      )}
    </group>
  );
}

const SCHOOL_LOSH_POS: [number, number, number] = [-112, 0, -54];

function LoshPartnerNpc({
  hasJoinedRex,
  isRiding = false,
  rexPosRef,
  rexRotYRef,
}: {
  hasJoinedRex: boolean;
  isRiding?: boolean;
  rexPosRef: React.MutableRefObject<THREE.Vector3>;
  rexRotYRef: React.MutableRefObject<number>;
}) {
  const { scene, animations } = useGLTF(getAssetPath("/models/ec_losh_girl.glb"));
  const { cloned, norm, limbs } = useMemo(() => {
    const c = cloneSkinned(scene) as THREE.Object3D;
    let tempMix: THREE.AnimationMixer | null = null;
    if (animations && animations.length > 0) {
      tempMix = new THREE.AnimationMixer(c);
      const act = tempMix.clipAction(animations[0]);
      act.play();
      tempMix.update(0.05);
    }
    const n = computeHumanRigNormalization(c, 1.64);
    const l = collectProceduralHumanLimbs(c);
    tempMix?.stopAllAction();
    return { cloned: c, norm: n, limbs: l };
  }, [scene, animations]);

  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const walkActionRef = useRef<THREE.AnimationAction | null>(null);
  const rootRef = useRef<THREE.Group>(null);
  const posRef = useRef(new THREE.Vector3(...SCHOOL_LOSH_POS));
  const rotYRef = useRef(0.35);

  useEffect(() => {
    if (!animations || animations.length === 0) return;
    const mixer = new THREE.AnimationMixer(cloned);
    mixerRef.current = mixer;
    const walkAction = mixer.clipAction(animations[0]);
    walkAction.play();
    walkAction.timeScale = 0;
    walkActionRef.current = walkAction;
    return () => {
      mixer.stopAllAction();
      mixerRef.current = null;
      walkActionRef.current = null;
    };
  }, [cloned, animations]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    let movingNow = false;
    let speedRatio = 0;

    if (!hasJoinedRex) {
      posRef.current.set(...SCHOOL_LOSH_POS);
      const dxToRex = rexPosRef.current.x - posRef.current.x;
      const dzToRex = rexPosRef.current.z - posRef.current.z;
      if (Math.hypot(dxToRex, dzToRex) < 28) {
        rotYRef.current = Math.atan2(dxToRex, dzToRex);
      }
    } else {
      const rx = rexPosRef.current.x;
      const rz = rexPosRef.current.z;
      const rRot = rexRotYRef.current;

      const targetX = rx - Math.sin(rRot) * 1.9 + Math.cos(rRot) * 0.85;
      const targetZ = rz - Math.cos(rRot) * 1.9 - Math.sin(rRot) * 0.85;
      const dx = targetX - posRef.current.x;
      const dz = targetZ - posRef.current.z;
      const dist = Math.hypot(dx, dz);

      movingNow = dist > 0.35;
      if (movingNow) {
        const moveSpeed = Math.min(18.0, Math.max(3.6, dist * 5.0));
        speedRatio = THREE.MathUtils.clamp(moveSpeed / 4.2, 0.7, 1.85);
        const step = Math.min(dist, moveSpeed * dt);
        posRef.current.x += (dx / dist) * step;
        posRef.current.z += (dz / dist) * step;

        const targetYaw = Math.atan2(dx, dz);
        let diff = targetYaw - rotYRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        rotYRef.current += diff * (1 - Math.exp(-10 * dt));
      } else {
        let diff = rRot - rotYRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        rotYRef.current += diff * (1 - Math.exp(-6 * dt));
      }
    }

    if (rootRef.current) {
      rootRef.current.position.set(posRef.current.x, 0, posRef.current.z);
      rootRef.current.rotation.y = rotYRef.current;
    }

    if (mixerRef.current && walkActionRef.current) {
      walkActionRef.current.timeScale = movingNow ? speedRatio : 0;
      mixerRef.current.update(dt);
    }

    if (!movingNow && limbs.head) {
      const baseHead = limbs.baseRotations.get(limbs.head);
      if (baseHead) {
        limbs.head.rotation.y = baseHead.y + Math.sin(clock.getElapsedTime() * 1.1) * 0.14;
      }
    }
  });

  if (isRiding && hasJoinedRex) {
    return null;
  }

  return (
    <group ref={rootRef} position={SCHOOL_LOSH_POS} rotation={[0, 0.35, 0]}>
      <group
        position={[0, norm.groundOffsetY, 0]}
        rotation={[norm.rotX, 0, norm.rotZ]}
        scale={norm.scale}
      >
        <primitive object={cloned} />
      </group>
    </group>
  );
}

function WalkingGlbNpc({
  file,
  startPos,
  patrolRadius = 0,
  speed = 1,
  rotY = 0,
  playerPosRef,
  targetHeight = 1.68,
}: {
  file: string;
  startPos: [number, number, number];
  patrolRadius?: number;
  speed?: number;
  rotY?: number;
  playerPosRef?: React.MutableRefObject<THREE.Vector3>;
  targetHeight?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(getAssetPath(`/models/${file}`));
  const { cloned, norm, limbs } = useMemo(() => {
    const copy = cloneSkinned(scene) as THREE.Object3D;
    let m: THREE.AnimationMixer | null = null;
    if (animations && animations.length > 0) {
      m = new THREE.AnimationMixer(copy);
      const clip =
        (patrolRadius > 0
          ? animations.find((c) => /walk|run|anim|mixamo|base/i.test(c.name))
          : animations.find((c) => /idle/i.test(c.name))) ?? animations[0];
      m.clipAction(clip).play();
      m.update(0.05);
    }
    const desiredH = /chibi|kaelen/i.test(file) ? 1.45 : targetHeight;
    const n = computeHumanRigNormalization(copy, desiredH);
    const l: ProceduralHumanLimbs = collectProceduralHumanLimbs(copy);
    m?.stopAllAction();
    return { cloned: copy, norm: n, limbs: l };
  }, [scene, animations, file, patrolRadius, targetHeight]);

  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionRef = useRef<THREE.AnimationAction | null>(null);

  useEffect(() => {
    if (!animations || animations.length === 0) return;
    const mixer = new THREE.AnimationMixer(cloned);
    mixerRef.current = mixer;
    const clip =
      (patrolRadius > 0
        ? animations.find((c) => /walk|run|anim|mixamo|base/i.test(c.name))
        : animations.find((c) => /idle/i.test(c.name))) ?? animations[0];
    const act = mixer.clipAction(clip);
    act.play();
    actionRef.current = act;
    return () => {
      mixer.stopAllAction();
      mixerRef.current = null;
      actionRef.current = null;
    };
  }, [cloned, animations, patrolRadius]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    let isNearRex = false;
    if (playerPosRef && ref.current) {
      const distRex = Math.hypot(
        playerPosRef.current.x - ref.current.position.x,
        playerPosRef.current.z - ref.current.position.z
      );
      isNearRex = distRex < 3.5;
    }

    if (actionRef.current) {
      actionRef.current.timeScale = patrolRadius > 0 && !isNearRex ? speed : 0;
    }
    if (mixerRef.current) mixerRef.current.update(dt);

    if (ref.current) {
      if (isNearRex && playerPosRef) {
        const yawToRex = Math.atan2(
          playerPosRef.current.x - ref.current.position.x,
          playerPosRef.current.z - ref.current.position.z
        );
        ref.current.rotation.y = yawToRex;
      } else if (patrolRadius > 0) {
        const phase = t * speed;
        ref.current.position.set(
          startPos[0] + Math.cos(phase * 0.45) * patrolRadius,
          0,
          startPos[2] + Math.sin(phase * 0.45) * patrolRadius
        );
        ref.current.rotation.y = -phase * 0.45;
      }
    }

    if (!animations || animations.length === 0) {
      const swing = patrolRadius > 0 && !isNearRex ? Math.sin(t * 4.5 * speed) * 0.35 : 0;
      if (limbs.leftArm && limbs.baseRotations.has(limbs.leftArm)) {
        limbs.leftArm.rotation.x = limbs.baseRotations.get(limbs.leftArm)!.x + swing;
      }
      if (limbs.rightArm && limbs.baseRotations.has(limbs.rightArm)) {
        limbs.rightArm.rotation.x = limbs.baseRotations.get(limbs.rightArm)!.x - swing;
      }
      if (limbs.leftLeg && limbs.baseRotations.has(limbs.leftLeg)) {
        limbs.leftLeg.rotation.x = limbs.baseRotations.get(limbs.leftLeg)!.x - swing * 0.9;
      }
      if (limbs.rightLeg && limbs.baseRotations.has(limbs.rightLeg)) {
        limbs.rightLeg.rotation.x = limbs.baseRotations.get(limbs.rightLeg)!.x + swing * 0.9;
      }
      if (limbs.head && limbs.baseRotations.has(limbs.head)) {
        limbs.head.rotation.y =
          limbs.baseRotations.get(limbs.head)!.y + Math.sin(t * 1.4) * (isNearRex ? 0.2 : 0.1);
      }
      if (limbs.spine && limbs.baseRotations.has(limbs.spine)) {
        limbs.spine.rotation.x =
          limbs.baseRotations.get(limbs.spine)!.x + Math.sin(t * 2.1) * 0.025;
      }
    }
  });

  return (
    <group ref={ref} position={startPos} rotation={[0, rotY, 0]}>
      <group
        position={[0, norm.groundOffsetY, 0]}
        rotation={[norm.rotX, 0, norm.rotZ]}
        scale={norm.scale}
      >
        <primitive object={cloned} />
      </group>
    </group>
  );
}

function TrafficSignalPole({ def }: { def: TrafficIntersectionDef }) {
  const redRef = useRef<THREE.MeshBasicMaterial>(null);
  const ambRef = useRef<THREE.MeshBasicMaterial>(null);
  const grnRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }) => {
    const snap = getTrafficSignalState(def, clock.getElapsedTime());
    if (redRef.current) redRef.current.color.set(snap.ns === "RED" ? "#ef4444" : "#3f1d1d");
    if (ambRef.current) ambRef.current.color.set(snap.ns === "AMBER" ? "#facc15" : "#423a12");
    if (grnRef.current) grnRef.current.color.set(snap.ns === "GREEN" ? "#22c55e" : "#143822");
  });

  return (
    <group position={[def.x - 10.5, 0, def.z - def.stopOffset]}>
      <mesh position={[0, 2.3, 0]}>
        <cylinderGeometry args={[0.1, 0.12, 4.6, 8]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0, 4.2, 0]}>
        <boxGeometry args={[0.38, 1.15, 0.36]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0, 4.55, 0.19]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshBasicMaterial ref={redRef} color="#ef4444" />
      </mesh>
      <mesh position={[0, 4.2, 0.19]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshBasicMaterial ref={ambRef} color="#423a12" />
      </mesh>
      <mesh position={[0, 3.85, 0.19]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshBasicMaterial ref={grnRef} color="#22c55e" />
      </mesh>
    </group>
  );
}

function MovingTrafficCar({
  id,
  file,
  axis,
  laneCoord,
  startPos = 0,
  dir = 1,
  minBound = -260,
  maxBound = 160,
  maxSpeed = 12,
  gridRef,
  playerPosRef,
  intersections = CHENNAI_TRAFFIC_INTERSECTIONS,
}: {
  id: string;
  file: string;
  axis: "x" | "z";
  laneCoord: number;
  startPos?: number;
  dir?: 1 | -1;
  minBound?: number;
  maxBound?: number;
  maxSpeed?: number;
  gridRef?: React.MutableRefObject<SpatialColliderGrid>;
  playerPosRef?: React.MutableRefObject<THREE.Vector3>;
  intersections?: TrafficIntersectionDef[];
}) {
  const ref = useRef<THREE.Group>(null);
  const stateRef = useRef({ pos: startPos, speed: maxSpeed * 0.5, dir });
  const wheelSpinRef = useRef(0);
  const [isBraking, setIsBraking] = React.useState(false);

  useFrame(({ clock }, delta) => {
    if (!ref.current) return;
    const dt = Math.min(delta, 0.05);

    // Yield safely if Rex/LOSH is directly ahead in the travel lane
    let yieldToPlayer = false;
    if (playerPosRef) {
      const px = playerPosRef.current.x;
      const pz = playerPosRef.current.z;
      const latDist = axis === "z" ? Math.abs(px - laneCoord) : Math.abs(pz - laneCoord);
      const ahead =
        axis === "z"
          ? (pz - stateRef.current.pos) * stateRef.current.dir
          : (px - stateRef.current.pos) * stateRef.current.dir;
      if (latDist < 2.25 && ahead > 0.5 && ahead < 9.5) {
        yieldToPlayer = true;
      }
    }

    const { next } = yieldToPlayer
      ? {
          next: {
            ...stateRef.current,
            speed: Math.max(0, stateRef.current.speed - 14.0 * dt),
            pos: stateRef.current.pos + stateRef.current.dir * Math.max(0, stateRef.current.speed - 14.0 * dt) * dt,
          },
        }
      : computeTrafficVehicleStep({
          vehicle: stateRef.current,
          dt,
          maxSpeed,
          accel: 5.5,
          decel: 7.5,
          minBound,
          maxBound,
          axis: axis === "z" ? "ns" : "ew",
          intersections,
          elapsedSec: clock.getElapsedTime(),
        });

    if (yieldToPlayer && stateRef.current.speed > 2.5) {
      cityAmbience.playSoftHorn();
    }
    const brakingNow = next.speed < 2.0 || yieldToPlayer;
    if (brakingNow !== isBraking) setIsBraking(brakingNow);

    wheelSpinRef.current += (next.speed / 0.36) * dt;
    stateRef.current = next;

    const cx = axis === "z" ? laneCoord : next.pos;
    const cz = axis === "z" ? next.pos : laneCoord;
    ref.current.position.set(cx, 0, cz);
    ref.current.rotation.y =
      axis === "z" ? (next.dir > 0 ? 0 : Math.PI) : next.dir > 0 ? Math.PI / 2 : -Math.PI / 2;

    if (gridRef?.current) {
      gridRef.current.updateDynamic({
        id,
        districtId: "_dynamic",
        category: "dynamic",
        shape: "circle",
        minX: cx - 1.4,
        maxX: cx + 1.4,
        minZ: cz - 1.4,
        maxZ: cz + 1.4,
        centerX: cx,
        centerZ: cz,
        radius: 1.35,
        height: 1.8,
        label: "Moving Vehicle",
      });
    }
  });
  return (
    <group ref={ref}>
      <Suspense fallback={null}>
        <NormalizedVehicleMesh
          file={file}
          wheelSpinRef={wheelSpinRef}
          braking={isBraking}
          headlightsOn
        />
      </Suspense>
    </group>
  );
}

function MovingElectricBike({
  laneCoord,
  startPos,
  dir = 1,
  minBound = -320,
  maxBound = 150,
  speed = 14.5,
  playerPosRef,
}: {
  laneCoord: number;
  startPos: number;
  dir?: 1 | -1;
  minBound?: number;
  maxBound?: number;
  speed?: number;
  playerPosRef?: React.MutableRefObject<THREE.Vector3>;
}) {
  const ref = useRef<THREE.Group>(null);
  const wheelSpinRef = useRef(0);
  const zRef = useRef(startPos);
  const curSpeedRef = useRef(speed);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    let blocked = false;
    if (playerPosRef) {
      const ahead = (playerPosRef.current.z - zRef.current) * dir;
      if (Math.abs(playerPosRef.current.x - laneCoord) < 1.8 && ahead > 0.5 && ahead < 8.5) {
        blocked = true;
      }
    }
    const targetSpd = blocked ? 0 : speed;
    curSpeedRef.current = THREE.MathUtils.lerp(curSpeedRef.current, targetSpd, 1 - Math.exp(-7 * dt));
    zRef.current += dir * curSpeedRef.current * dt;
    if (dir > 0 && zRef.current > maxBound) zRef.current = minBound;
    if (dir < 0 && zRef.current < minBound) zRef.current = maxBound;
    wheelSpinRef.current += (curSpeedRef.current / 0.34) * dt;
    if (ref.current) {
      ref.current.position.set(laneCoord, 0, zRef.current);
      ref.current.rotation.y = dir > 0 ? 0 : Math.PI;
      ref.current.rotation.z = Math.sin(clock.getElapsedTime() * 1.8 + startPos) * (curSpeedRef.current > 2 ? 0.04 : 0);
    }
  });

  return (
    <group ref={ref} position={[laneCoord, 0, startPos]}>
      <Suspense fallback={null}>
        <NormalizedVehicleMesh
          file="ec2_motorcycle.glb"
          wheelSpinRef={wheelSpinRef}
          braking={curSpeedRef.current < 2}
          headlightsOn
        />
      </Suspense>
      {/* Realistic Helmeted Rider gripping handlebars */}
      <group position={[0, 0.72, -0.05]}>
        <mesh position={[-0.18, -0.18, 0.06]} rotation={[0.45, 0, 0.1]}>
          <capsuleGeometry args={[0.075, 0.34, 6, 8]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} />
        </mesh>
        <mesh position={[0.18, -0.18, 0.06]} rotation={[0.45, 0, -0.1]}>
          <capsuleGeometry args={[0.075, 0.34, 6, 8]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.22, -0.06]} rotation={[0.28, 0, 0]} castShadow>
          <capsuleGeometry args={[0.16, 0.38, 8, 12]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
        <mesh position={[-0.17, 0.3, 0.22]} rotation={[1.05, 0, -0.15]}>
          <capsuleGeometry args={[0.055, 0.34, 6, 8]} />
          <meshStandardMaterial color="#0284c7" roughness={0.45} />
        </mesh>
        <mesh position={[0.17, 0.3, 0.22]} rotation={[1.05, 0, 0.15]}>
          <capsuleGeometry args={[0.055, 0.34, 6, 8]} />
          <meshStandardMaterial color="#0284c7" roughness={0.45} />
        </mesh>
        {/* Helmet & Visor */}
        <mesh position={[0, 0.58, 0.06]} castShadow>
          <sphereGeometry args={[0.16, 14, 14]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.45} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.58, 0.16]}>
          <boxGeometry args={[0.22, 0.09, 0.12]} />
          <meshStandardMaterial color="#0ea5e9" metalness={0.85} roughness={0.1} />
        </mesh>
      </group>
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

function ColliderDebugOverlay({ grid }: { grid: SpatialColliderGrid }) {
  const cols = grid.getAll();
  return (
    <group>
      {cols.map((c) => {
        const w = Math.max(0.4, c.maxX - c.minX);
        const d = Math.max(0.4, c.maxZ - c.minZ);
        const cx = (c.minX + c.maxX) * 0.5;
        const cz = (c.minZ + c.maxZ) * 0.5;
        return (
          <mesh key={c.id} position={[cx, c.height * 0.5, cz]}>
            <boxGeometry args={[w, c.height, d]} />
            <meshBasicMaterial color={c.category === "dynamic" ? "#f43f5e" : "#22d3ee"} wireframe />
          </mesh>
        );
      })}
    </group>
  );
}

function InteriorFurnitureProp({
  prop,
  floorHeight,
}: {
  prop: InteriorPropDef;
  floorHeight: number;
}) {
  const gltf = useGLTF(getAssetPath(prop.modelPath));
  const clone = useMemo(() => gltf.scene.clone(true), [gltf.scene]);
  return (
    <primitive
      object={clone}
      position={[prop.x, prop.floor * floorHeight + (prop.yOffset ?? 0), prop.z]}
      rotation={[0, prop.rotY ?? 0, 0]}
      scale={prop.scale ?? 1}
    />
  );
}

function InteriorLivingNpc({
  def,
  floorHeight,
}: {
  def: InteriorNpcDef;
  floorHeight: number;
}) {
  const gltf = useGLTF(getAssetPath(def.modelPath));
  const clone = useMemo(() => {
    const c = cloneSkinned(gltf.scene);
    c.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).castShadow = false;
        (obj as THREE.Mesh).receiveShadow = true;
      }
    });
    return c;
  }, [gltf.scene]);
  const groupRef = useRef<THREE.Group>(null);
  const rtRef = useRef(createNpcRuntime(def, floorHeight));
  const phaseRef = useRef(Math.random() * Math.PI * 2);

  useFrame((_, delta) => {
    const rt = stepInteriorNpc(def, rtRef.current, delta, floorHeight);
    phaseRef.current += delta * (rt.state === "walk" ? 8.5 : 2.1);
    const bob = rt.state === "walk" ? Math.abs(Math.sin(phaseRef.current)) * 0.04 : Math.sin(phaseRef.current) * 0.01;
    if (groupRef.current) {
      groupRef.current.position.set(rt.x, rt.y + bob, rt.z);
      groupRef.current.rotation.y = rt.rotY;
    }
  });

  return (
    <group ref={groupRef} scale={def.scale}>
      <primitive object={clone} />
    </group>
  );
}

function CitySchoolInteriorScene({
  touchMove,
  loshMet,
  onMeetLosh,
  onExitInterior,
  onRoomEvent,
}: {
  touchMove: { x: number; z: number };
  loshMet: boolean;
  onMeetLosh: () => void;
  onExitInterior: () => void;
  onRoomEvent: (title: string, text: string) => void;
}) {
  const { camera } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const playerRef = useRef<THREE.Group>(null);
  const posRef = useRef(new THREE.Vector3(0, 0, 7.6));
  const rotYRef = useRef(Math.PI);
  const [animMoving, setAnimMoving] = React.useState(false);
  const isMovingRef = useRef(false);
  const metTriggeredRef = useRef(loshMet);
  const loshGltf = useGLTF(getAssetPath("/models/ec_losh_girl.glb"));
  const { loshClone, loshNorm, loshLimbs } = useMemo(() => {
    const c = cloneSkinned(loshGltf.scene) as THREE.Object3D;
    let tempMix: THREE.AnimationMixer | null = null;
    if (loshGltf.animations && loshGltf.animations.length > 0) {
      tempMix = new THREE.AnimationMixer(c);
      const act = tempMix.clipAction(loshGltf.animations[0]);
      act.play();
      tempMix.update(0.05);
    }
    const n = computeHumanRigNormalization(c, 1.64);
    const l = collectProceduralHumanLimbs(c);
    tempMix?.stopAllAction();
    return { loshClone: c, loshNorm: n, loshLimbs: l };
  }, [loshGltf.scene, loshGltf.animations]);
  const loshGroupRef = useRef<THREE.Group>(null);

  const densityTier: DensityTier = useMemo(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) return "low";
    return "high";
  }, []);
  const activeSchoolNpcs = useMemo(() => filterNpcsByDensity(SCHOOL_NPCS, densityTier), [densityTier]);

  const schoolGrid = useMemo(() => {
    const g = new SpatialColliderGrid(10);
    for (const c of buildSchoolColliders()) g.register(c);
    for (const c of buildInteriorPropColliders(SCHOOL_FURNITURE_PROPS, "sch_int")) g.register(c);
    return g;
  }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keys.current[key] = true;
      if (key === "f") {
        onRoomEvent("Classroom Bench", "Rex & LOSH are seated at the study bench.");
      }
    };
    const up = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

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
    if (moving !== isMovingRef.current) {
      isMovingRef.current = moving;
      setAnimMoving(moving);
    }
    if (moving) {
      const v = new THREE.Vector3(mx, 0, mz).normalize();
      const nx = posRef.current.x + v.x * 7.2 * dt;
      const nz = posRef.current.z + v.z * 7.2 * dt;
      const res = resolveAxisSeparatedCollision(posRef.current.x, posRef.current.z, nx, nz, 0.5, schoolGrid);
      posRef.current.x = res.x;
      posRef.current.z = res.z;
      posRef.current.y = getSchoolFloorY(res.x, res.z, posRef.current.y);
      rotYRef.current = Math.atan2(v.x, v.z);
    }
    if (playerRef.current) {
      playerRef.current.position.copy(posRef.current);
      playerRef.current.rotation.y = rotYRef.current;
    }
    const schoolCam = resolveCameraCollision({
      originX: posRef.current.x,
      originY: posRef.current.y + 1.55,
      originZ: posRef.current.z,
      desiredX: posRef.current.x,
      desiredY: posRef.current.y + 4.8,
      desiredZ: posRef.current.z + 7.5,
      grid: schoolGrid,
      safetyMargin: 0.35,
      minDistance: 2.0,
    });
    camera.position.lerp(
      new THREE.Vector3(schoolCam.x, schoolCam.y, schoolCam.z),
      1 - Math.exp(-(schoolCam.obstructed ? 14 : 8) * dt)
    );
    camera.lookAt(posRef.current.x, posRef.current.y + 1.2, posRef.current.z);

    if (loshGroupRef.current) {
      const dxL = posRef.current.x - SCHOOL_LOSH_MEETING_POS[0];
      const dzL = posRef.current.z - SCHOOL_LOSH_MEETING_POS[2];
      const distL = Math.hypot(dxL, dzL);
      const targetYaw = distL < 14 ? Math.atan2(dxL, dzL) : Math.PI * 0.5;
      let diff = targetYaw - loshGroupRef.current.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      loshGroupRef.current.rotation.y += diff * (1 - Math.exp(-6 * dt));
      if (loshLimbs.head && loshLimbs.baseRotations.has(loshLimbs.head)) {
        loshLimbs.head.rotation.y =
          loshLimbs.baseRotations.get(loshLimbs.head)!.y + Math.sin(performance.now() * 0.0014) * 0.14;
      }
      if (loshLimbs.spine && loshLimbs.baseRotations.has(loshLimbs.spine)) {
        loshLimbs.spine.rotation.x =
          loshLimbs.baseRotations.get(loshLimbs.spine)!.x + Math.sin(performance.now() * 0.002) * 0.02;
      }
    }

    if (
      !metTriggeredRef.current &&
      posRef.current.y < 1.5 &&
      Math.hypot(posRef.current.x - SCHOOL_LOSH_MEETING_POS[0], posRef.current.z - SCHOOL_LOSH_MEETING_POS[2]) < 3.4
    ) {
      metTriggeredRef.current = true;
      onMeetLosh();
    }

    if (posRef.current.y < 1.0 && Math.hypot(posRef.current.x - SCHOOL_EXIT_POS[0], posRef.current.z - SCHOOL_EXIT_POS[1]) < 1.4) {
      onExitInterior();
    }

    if (k["e"]) {
      for (const rm of CITY_SCHOOL_ROOMS) {
        if (!rm.activityText) continue;
        const floorY = rm.floor * SCHOOL_UPPER_FLOOR_Y;
        if (Math.abs(posRef.current.y - floorY) < 1.2 && Math.hypot(posRef.current.x - rm.x, posRef.current.z - rm.z) < 4.0) {
          onRoomEvent(rm.name, rm.activityText);
          k["e"] = false;
          break;
        }
      }
    }
  });

  return (
    <group>
      <color attach="background" args={["#0f172a"]} />
      <ambientLight intensity={0.88} color="#fff7ed" />
      <hemisphereLight args={["#e0f2fe", "#475569", 0.55]} />
      <directionalLight position={[10, 18, 12]} intensity={1.0} color="#ffffff" />
      <Phase13ZIbl intensity={0.85} exposure={1.02} />
      <Phase13ZHologramConsole position={[10, 0, -6]} rotationY={-0.45} color="#38bdf8" scale={0.82} />
      <Phase13ZDiagnostics sceneName="school_interior" />
      {/* Floor-aware Library beacon guiding Rex to LOSH before first meeting */}
      {!loshMet && (
        <ActiveObjectiveBeacon3D target={{ x: SCHOOL_LOSH_MEETING_POS[0], z: SCHOOL_LOSH_MEETING_POS[2], color: "#ec4899" }} />
      )}

      {/* Ground & Upper Floor Rooms */}
      {CITY_SCHOOL_ROOMS.map((rm) => (
        <mesh
          key={rm.id}
          position={[rm.x, rm.floor * SCHOOL_UPPER_FLOOR_Y, rm.z]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[rm.w, rm.d]} />
          <meshStandardMaterial color={rm.color} roughness={0.85} />
        </mesh>
      ))}
      {/* Staircase Ramp (East side: x=14.5, z=4.8 -> -3.2) */}
      <mesh position={[14.5, SCHOOL_UPPER_FLOOR_Y * 0.5, 0.8]} rotation={[Math.atan2(SCHOOL_UPPER_FLOOR_Y, 8.0), 0, 0]}>
        <boxGeometry args={[3.2, 0.25, 8.8]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.75} />
      </mesh>
      {/* Classroom Desks & Blackboards */}
      {[-9.5, 0].map((cx) => (
        <group key={`cls_${cx}`} position={[cx, 0, -9.3]}>
          <mesh position={[0, 0.5, 0]}><boxGeometry args={[2.6, 0.9, 1.0]} /><meshStandardMaterial color="#92400e" /></mesh>
          <mesh position={[0, 1.9, -1.2]}><boxGeometry args={[4.6, 1.6, 0.15]} /><meshStandardMaterial color="#14532d" /></mesh>
        </group>
      ))}
      {/* Library Bookshelf */}
      <mesh position={[-18.1, 1.1, 0]}><boxGeometry args={[1.2, 2.2, 8.8]} /><meshStandardMaterial color="#78350f" /></mesh>
      {/* Exit Doorway Mat */}
      <mesh position={[SCHOOL_EXIT_POS[0], 0.03, SCHOOL_EXIT_POS[1]]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.6, 1.4]} />
        <meshBasicMaterial color="#22c55e" />
      </mesh>

      {/* LOSH at School Library Meeting Point (normalized ec4_losh_walk.glb) */}
      <group ref={loshGroupRef} position={SCHOOL_LOSH_MEETING_POS} rotation={[0, Math.PI * 0.5, 0]}>
        <group
          position={[0, loshNorm.groundOffsetY, 0]}
          rotation={[loshNorm.rotX, 0, loshNorm.rotZ]}
          scale={loshNorm.scale}
        >
          <primitive object={loshClone} />
        </group>
      </group>

      {/* Phase 13D: Licensed 3D Furniture & Living School NPCs */}
      <Phase13YAssetCluster environment="interiors" zoneId="school_interior" maxItems={12} />
      {SCHOOL_FURNITURE_PROPS.map((prop) => (
        <Suspense key={prop.id} fallback={null}>
          <InteriorFurnitureProp prop={prop} floorHeight={SCHOOL_UPPER_FLOOR_Y} />
        </Suspense>
      ))}
      {activeSchoolNpcs.map((npc) => (
        <Suspense key={npc.id} fallback={null}>
          <InteriorLivingNpc def={npc} floorHeight={SCHOOL_UPPER_FLOOR_Y} />
        </Suspense>
      ))}

      <group ref={playerRef} position={[0, 0, 7.6]}>
        <Suspense fallback={null}>
          <RexHumanController isMoving={animMoving} isSprinting={false} isJumping={false} isCrawling={false} isRiding={false} />
        </Suspense>
      </group>
    </group>
  );
}

function TNagarMallInteriorScene({
  touchMove,
  onExitInterior,
  onShopInteract,
}: {
  touchMove: { x: number; z: number };
  onExitInterior: () => void;
  onShopInteract: (shopName: string, desc: string) => void;
}) {
  const { camera } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const playerRef = useRef<THREE.Group>(null);
  const posRef = useRef(new THREE.Vector3(0, 0, 7.8));
  const rotYRef = useRef(Math.PI);
  const [animMoving, setAnimMoving] = React.useState(false);
  const isMovingRef = useRef(false);

  const densityTier: DensityTier = useMemo(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) return "low";
    return "high";
  }, []);
  const activeMallNpcs = useMemo(() => filterNpcsByDensity(MALL_NPCS, densityTier), [densityTier]);

  const mallGrid = useMemo(() => {
    const g = new SpatialColliderGrid(10);
    for (const c of buildMallColliders()) g.register(c);
    for (const c of buildInteriorPropColliders(MALL_FURNITURE_PROPS, "ml_int")) g.register(c);
    return g;
  }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keys.current[key] = true;
      if (key === "f") {
        onShopInteract("Mall Food Court", "Rex & LOSH are seated at the Food Court table.");
      }
    };
    const up = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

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
    if (moving !== isMovingRef.current) {
      isMovingRef.current = moving;
      setAnimMoving(moving);
    }
    if (moving) {
      const v = new THREE.Vector3(mx, 0, mz).normalize();
      const nx = posRef.current.x + v.x * 7.5 * dt;
      const nz = posRef.current.z + v.z * 7.5 * dt;
      const res = resolveAxisSeparatedCollision(posRef.current.x, posRef.current.z, nx, nz, 0.5, mallGrid);
      posRef.current.x = res.x;
      posRef.current.z = res.z;
      posRef.current.y = getMallFloorY(res.x, res.z, posRef.current.y);
      rotYRef.current = Math.atan2(v.x, v.z);
    }
    if (playerRef.current) {
      playerRef.current.position.copy(posRef.current);
      playerRef.current.rotation.y = rotYRef.current;
    }
    const mallCam = resolveCameraCollision({
      originX: posRef.current.x,
      originY: posRef.current.y + 1.55,
      originZ: posRef.current.z,
      desiredX: posRef.current.x,
      desiredY: posRef.current.y + 4.8,
      desiredZ: posRef.current.z + 7.6,
      grid: mallGrid,
      safetyMargin: 0.35,
      minDistance: 2.0,
    });
    camera.position.lerp(
      new THREE.Vector3(mallCam.x, mallCam.y, mallCam.z),
      1 - Math.exp(-(mallCam.obstructed ? 14 : 8) * dt)
    );
    camera.lookAt(posRef.current.x, posRef.current.y + 1.2, posRef.current.z);

    if (posRef.current.y < 1.0 && Math.hypot(posRef.current.x, posRef.current.z - 9.2) < 1.5) {
      onExitInterior();
    }
    if (k["e"]) {
      for (const shop of TNAGAR_MALL_SHOPS) {
        const floorY = shop.floor * MALL_FLOOR_HEIGHT;
        if (Math.abs(posRef.current.y - floorY) < 1.2 && Math.hypot(posRef.current.x - shop.x, posRef.current.z - shop.z) < 4.5) {
          onShopInteract(shop.name, shop.description);
          k["e"] = false;
          break;
        }
      }
    }
  });

  return (
    <group>
      <color attach="background" args={["#0b1120"]} />
      <ambientLight intensity={0.92} color="#fffbeb" />
      <hemisphereLight args={["#fef3c7", "#334155", 0.55]} />
      <directionalLight position={[12, 22, 10]} intensity={1.05} color="#ffffff" />
      <Phase13ZIbl intensity={0.92} exposure={1.04} />
      <Phase13ZDiagnostics sceneName="mall_interior" />
      {/* Escalator guidance marker on Ground Floor leading upward to 1F/2F Food Court */}
      <ActiveObjectiveBeacon3D target={{ x: 13.9, z: 5.4, color: "#38bdf8" }} />

      {/* 3 Walkable Floors */}
      {[0, 1, 2].map((fl) => (
        <mesh key={`mfl_${fl}`} position={[0, fl * MALL_FLOOR_HEIGHT, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[32, 21]} />
          <meshStandardMaterial color={fl === 0 ? "#f1f5f9" : fl === 1 ? "#e2e8f0" : "#fef3c7"} roughness={0.6} />
        </mesh>
      ))}
      {/* Escalator Ramp 1 (East: GF -> 1F) */}
      <mesh position={[13.9, MALL_FLOOR_HEIGHT * 0.5, 1.5]} rotation={[Math.atan2(MALL_FLOOR_HEIGHT, 9.0), 0, 0]}>
        <boxGeometry args={[3.0, 0.25, 9.8]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.4} metalness={0.5} />
      </mesh>
      {/* Escalator Ramp 2 (West: 1F -> 2F Food Court) */}
      <mesh position={[-13.9, MALL_FLOOR_HEIGHT * 1.5, 1.5]} rotation={[-Math.atan2(MALL_FLOOR_HEIGHT, 9.0), 0, 0]}>
        <boxGeometry args={[3.0, 0.25, 9.8]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.4} metalness={0.5} />
      </mesh>
      {/* Shopfronts across all 3 floors */}
      {TNAGAR_MALL_SHOPS.map((s) => (
        <group key={s.id} position={[s.x, s.floor * MALL_FLOOR_HEIGHT, s.z]}>
          <mesh position={[0, 1.2, 0]}>
            <boxGeometry args={[4.4, 2.4, 2.6]} />
            <meshStandardMaterial color={s.color} roughness={0.55} />
          </mesh>
        </group>
      ))}
      {/* Exit Mat */}
      <mesh position={[0, 0.03, 9.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.8, 1.4]} />
        <meshBasicMaterial color="#22c55e" />
      </mesh>

      {/* Phase 13D: Licensed 3D Furniture & Living Mall NPCs across GF/1F/2F */}
      <Phase13YAssetCluster environment="interiors" zoneId="mall_interior" maxItems={14} />
      {MALL_FURNITURE_PROPS.map((prop) => (
        <Suspense key={prop.id} fallback={null}>
          <InteriorFurnitureProp prop={prop} floorHeight={MALL_FLOOR_HEIGHT} />
        </Suspense>
      ))}
      {activeMallNpcs.map((npc) => (
        <Suspense key={npc.id} fallback={null}>
          <InteriorLivingNpc def={npc} floorHeight={MALL_FLOOR_HEIGHT} />
        </Suspense>
      ))}

      <group ref={playerRef} position={[0, 0, 7.8]}>
        <Suspense fallback={null}>
          <RexHumanController isMoving={animMoving} isSprinting={false} isJumping={false} isCrawling={false} isRiding={false} />
        </Suspense>
      </group>
    </group>
  );
}

function WalkableInteriorScene({
  building,
  touchMove,
  touchJump,
  loshFollowing = false,
  onExitInterior,
  onTriggerActivity,
}: {
  building: EarthBuildingDef;
  touchMove: { x: number; z: number };
  touchJump: boolean;
  loshFollowing?: boolean;
  onExitInterior: () => void;
  onTriggerActivity: (act: string) => void;
}) {
  const { camera } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const playerRef = useRef<THREE.Group>(null);
  const posRef = useRef(new THREE.Vector3(0, 0, 3.6));
  const rotYRef = useRef(Math.PI);
  const [animMoving, setAnimMoving] = React.useState(false);
  const [isSeated, setIsSeated] = React.useState(false);
  const isMovingRef = useRef(false);
  const loshGltf = useGLTF(getAssetPath("/models/ec_losh_girl.glb"));
  const { loshClone, loshNorm } = useMemo(() => {
    const c = cloneSkinned(loshGltf.scene) as THREE.Object3D;
    const n = computeHumanRigNormalization(c, 1.64);
    return { loshClone: c, loshNorm: n };
  }, [loshGltf.scene]);

  const mituGltf = useGLTF(getAssetPath("/models/ec5_dr_mitu_sci.glb"));
  const { mituClone, mituNorm } = useMemo(() => {
    const c = cloneSkinned(mituGltf.scene) as THREE.Object3D;
    const n = computeHumanRigNormalization(c, 1.66);
    return { mituClone: c, mituNorm: n };
  }, [mituGltf.scene]);

  const interiorGrid = useMemo(() => {
    const g = new SpatialColliderGrid(8);
    g.register({ id: "int_w", districtId: "int", category: "solid", shape: "aabb", minX: -7.5, maxX: -6.3, minZ: -6.5, maxZ: 6.5, height: 4.5 });
    g.register({ id: "int_e", districtId: "int", category: "solid", shape: "aabb", minX: 6.3, maxX: 7.5, minZ: -6.5, maxZ: 6.5, height: 4.5 });
    g.register({ id: "int_n", districtId: "int", category: "solid", shape: "aabb", minX: -7.5, maxX: 7.5, minZ: -6.5, maxZ: -5.3, height: 4.5 });
    g.register({ id: "int_s", districtId: "int", category: "solid", shape: "aabb", minX: -7.5, maxX: 7.5, minZ: 5.5, maxZ: 6.5, height: 4.5 });
    g.register({ id: "int_desk", districtId: "int", category: "solid", shape: "aabb", minX: -1.5, maxX: 1.5, minZ: -2.4, maxZ: -1.2, height: 1.0 });
    return g;
  }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keys.current[key] = true;
      if (key === "f") {
        setIsSeated((prev) => {
          if (!prev) {
            posRef.current.set(0, 0, -0.85);
            rotYRef.current = Math.PI;
            onTriggerActivity(`Seated at ${building.name} table${loshFollowing ? " with LOSH" : ""}`);
            return true;
          }
          onTriggerActivity(`Stood up from ${building.name} table`);
          return false;
        });
      }
    };
    const up = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [building.name, loshFollowing, onTriggerActivity]);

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
    if (moving && isSeated) setIsSeated(false);
    if (moving !== isMovingRef.current) {
      isMovingRef.current = moving;
      setAnimMoving(moving);
    }
    if (moving) {
      const v = new THREE.Vector3(mx, 0, mz).normalize();
      const nx = posRef.current.x + v.x * 6.5 * dt;
      const nz = posRef.current.z + v.z * 6.5 * dt;
      const res = resolveAxisSeparatedCollision(posRef.current.x, posRef.current.z, nx, nz, 0.5, interiorGrid);
      posRef.current.x = res.x;
      posRef.current.z = res.z;
      rotYRef.current = Math.atan2(v.x, v.z);
    }

    let floorY = 0;
    if (posRef.current.x >= 3.5 && posRef.current.x <= 5.9 && posRef.current.z <= 3.0 && posRef.current.z >= -2.8) {
      const tStair = THREE.MathUtils.clamp((3.0 - posRef.current.z) / 5.8, 0, 1);
      floorY = tStair * 2.6;
    } else if (posRef.current.y > 1.3 && posRef.current.z < -2.8) {
      floorY = 2.6;
    }
    posRef.current.y = THREE.MathUtils.lerp(posRef.current.y, floorY, 1 - Math.exp(-12 * dt));

    if (playerRef.current) {
      playerRef.current.position.set(
        posRef.current.x,
        isSeated ? Math.max(0, posRef.current.y - 0.35) : posRef.current.y,
        posRef.current.z
      );
      playerRef.current.rotation.y = rotYRef.current;
    }
    camera.position.lerp(
      new THREE.Vector3(posRef.current.x, posRef.current.y + 4.2, posRef.current.z + 6.2),
      1 - Math.exp(-8 * dt)
    );
    camera.lookAt(posRef.current.x, posRef.current.y + 1.3, posRef.current.z);

    if (posRef.current.y < 0.6 && Math.hypot(posRef.current.x, posRef.current.z - 4.9) < 1.0) {
      onExitInterior();
    }
    if ((k["e"] || touchJump) && Math.hypot(posRef.current.x, posRef.current.z + 1.8) < 2.6 && building.activities[0]) {
      k["e"] = false;
      onTriggerActivity(building.activities[0]);
    }
  });

  return (
    <group>
      <color attach="background" args={["#0f172a"]} />
      <ambientLight intensity={0.9} color="#fef3c7" />
      <pointLight position={[0, 4.6, 0]} intensity={2.0} color="#fde68a" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 12]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.5, -5.8]}><boxGeometry args={[14, 5.0, 0.4]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
      <mesh position={[-6.8, 2.5, 0]}><boxGeometry args={[0.4, 5.0, 12]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
      <mesh position={[6.8, 2.5, 0]}><boxGeometry args={[0.4, 5.0, 12]} /><meshStandardMaterial color="#cbd5e1" /></mesh>

      <mesh position={[0, 2.5, -4.2]} receiveShadow>
        <boxGeometry args={[12.8, 0.2, 2.8]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.7} />
      </mesh>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((si) => {
        const sy = ((si + 1) / 10) * 2.6;
        const sz = 2.7 - si * 0.56;
        return (
          <mesh key={`step_${si}`} position={[4.7, sy * 0.5, sz]} receiveShadow>
            <boxGeometry args={[2.0, sy, 0.56]} />
            <meshStandardMaterial color="#64748b" roughness={0.75} />
          </mesh>
        );
      })}

      <mesh position={[0, 0.42, -1.8]}><boxGeometry args={[2.8, 0.84, 1.3]} /><meshStandardMaterial color="#92400e" /></mesh>
      <mesh position={[0, 0.26, -0.85]}><boxGeometry args={[0.9, 0.52, 0.6]} /><meshStandardMaterial color="#475569" /></mesh>
      <mesh position={[0, 0.26, -2.75]}><boxGeometry args={[0.9, 0.52, 0.6]} /><meshStandardMaterial color="#475569" /></mesh>

      {loshFollowing && (
        <group
          position={[0, isSeated ? -0.35 : 0, isSeated ? -2.75 : 2.6]}
          rotation={[0, isSeated ? 0 : Math.PI, 0]}
        >
          <group
            position={[0, loshNorm.groundOffsetY, 0]}
            rotation={[loshNorm.rotX, 0, loshNorm.rotZ]}
            scale={loshNorm.scale}
          >
            <primitive object={loshClone} />
          </group>
        </group>
      )}

      {building.id === "research" && (
        <group position={[-3.4, 0, -2.8]} rotation={[0, 0.45, 0]}>
          <group
            position={[0, mituNorm.groundOffsetY, 0]}
            rotation={[mituNorm.rotX, 0, mituNorm.rotZ]}
            scale={mituNorm.scale}
          >
            <primitive object={mituClone} />
          </group>
        </group>
      )}

      <mesh position={[0, 0.02, 4.9]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.2, 1.2]} />
        <meshBasicMaterial color="#22c55e" />
      </mesh>
      <group ref={playerRef} position={[0, 0, 3.6]}>
        <Suspense fallback={null}>
          <RexHumanController isMoving={animMoving} isSprinting={false} isJumping={false} isCrawling={false} isRiding={false} />
        </Suspense>
      </group>
    </group>
  );
}

function DynamicRainSystem({
  playerPosRef,
  rainIntensity,
  quality,
}: {
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
  rainIntensity: number;
  quality: EffectQuality;
}) {
  const count = getRainParticleCount(quality);
  const pointsRef = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 90;
      arr[i * 3 + 1] = Math.random() * 34;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 90;
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    if (!pointsRef.current || rainIntensity < 0.04) return;
    const dt = Math.min(delta, 0.05);
    const geom = pointsRef.current.geometry;
    const attr = geom.attributes.position as THREE.BufferAttribute;
    const fallSpeed = 24 + rainIntensity * 22;
    const px = playerPosRef.current.x;
    const pz = playerPosRef.current.z;
    for (let i = 0; i < count; i++) {
      let y = attr.array[i * 3 + 1] - fallSpeed * dt;
      if (y < 0.1) y = 32 + Math.random() * 4;
      attr.array[i * 3 + 1] = y;
    }
    attr.needsUpdate = true;
    pointsRef.current.position.set(px, 0, pz);
  });

  if (rainIntensity < 0.04) return null;
  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#cbd5e1"
        size={0.18 + rainIntensity * 0.14}
        transparent
        opacity={Math.min(0.75, 0.25 + rainIntensity * 0.5)}
        depthWrite={false}
      />
    </points>
  );
}

function NightStarfield({ opacity }: { opacity: number }) {
  const starPositions = useMemo(() => {
    const count = 420;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.44;
      const r = 420;
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.cos(phi) + 40;
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 80;
    }
    return arr;
  }, []);

  if (opacity < 0.05) return null;
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[starPositions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#e2e8f0" size={1.6} transparent opacity={opacity} depthWrite={false} />
    </points>
  );
}

function ActiveObjectiveBeacon3D({
  target,
}: {
  target?: { x: number; z: number; color: string } | null;
}) {
  const diamondRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (diamondRef.current) {
      diamondRef.current.position.y = 4.6 + Math.sin(t * 2.4) * 0.45;
      diamondRef.current.rotation.y = t * 1.4;
    }
    if (ringRef.current) {
      const s = 1.0 + Math.sin(t * 2.8) * 0.16;
      ringRef.current.scale.set(s, s, 1);
    }
  });

  if (!target) return null;
  return (
    <group position={[target.x, 0, target.z]}>
      <mesh ref={diamondRef} position={[0, 4.6, 0]}>
        <octahedronGeometry args={[0.75, 0]} />
        <meshStandardMaterial color={target.color} emissive={target.color} emissiveIntensity={1.2} />
      </mesh>
      <mesh ref={ringRef} position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.6, 2.15, 24]} />
        <meshBasicMaterial color={target.color} transparent opacity={0.75} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function RemotePlayerAvatar({ player }: { player: RemotePlayerState }) {
  const gltf = useGLTF(getAssetPath("/models/ec3_lp_man.glb"));
  const clone = useMemo(() => {
    const c = cloneSkinned(gltf.scene);
    c.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).castShadow = false;
      }
    });
    return c;
  }, [gltf.scene]);

  const groupRef = useRef<THREE.Group>(null);
  const targetPos = useRef(new THREE.Vector3(player.position.x, player.position.y, player.position.z));
  targetPos.current.set(player.position.x, player.position.y, player.position.z);

  const labelTex = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "rgba(7, 11, 20, 0.78)";
      ctx.roundRect(8, 12, 240, 40, 20);
      ctx.fill();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 22px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(player.displayName.slice(0, 18), 128, 33);
    }
    const t = new THREE.CanvasTexture(canvas);
    t.needsUpdate = true;
    return t;
  }, [player.displayName]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const alpha = 1 - Math.exp(-10 * Math.min(delta, 0.05));
    groupRef.current.position.lerp(targetPos.current, alpha);
    groupRef.current.rotation.y = player.rotationY;
  });

  return (
    <group ref={groupRef} position={[player.position.x, player.position.y, player.position.z]}>
      <primitive object={clone} />
      <sprite position={[0, 2.35, 0]} scale={[2.4, 0.6, 1]}>
        <spriteMaterial map={labelTex} transparent depthTest={false} />
      </sprite>
    </group>
  );
}

function RemotePlayersGroup({ players }: { players: RemotePlayerState[] }) {
  if (!players || players.length === 0) return null;
  return (
    <group>
      {players.map((p) => (
        <Suspense key={p.playerId} fallback={null}>
          <RemotePlayerAvatar player={p} />
        </Suspense>
      ))}
    </group>
  );
}

function CityBusRunner({
  gridRef,
  syncedBus,
  aboardLocal,
  driveLocal,
  touchMove,
  onBusPosUpdate,
}: {
  gridRef: React.MutableRefObject<SpatialColliderGrid>;
  syncedBus?: { z: number; dir: 1 | -1; speed: number; currentStopName?: string | null } | null;
  aboardLocal?: boolean;
  driveLocal?: boolean;
  touchMove?: { x: number; z: number };
  onBusPosUpdate?: (x: number, z: number, rotY?: number) => void;
}) {
  const { camera } = useThree();
  const ref = useRef<THREE.Group>(null);
  const wheelSpinRef = useRef(0);
  const keysRef = useRef<Record<string, boolean>>({});
  const driverPosRef = useRef({ x: -5.8, z: ANNA_SALAI_BUS_STOPS[0].z, yaw: Math.PI, speed: 0 });
  const [stoppedAtStop, setStoppedAtStop] = React.useState(false);
  const stateRef = useRef<BusRouteState>({
    z: ANNA_SALAI_BUS_STOPS[0].z,
    speed: 9.0,
    dir: -1,
    dwellTimer: 0,
    currentStopName: null,
  });

  useEffect(() => {
    const down = (e: KeyboardEvent) => { keysRef.current[e.key.toLowerCase()] = true; };
    const up = (e: KeyboardEvent) => { keysRef.current[e.key.toLowerCase()] = false; };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    let busX = -5.8;
    let busZ = stateRef.current.z;
    let busYaw = stateRef.current.dir === -1 ? Math.PI : 0;
    let busSpeed = stateRef.current.speed;

    if (driveLocal) {
      const k = keysRef.current;
      let fwd = -(touchMove?.z ?? 0);
      let steer = touchMove?.x ?? 0;
      if (k["w"] || k["arrowup"]) fwd += 1;
      if (k["s"] || k["arrowdown"]) fwd -= 1;
      if (k["a"] || k["arrowleft"]) steer += 1;
      if (k["d"] || k["arrowright"]) steer -= 1;

      const d = driverPosRef.current;
      const targetSpd = Math.abs(fwd) > 0.05 ? fwd * 22.0 : 0;
      d.speed = THREE.MathUtils.lerp(d.speed, targetSpd, 1 - Math.exp(-4.5 * dt));
      if (Math.abs(steer) > 0.05) {
        const turnDir = d.speed < -0.5 ? -1 : 1;
        d.yaw += steer * turnDir * 1.45 * dt;
      }
      const nextX = THREE.MathUtils.clamp(d.x + Math.sin(d.yaw) * d.speed * dt, -260, 260);
      const nextZ = THREE.MathUtils.clamp(d.z + Math.cos(d.yaw) * d.speed * dt, -340, 140);
      const col = resolveAxisSeparatedCollision(d.x, d.z, nextX, nextZ, 1.85, gridRef.current);
      d.x = col.x;
      d.z = col.z;
      busX = d.x;
      busZ = d.z;
      busYaw = d.yaw;
      busSpeed = Math.abs(d.speed);
      stateRef.current = { ...stateRef.current, z: busZ, speed: busSpeed };
    } else if (syncedBus) {
      stateRef.current.z = syncedBus.z;
      stateRef.current.dir = syncedBus.dir;
      stateRef.current.speed = syncedBus.speed;
      stateRef.current.currentStopName = syncedBus.currentStopName ?? null;
      busX = syncedBus.dir === -1 ? -5.8 : 5.8;
      busZ = syncedBus.z;
      busYaw = syncedBus.dir === -1 ? Math.PI : 0;
      busSpeed = syncedBus.speed;
    } else {
      stateRef.current = stepBusRoute(stateRef.current, delta, 9.2);
      busX = stateRef.current.dir === -1 ? -5.8 : 5.8;
      busZ = stateRef.current.z;
      busYaw = stateRef.current.dir === -1 ? Math.PI : 0;
      busSpeed = stateRef.current.speed;
      driverPosRef.current = { x: busX, z: busZ, yaw: busYaw, speed: 0 };
    }

    wheelSpinRef.current += (busSpeed / 0.52) * dt;
    const isStopped = busSpeed < 0.5;
    if (isStopped !== stoppedAtStop) setStoppedAtStop(isStopped);

    if (ref.current) {
      ref.current.position.set(busX, 0, busZ);
      ref.current.rotation.y = busYaw;
    }
    if (aboardLocal || driveLocal) {
      onBusPosUpdate?.(busX, busZ, busYaw);
      const backX = busX - Math.sin(busYaw) * 11.5;
      const backZ = busZ - Math.cos(busYaw) * 11.5;
      const targetCam = new THREE.Vector3(backX, 5.2, backZ);
      camera.position.lerp(targetCam, 1 - Math.exp(-6.5 * dt));
      camera.lookAt(busX + Math.sin(busYaw) * 4.5, 1.6, busZ + Math.cos(busYaw) * 4.5);
    }
    gridRef.current.updateDynamic({
      id: "dyn_city_bus",
      districtId: "_dynamic",
      category: "dynamic",
      shape: "circle",
      minX: busX - 2.0,
      maxX: busX + 2.0,
      minZ: busZ - 4.0,
      maxZ: busZ + 4.0,
      centerX: busX,
      centerZ: busZ,
      radius: 2.0,
      height: 3.1,
      label: stateRef.current.currentStopName ? `City Bus (${stateRef.current.currentStopName})` : "City Bus",
    });
  });

  return (
    <group ref={ref}>
      <Suspense fallback={null}>
        <NormalizedVehicleMesh
          file="ec2_city_bus.glb"
          wheelSpinRef={wheelSpinRef}
          braking={stoppedAtStop}
          headlightsOn
        />
      </Suspense>
    </group>
  );
}

function ChennaiMetroSystem3D() {
  const trainRef = useRef<THREE.Group>(null);
  const doorRefs = useRef<Array<THREE.Mesh | null>>([]);
  const trainStateRef = useRef(createInitialChennaiMetroTrain());
  const metroCorridorX = 56;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const next = stepChennaiMetroTrain(trainStateRef.current, dt, 24);
    trainStateRef.current = next;
    if (trainRef.current) {
      trainRef.current.position.set(metroCorridorX, 6.65, next.z);
      trainRef.current.rotation.y = next.dir === 1 ? 0 : Math.PI;
    }
    const targetOpen = next.dwellTimer > 0.25 ? 0.85 : 0;
    doorRefs.current.forEach((door, di) => {
      if (!door) return;
      const baseZ = di < 2 ? -7.2 : 7.2;
      const sideSign = di % 2 === 0 ? -1 : 1;
      door.position.z = THREE.MathUtils.lerp(door.position.z, baseZ + sideSign * targetOpen, 1 - Math.exp(-9 * dt));
    });
  });

  const pillarZs = useMemo(() => [-300, -260, -220, -180, -140, -100, -60, -20, 20, 60], []);

  return (
    <group>
      {/* Elevated Concrete & Cyan-Lit Metro Viaduct (East-Central Avenue X=56, clear of Mylapore Temple) */}
      <mesh position={[metroCorridorX, 5.7, -118]} receiveShadow>
        <boxGeometry args={[4.6, 0.7, 420]} />
        <meshStandardMaterial color="#1e293b" roughness={0.65} metalness={0.35} />
      </mesh>
      <mesh position={[metroCorridorX - 2.35, 5.9, -118]}>
        <boxGeometry args={[0.14, 0.22, 420]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[metroCorridorX + 2.35, 5.9, -118]}>
        <boxGeometry args={[0.14, 0.22, 420]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.6} />
      </mesh>
      {pillarZs.map((pz) => (
        <group key={`mp_${pz}`} position={[metroCorridorX, 0, pz]}>
          <mesh position={[0, 2.85, 0]} castShadow>
            <cylinderGeometry args={[0.72, 0.95, 5.7, 12]} />
            <meshStandardMaterial color="#334155" roughness={0.75} metalness={0.25} />
          </mesh>
          <mesh position={[0, 5.35, 0]} castShadow>
            <boxGeometry args={[4.2, 0.45, 1.4]} />
            <meshStandardMaterial color="#475569" roughness={0.6} metalness={0.35} />
          </mesh>
        </group>
      ))}

      {/* 4 Futuristic Sky-Stations */}
      {CHENNAI_METRO_STATIONS.map((st) => (
        <group key={st.id} position={[metroCorridorX, 0, st.trackZ]}>
          <mesh position={[3.6, 5.7, 0]}>
            <boxGeometry args={[3.4, 0.45, 16]} />
            <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.5} />
          </mesh>
          <mesh position={[3.6, 8.6, 0]}>
            <boxGeometry args={[4.0, 0.25, 17]} />
            <meshStandardMaterial color="#38bdf8" transparent opacity={0.45} roughness={0.15} metalness={0.7} />
          </mesh>
          <mesh position={[5.4, 0.12, 0]}>
            <cylinderGeometry args={[2.2, 2.4, 0.24, 16]} />
            <meshStandardMaterial color="#0f172a" emissive={st.lineColor} emissiveIntensity={0.45} />
          </mesh>
          <mesh position={[5.4, 2.4, -3.5]}>
            <boxGeometry args={[0.35, 4.8, 0.35]} />
            <meshStandardMaterial color="#1e293b" emissive={st.lineColor} emissiveIntensity={0.9} />
          </mesh>
        </group>
      ))}

      {/* Animated 2-Car Aerodynamic Futuristic Metro Train with Sliding Platform Doors */}
      <group ref={trainRef} position={[metroCorridorX, 6.65, 72]}>
        {[-7.2, 7.2].map((carZ, ci) => (
          <group key={`mcar_${ci}`} position={[0, 0, carZ]}>
            <mesh castShadow>
              <boxGeometry args={[2.65, 1.95, 12.6]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.22} metalness={0.78} />
            </mesh>
            <mesh position={[0, -0.35, 0]}>
              <boxGeometry args={[2.69, 0.28, 12.4]} />
              <meshStandardMaterial color="#0284c7" emissive="#38bdf8" emissiveIntensity={1.2} />
            </mesh>
            <mesh position={[0, 0.28, 0]}>
              <boxGeometry args={[2.68, 0.72, 11.4]} />
              <meshStandardMaterial color="#0f172a" emissive="#38bdf8" emissiveIntensity={0.15} roughness={0.1} metalness={0.9} />
            </mesh>
            {/* Animated Sliding Doors */}
            {[0, 1].map((di) => (
              <mesh
                key={`mdoor_${ci}_${di}`}
                ref={(el) => {
                  doorRefs.current[ci * 2 + di] = el;
                }}
                position={[1.34, 0.05, carZ]}
              >
                <boxGeometry args={[0.08, 1.5, 1.1]} />
                <meshStandardMaterial color="#7dd3fc" emissive="#0284c7" emissiveIntensity={0.8} transparent opacity={0.85} />
              </mesh>
            ))}
            <mesh position={[0, 1.08, -2.5]}>
              <boxGeometry args={[1.6, 0.22, 3.2]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.5} roughness={0.4} />
            </mesh>
            <mesh position={[0, 1.08, 2.5]}>
              <boxGeometry args={[1.6, 0.22, 3.2]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.5} roughness={0.4} />
            </mesh>
            {[-4.2, 4.2].map((bz) => (
              <mesh key={`bogie_${bz}`} position={[0, -0.82, bz]}>
                <boxGeometry args={[2.1, 0.35, 2.0]} />
                <meshStandardMaterial color="#0f172a" roughness={0.8} />
              </mesh>
            ))}
          </group>
        ))}
        {/* Articulated Bellows Connector */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[2.25, 1.7, 1.8]} />
          <meshStandardMaterial color="#334155" roughness={0.85} />
        </mesh>
        {/* Sloped Front & Rear Nose Cones + Headlights */}
        <mesh position={[0, -0.1, 14.1]} rotation={[0.38, 0, 0]} castShadow>
          <boxGeometry args={[2.5, 1.75, 1.6]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.2} metalness={0.8} />
        </mesh>
        <mesh position={[0, -0.45, 14.9]}>
          <boxGeometry args={[1.8, 0.22, 0.12]} />
          <meshBasicMaterial color="#fef08a" />
        </mesh>
        <mesh position={[0, -0.1, -14.1]} rotation={[-0.38, 0, 0]} castShadow>
          <boxGeometry args={[2.5, 1.75, 1.6]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.2} metalness={0.8} />
        </mesh>
        <mesh position={[0, -0.45, -14.9]}>
          <boxGeometry args={[1.8, 0.22, 0.12]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
      </group>
    </group>
  );
}

function FuturisticDistrictBeacons3D() {
  return (
    <group>
      {FUTURISTIC_CHENNAI_DISTRICTS.map((d) => (
        <group key={d.id} position={[d.center[0], 0, d.center[2]]}>
          <mesh position={[0, 12, 0]}>
            <torusGeometry args={[2.2, 0.12, 8, 24]} />
            <meshStandardMaterial color={d.accentHex} emissive={d.accentHex} emissiveIntensity={1.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function ChennaiAirportAndPort3D() {
  const planeRef = useRef<THREE.Group>(null);
  const craneRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (planeRef.current) {
      const cycle = (t * 0.12) % 1;
      const z = -90 + cycle * 220;
      const lift = cycle > 0.65 ? Math.pow((cycle - 0.65) / 0.35, 1.6) * 26 : 0;
      planeRef.current.position.set(CHENNAI_AIRPORT_POS[0] - 18, 1.4 + lift, CHENNAI_AIRPORT_POS[2] + z);
      planeRef.current.rotation.x = cycle > 0.65 ? -0.18 : 0;
    }
    if (craneRef.current) {
      craneRef.current.rotation.y = Math.sin(t * 0.45) * 0.35;
    }
  });

  return (
    <group>
      {/* Phase 006: Chennai International Airport Terminal & Runway */}
      <group position={CHENNAI_AIRPORT_POS}>
        <mesh position={[0, 4.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[28, 9, 18]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.35} metalness={0.4} />
        </mesh>
        <mesh position={[0, 5.2, 9.1]}>
          <boxGeometry args={[24, 5.5, 0.25]} />
          <meshStandardMaterial color="#38bdf8" transparent opacity={0.55} metalness={0.75} roughness={0.1} />
        </mesh>
        {/* Runway */}
        <mesh position={[-18, 0.04, 15]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[14, 180]} />
          <meshStandardMaterial color="#1e293b" roughness={0.85} />
        </mesh>
        <mesh position={[-18, 0.06, 15]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.5, 165]} />
          <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={0.6} />
        </mesh>
      </group>
      {/* Animated Takeoff Jet */}
      <group ref={planeRef} position={[CHENNAI_AIRPORT_POS[0] - 18, 1.4, CHENNAI_AIRPORT_POS[2]]}>
        <mesh castShadow>
          <cylinderGeometry args={[1.1, 1.1, 11, 12]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.6} roughness={0.25} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <boxGeometry args={[10.5, 0.22, 2.2]} />
          <meshStandardMaterial color="#0284c7" metalness={0.5} roughness={0.3} />
        </mesh>
      </group>

      {/* Phase 007: Chennai Cargo Port, Gantry Crane & Containers */}
      <group position={CHENNAI_PORT_POS}>
        <mesh position={[0, 0.3, 0]} receiveShadow>
          <boxGeometry args={[32, 0.6, 56]} />
          <meshStandardMaterial color="#475569" roughness={0.8} />
        </mesh>
        {/* Shipping Containers */}
        {[
          [-6, 1.6, -12, "#0ea5e9"],
          [-6, 1.6, -4, "#f59e0b"],
          [-2, 1.6, -8, "#22c55e"],
          [-6, 4.0, -8, "#ef4444"],
        ].map(([cx, cy, cz, col], i) => (
          <mesh key={`cnt_${i}`} position={[cx as number, cy as number, cz as number]} castShadow>
            <boxGeometry args={[3.2, 2.4, 6.8]} />
            <meshStandardMaterial color={col as string} roughness={0.5} metalness={0.3} />
          </mesh>
        ))}
        {/* Animated Gantry Crane */}
        <group ref={craneRef} position={[4, 0, 6]}>
          <mesh position={[0, 7, 0]} castShadow>
            <boxGeometry args={[1.6, 14, 1.6]} />
            <meshStandardMaterial color="#eab308" roughness={0.45} metalness={0.4} />
          </mesh>
          <mesh position={[4, 13.5, 0]} castShadow>
            <boxGeometry args={[12, 1.1, 1.4]} />
            <meshStandardMaterial color="#facc15" roughness={0.45} metalness={0.4} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function HolographicAdBoards3D() {
  const groupRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const pulse = 1.15 + Math.sin(clock.getElapsedTime() * 2.4) * 0.35;
    groupRef.current.children.forEach((child) => {
      const screen = child.getObjectByName("holo_screen") as THREE.Mesh | undefined;
      if (screen && screen.material instanceof THREE.MeshStandardMaterial) {
        screen.material.emissiveIntensity = pulse;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {HOLOGRAPHIC_ADS.map((ad) => (
        <group key={ad.id} position={ad.pos} rotation={[0, ad.rotY, 0]}>
          <mesh position={[0, -3.6, 0]}>
            <cylinderGeometry args={[0.22, 0.28, 7.2, 8]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh name="holo_screen">
            <boxGeometry args={[6.4, 2.8, 0.16]} />
            <meshStandardMaterial
              color={ad.colorHex}
              emissive={ad.colorHex}
              emissiveIntensity={1.2}
              transparent
              opacity={0.78}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function CivicAndFestivals3D({
  constructionStages,
}: {
  constructionStages?: Record<string, ConstructionStage>;
}) {
  const ambRef = useRef<THREE.Group>(null);
  const redLightRef = useRef<THREE.Mesh>(null);
  const blueLightRef = useRef<THREE.Mesh>(null);
  const craneBoomRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ambRef.current) {
      const z = -220 + ((t * 11) % 340);
      ambRef.current.position.set(4.5, 0, z);
    }
    const blink = Math.sin(t * 14) > 0;
    if (redLightRef.current && redLightRef.current.material instanceof THREE.MeshStandardMaterial) {
      redLightRef.current.material.emissiveIntensity = blink ? 2.8 : 0.2;
    }
    if (blueLightRef.current && blueLightRef.current.material instanceof THREE.MeshStandardMaterial) {
      blueLightRef.current.material.emissiveIntensity = !blink ? 2.8 : 0.2;
    }
    if (craneBoomRef.current) {
      craneBoomRef.current.rotation.y = Math.sin(t * 0.35) * 0.55;
    }
  });

  return (
    <group>
      {/* Phase 022: Authored PBR Emergency Ambulance Unit with Alternating Lightbar */}
      <group ref={ambRef} position={[4.5, 0, -100]}>
        <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.1, 1.5, 4.6]} />
          <meshPhysicalMaterial color="#f8fafc" roughness={0.22} metalness={0.15} clearcoat={0.75} clearcoatRoughness={0.15} />
        </mesh>
        <mesh position={[0, 1.05, 0.1]}>
          <boxGeometry args={[2.14, 0.28, 4.2]} />
          <meshStandardMaterial color="#dc2626" roughness={0.35} />
        </mesh>
        <mesh ref={redLightRef} position={[-0.45, 1.92, 1.1]}>
          <boxGeometry args={[0.42, 0.18, 0.32]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2.5} />
        </mesh>
        <mesh ref={blueLightRef} position={[0.45, 1.92, 1.1]}>
          <boxGeometry args={[0.42, 0.18, 0.32]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={2.5} />
        </mesh>
      </group>

      {/* Phase 023: Evolving 3-Stage Construction Sites */}
      {CONSTRUCTION_SITES.map((site, idx) => {
        const stage = constructionStages?.[site.id] ?? 1;
        return (
          <group key={site.id} position={site.pos}>
            <mesh position={[0, 0.35, 0]} receiveShadow castShadow>
              <boxGeometry args={[14, 0.7, 14]} />
              <meshStandardMaterial color="#64748b" roughness={0.88} metalness={0.1} />
            </mesh>
            {stage >= 2 && (
              <group>
                <mesh position={[0, 7.5, 0]} castShadow>
                  <boxGeometry args={[9.5, 14, 9.5]} />
                  <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.72} wireframe />
                </mesh>
                <group ref={idx === 0 ? craneBoomRef : undefined} position={[5.5, 15.5, 5.5]}>
                  <mesh position={[0, -7, 0]} castShadow>
                    <boxGeometry args={[0.9, 15, 0.9]} />
                    <meshStandardMaterial color="#eab308" roughness={0.4} metalness={0.45} />
                  </mesh>
                  <mesh position={[-3.5, 0.5, 0]} castShadow>
                    <boxGeometry args={[11, 0.7, 0.8]} />
                    <meshStandardMaterial color="#facc15" roughness={0.4} metalness={0.45} />
                  </mesh>
                </group>
              </group>
            )}
            {stage >= 3 && (
              <group>
                <mesh position={[0, 10.5, 0]} castShadow receiveShadow>
                  <boxGeometry args={[10.4, 20, 10.4]} />
                  <meshPhysicalMaterial
                    color="#0ea5e9"
                    roughness={0.08}
                    metalness={0.35}
                    clearcoat={1.0}
                    transparent
                    opacity={0.82}
                  />
                </mesh>
                <mesh position={[0, 21.0, 0]}>
                  <cylinderGeometry args={[3.5, 4.2, 0.8, 16]} />
                  <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={1.1} />
                </mesh>
              </group>
            )}
          </group>
        );
      })}

      {/* Phase 024: Underground Tunnel Portals */}
      {UNDERGROUND_TUNNEL_PORTALS.map((tun) => (
        <group key={tun.id} position={tun.pos}>
          <mesh position={[0, 2.0, 0]} castShadow>
            <torusGeometry args={[2.2, 0.42, 10, 20, Math.PI]} />
            <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.2, -0.2]}>
            <circleGeometry args={[1.85, 20, 0, Math.PI]} />
            <meshStandardMaterial color="#0ea5e9" emissive="#38bdf8" emissiveIntensity={1.2} transparent opacity={0.65} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* Phase 025: Chennai Street Festivals & Craft Market Plazas */}
      {CHENNAI_STREET_FESTIVALS.map((fest) => (
        <group key={fest.id} position={fest.pos}>
          {[-4, 0, 4].map((ox, i) => (
            <group key={`st_${fest.id}_${i}`} position={[ox, 0, (i % 2) * 3 - 1.5]}>
              <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
                <boxGeometry args={[2.8, 0.9, 1.8]} />
                <meshStandardMaterial color="#78350f" roughness={0.82} />
              </mesh>
              <mesh position={[0, 2.45, 0]} castShadow>
                <coneGeometry args={[2.2, 0.9, 4]} />
                <meshStandardMaterial color={fest.accentHex} roughness={0.65} />
              </mesh>
              <mesh position={[0, 2.95, 0]}>
                <sphereGeometry args={[0.22, 10, 8]} />
                <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={1.8} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

function CityInfraAndFarms3D({ rainIntensity }: { rainIntensity: number }) {
  return (
    <group>
      {/* Phase 016: Rain-driven local flood water planes */}
      {rainIntensity > 0.15 &&
        FLOOD_DRAINAGE_ZONES.map((z) => (
          <mesh key={z.id} position={[z.pos[0], 0.05 + rainIntensity * 0.16, z.pos[2]]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[z.radiusM, 20]} />
            <meshStandardMaterial color="#0284c7" transparent opacity={0.48} roughness={0.1} metalness={0.6} />
          </mesh>
        ))}

      {/* Phase 018: City Electricity Substations */}
      {CITY_POWER_SUBSTATIONS.map((sub) => (
        <group key={sub.id} position={sub.pos}>
          <mesh position={[0, 1.8, 0]} castShadow>
            <boxGeometry args={[5.5, 3.6, 5.5]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[0, 4.1, 0]}>
            <cylinderGeometry args={[0.35, 0.35, 1.2, 10]} />
            <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={1.6} />
          </mesh>
        </group>
      ))}

      {/* Phase 020: Rooftop Vertical Farms */}
      {ROOFTOP_VERTICAL_FARMS.map((farm) => (
        <group key={farm.id} position={farm.pos}>
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[5.8, 0.45, 4.2]} />
            <meshStandardMaterial color="#15803d" roughness={0.75} />
          </mesh>
          <mesh position={[0, 1.1, 0]}>
            <boxGeometry args={[6.0, 1.5, 4.4]} />
            <meshStandardMaterial color="#38bdf8" transparent opacity={0.28} roughness={0.1} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function HospitalAndVaultBeacons3D() {
  return (
    <group>
      {/* Phase 011: Futuristic Hospital Emergency Helipad & Med-Beacon */}
      <group position={CHENNAI_HOSPITAL_POS}>
        <mesh position={[0, 0.08, 12]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.2, 4.1, 24]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.1} />
        </mesh>
        <mesh position={[0, 4.8, 8.2]}>
          <boxGeometry args={[2.2, 0.55, 0.25]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.4} />
        </mesh>
        <mesh position={[0, 4.8, 8.2]}>
          <boxGeometry args={[0.55, 2.2, 0.25]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.4} />
        </mesh>
      </group>

      {/* Phase 013: Hidden Underground Research Facility Hatch (Sub-Level B3) */}
      <group position={UNDERGROUND_VAULT_POS}>
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[3.4, 3.8, 0.28, 16]} />
          <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.4, 2.9, 24]} />
          <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={1.5} />
        </mesh>
      </group>
    </group>
  );
}

function CityServiceRobots3D() {
  const refs = useRef<Array<THREE.Group | null>>([]);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    CITY_SERVICE_ROBOTS.forEach((bot, idx) => {
      const g = refs.current[idx];
      if (!g) return;
      const angle = t * bot.speed * 0.22 + idx * 1.4;
      const x = bot.patrolCenter[0] + Math.cos(angle) * bot.patrolRadius;
      const z = bot.patrolCenter[1] + Math.sin(angle) * bot.patrolRadius;
      g.position.set(x, 0.55 + Math.sin(t * 4 + idx) * 0.04, z);
      g.rotation.y = -angle;
    });
  });

  return (
    <group>
      {CITY_SERVICE_ROBOTS.map((bot, idx) => (
        <group
          key={bot.id}
          ref={(el) => {
            refs.current[idx] = el;
          }}
          position={[bot.patrolCenter[0], 0.55, bot.patrolCenter[1]]}
        >
          <mesh castShadow>
            <cylinderGeometry args={[0.42, 0.48, 0.85, 12]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.6} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.52, 0]}>
            <sphereGeometry args={[0.32, 12, 10]} />
            <meshStandardMaterial color={bot.colorHex} emissive={bot.colorHex} emissiveIntensity={1.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function AutonomousTaxi3D({ taxi }: { taxi: AutonomousTaxiState | null | undefined }) {
  const { camera } = useThree();
  const posVec = useRef(new THREE.Vector3(16, 0, 96));
  const wheelSpinRef = useRef(0);
  useFrame((_, delta) => {
    if (!taxi || taxi.status !== "en_route") return;
    const dt = Math.min(delta, 0.05);
    wheelSpinRef.current += (18 / 0.36) * dt;
    posVec.current.set(taxi.posX, 4.2, taxi.posZ + 9.5);
    camera.position.lerp(posVec.current, 1 - Math.exp(-7 * dt));
    camera.lookAt(taxi.posX, 1.2, taxi.posZ);
  });
  if (!taxi || taxi.status !== "en_route") return null;
  const yaw = Math.atan2(taxi.targetX - taxi.posX, taxi.targetZ - taxi.posZ);
  return (
    <group position={[taxi.posX, 0, taxi.posZ]} rotation={[0, yaw, 0]}>
      <Suspense fallback={null}>
        <NormalizedVehicleMesh file="ec4_tesla.glb" wheelSpinRef={wheelSpinRef} headlightsOn />
      </Suspense>
      <mesh position={[0, 1.65, 0]}>
        <boxGeometry args={[0.9, 0.22, 0.44]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={1.8} />
      </mesh>
    </group>
  );
}

function OutdoorPedestrianRunner({
  def,
  hour,
  rainIntensity,
  playerPosRef,
  peerPositionsRef,
  onGreet,
}: {
  def: OutdoorPedestrianDef;
  hour: number;
  rainIntensity: number;
  playerPosRef?: React.MutableRefObject<THREE.Vector3>;
  peerPositionsRef?: React.MutableRefObject<Array<{ id: string; x: number; z: number }>>;
  onGreet?: (speaker: string, greeting: string) => void;
}) {
  const gltf = useGLTF(getAssetPath(def.modelPath));
  const { clone, norm, limbs } = useMemo(() => {
    const c = cloneSkinned(gltf.scene);
    let m: THREE.AnimationMixer | null = null;
    if (gltf.animations && gltf.animations.length > 0) {
      m = new THREE.AnimationMixer(c);
      const walkClip =
        gltf.animations.find((a) => /walk|run|stride|move/i.test(a.name)) ?? gltf.animations[0];
      if (walkClip) {
        m.clipAction(walkClip).play();
        m.update(0.05);
      }
    }
    const desiredH = /chibi|kaelen|boy|student/i.test(def.modelPath + def.role) ? 1.46 : 1.68;
    const n = computeHumanRigNormalization(c, desiredH);
    const l = collectProceduralHumanLimbs(c);
    m?.stopAllAction();
    return { clone: c, norm: n, limbs: l };
  }, [gltf.scene, gltf.animations, def.modelPath, def.role]);

  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionRef = useRef<THREE.AnimationAction | null>(null);

  useEffect(() => {
    if (!gltf.animations || gltf.animations.length === 0) return;
    const mixer = new THREE.AnimationMixer(clone);
    mixerRef.current = mixer;
    const walkClip =
      gltf.animations.find((a) => /walk|run|stride|move/i.test(a.name)) ?? gltf.animations[0];
    if (walkClip) {
      const act = mixer.clipAction(walkClip);
      act.play();
      actionRef.current = act;
    }
    return () => {
      mixer.stopAllAction();
      mixerRef.current = null;
      actionRef.current = null;
    };
  }, [clone, gltf.animations]);

  const groupRef = useRef<THREE.Group>(null);
  const wpRef = useRef(0);
  const posRef = useRef(new THREE.Vector3(def.waypoints[0].x, 0, def.waypoints[0].z));
  const yawRef = useRef(0);
  const dwellRef = useRef(0);
  const stuckRef = useRef(0);
  const stateRef = useRef<NpcBehaviorState>("walking");
  const frameCountRef = useRef(0);
  const lastGreetRef = useRef(-999);

  const visible = useMemo(() => {
    const density = getScheduleDensityMultiplier(def.locationType, hour, rainIntensity);
    return density > 0.2;
  }, [def.locationType, hour, rainIntensity]);

  useFrame(({ clock }, delta) => {
    if (!visible || !groupRef.current || def.waypoints.length < 2) return;
    frameCountRef.current += 1;
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    const distToPlayer = playerPosRef
      ? Math.hypot(playerPosRef.current.x - posRef.current.x, playerPosRef.current.z - posRef.current.z)
      : 0;
    if (!shouldUpdateNpcFrame(distToPlayer, frameCountRef.current, 45)) {
      return;
    }

    // Check crosswalk safety
    let stoppedForSignal = false;
    if (def.crossingIntersectionId && def.crossingAxis) {
      const intr = CHENNAI_TRAFFIC_INTERSECTIONS.find((i) => i.id === def.crossingIntersectionId);
      const nearCenter = Math.abs(posRef.current.x) > 7.5 && Math.abs(posRef.current.x) < 10.5;
      if (intr && nearCenter && !canPedestrianCrossSafely(intr, def.crossingAxis, t)) {
        stoppedForSignal = true;
      }
    }

    const ai = stepLivingNpcAgent({
      id: def.id,
      x: posRef.current.x,
      z: posRef.current.z,
      yaw: yawRef.current,
      wpIndex: wpRef.current,
      dwellTimer: dwellRef.current,
      stuckTimer: stuckRef.current,
      state: stateRef.current,
      waypoints: def.waypoints,
      baseSpeed: def.speed,
      locationType: def.locationType,
      hour,
      rainIntensity,
      dt,
      elapsedSec: t,
      playerPos: playerPosRef ? { x: playerPosRef.current.x, z: playerPosRef.current.z } : null,
      peerPositions: peerPositionsRef?.current,
      obstacles: CHENNAI_STATIC_COLLIDERS,
      stoppedForSignal,
    });

    posRef.current.x = ai.x;
    posRef.current.z = ai.z;
    yawRef.current = ai.yaw;
    wpRef.current = ai.wpIndex;
    dwellRef.current = ai.dwellTimer;
    stuckRef.current = ai.stuckTimer;
    stateRef.current = ai.state;
    groupRef.current.rotation.y = ai.yaw;

    if (peerPositionsRef) {
      const existing = peerPositionsRef.current.find((p) => p.id === def.id);
      if (existing) {
        existing.x = ai.x;
        existing.z = ai.z;
      } else {
        peerPositionsRef.current.push({ id: def.id, x: ai.x, z: ai.z });
      }
    }

    if (ai.isGreetingPlayer && onGreet && t - lastGreetRef.current > 22) {
      lastGreetRef.current = t;
      onGreet(def.name, def.greeting);
    }

    if (actionRef.current) {
      actionRef.current.timeScale = ai.isMoving ? THREE.MathUtils.clamp(ai.speedNow / 1.15, 0.75, 1.55) : 0;
    }
    if (mixerRef.current) mixerRef.current.update(dt);

    // Procedural walking, talking, sitting & breathing fallback for non-animated pedestrian GLBs
    if (!gltf.animations || gltf.animations.length === 0) {
      const swing = ai.isMoving ? Math.sin(t * 6.2 * Math.max(0.8, ai.speedNow)) * 0.4 : 0;
      const talkArm = ai.state === "talking" || ai.state === "interacting" ? Math.sin(t * 4.5) * 0.22 : 0;
      if (limbs.leftArm && limbs.baseRotations.has(limbs.leftArm)) {
        limbs.leftArm.rotation.x = limbs.baseRotations.get(limbs.leftArm)!.x + swing + talkArm;
      }
      if (limbs.rightArm && limbs.baseRotations.has(limbs.rightArm)) {
        limbs.rightArm.rotation.x = limbs.baseRotations.get(limbs.rightArm)!.x - swing - talkArm * 0.7;
      }
      if (limbs.leftLeg && limbs.baseRotations.has(limbs.leftLeg)) {
        limbs.leftLeg.rotation.x = limbs.baseRotations.get(limbs.leftLeg)!.x - swing * 0.9;
      }
      if (limbs.rightLeg && limbs.baseRotations.has(limbs.rightLeg)) {
        limbs.rightLeg.rotation.x = limbs.baseRotations.get(limbs.rightLeg)!.x + swing * 0.9;
      }
      if (limbs.head && limbs.baseRotations.has(limbs.head)) {
        limbs.head.rotation.y =
          limbs.baseRotations.get(limbs.head)!.y +
          Math.sin(t * 1.8) * (ai.isGreetingPlayer || ai.state === "talking" ? 0.24 : 0.08);
      }
      if (limbs.spine && limbs.baseRotations.has(limbs.spine)) {
        limbs.spine.rotation.x =
          limbs.baseRotations.get(limbs.spine)!.x + Math.sin(t * 2.2) * 0.025;
      }
    }

    const groundBase = getSidewalkElevation(posRef.current.x, posRef.current.z);
    groupRef.current.position.set(posRef.current.x, groundBase, posRef.current.z);
  });

  if (!visible) return null;
  return (
    <group ref={groupRef} position={[def.waypoints[0].x, 0.06, def.waypoints[0].z]}>
      <group
        position={[0, norm.groundOffsetY, 0]}
        rotation={[norm.rotX, 0, norm.rotZ]}
        scale={norm.scale}
      >
        <primitive object={clone} />
      </group>
    </group>
  );
}

function PhysicalResourceSitePad({
  site,
  collected,
  partial = false,
  inRange = false,
  isTarget,
}: {
  site: ResourceSiteDef;
  collected: boolean;
  partial?: boolean;
  inRange?: boolean;
  isTarget: boolean;
}) {
  const rotorRef = useRef<THREE.Mesh>(null);
  const beamRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (rotorRef.current) {
      rotorRef.current.rotation.y = t * (inRange ? 3.2 : 1.6);
      rotorRef.current.position.y = 2.8 + Math.sin(t * (inRange ? 4.2 : 2.5)) * 0.25;
    }
    if (beamRef.current) {
      const mat = beamRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.2 + Math.sin(t * 5) * 0.1;
    }
  });
  const padColor = collected
    ? "#22c55e"
    : partial
      ? "#f59e0b"
      : inRange
        ? "#facc15"
        : isTarget
          ? "#38bdf8"
          : "#94a3b8";
  return (
    <group position={[site.x, 0, site.z]}>
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[9.5, 0.12, 7.5]} />
        <meshStandardMaterial color="#1e293b" roughness={0.65} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.4, 3.9, 28]} />
        <meshBasicMaterial color={padColor} side={THREE.DoubleSide} />
      </mesh>
      {inRange && !collected && (
        <mesh ref={beamRef} position={[0, 1.8, 0]}>
          <cylinderGeometry args={[3.4, 3.7, 3.4, 24, 1, true]} />
          <meshBasicMaterial color={padColor} transparent opacity={0.22} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
      <mesh position={[-2.4, 0.68, -1.2]} castShadow>
        <boxGeometry args={[1.4, 1.15, 1.4]} />
        <meshStandardMaterial color={collected ? "#166534" : partial ? "#ea580c" : "#d97706"} roughness={0.45} metalness={0.35} />
      </mesh>
      <mesh position={[-0.7, 0.58, -1.5]} castShadow>
        <boxGeometry args={[1.15, 0.95, 1.15]} />
        <meshStandardMaterial color={collected ? "#15803d" : "#0284c7"} roughness={0.4} metalness={0.45} />
      </mesh>
      <mesh position={[2.3, 0.78, 1.2]} castShadow>
        <cylinderGeometry args={[0.52, 0.58, 1.35, 12]} />
        <meshStandardMaterial color="#475569" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh ref={rotorRef} position={[0, 2.8, 0]}>
        <octahedronGeometry args={[0.62, 0]} />
        <meshStandardMaterial color={padColor} emissive={padColor} emissiveIntensity={inRange ? 2.2 : 1.5} />
      </mesh>
    </group>
  );
}

const _earthMoveVec = new THREE.Vector3();
const _earthUpAxis = new THREE.Vector3(0, 1, 0);
const _earthCamTarget = new THREE.Vector3();

function EarthAdaptiveQualityMonitor({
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
    if (samplesRef.current.length > 45) samplesRef.current.shift();
    accRef.current += delta;
    if (accRef.current < 1.0 || samplesRef.current.length < 15) return;
    accRef.current = 0;

    const sum = samplesRef.current.reduce((a, b) => a + b, 0);
    const avgMs = sum / samplesRef.current.length;
    const fps = avgMs > 0 ? Math.min(120, Math.round(1000 / avgMs)) : 60;
    const lowTarget = isCompact ? 32 : 46;
    const highTarget = isCompact ? 50 : 56;
    if (fps < lowTarget && dprRef.current > minDpr) {
      dprRef.current = Math.max(minDpr, +(dprRef.current - 0.1).toFixed(2));
      gl.setPixelRatio(dprRef.current);
    } else if (fps > highTarget && dprRef.current < maxDpr) {
      dprRef.current = Math.min(maxDpr, +(dprRef.current + 0.05).toFixed(2));
      gl.setPixelRatio(dprRef.current);
    }
  });

  return null;
}

function EarthCityWorld({
  touchMove,
  touchJump,
  touchSprint = false,
  activeStep,
  loshFollowing,
  crawlActive,
  rideActive,
  climbTrigger,
  debugColliders,
  simHour = 8.5,
  rainIntensity = 0,
  cloudCover = 0.08,
  roadWetness = 0,
  puddleAlpha = 0,
  lightningFlash = 0,
  weatherQuality = "high",
  remotePlayers = [],
  syncedBus = null,
  aboardBus = false,
  drivingBus = false,
  taxiState = null,
  teleportTarget = null,
  constructionStages,
  activeBeacon = null,
  cameraPrefs = DEFAULT_EXTENDED_CAMERA_PREFS,
  cameraResetTick = 0,
  walkSpeedMult = 1.0,
  paused = false,
  initialPos,
  collectedSiteIds = [],
  siteCollectedCounts = {},
  onPosUpdate,
  onNearBuilding,
  onNearResourceSite,
  onPedestrianGreet,
  onStreamUpdate,
  onReachObjective,
}: {
  touchMove: { x: number; z: number };
  touchJump: boolean;
  touchSprint?: boolean;
  activeStep: number;
  loshFollowing: boolean;
  crawlActive: boolean;
  rideActive: boolean;
  climbTrigger: number;
  debugColliders: boolean;
  simHour?: number;
  rainIntensity?: number;
  cloudCover?: number;
  roadWetness?: number;
  puddleAlpha?: number;
  lightningFlash?: number;
  weatherQuality?: EffectQuality;
  remotePlayers?: RemotePlayerState[];
  syncedBus?: { z: number; dir: 1 | -1; speed: number; currentStopName?: string | null } | null;
  aboardBus?: boolean;
  drivingBus?: boolean;
  taxiState?: AutonomousTaxiState | null;
  teleportTarget?: { pos: [number, number]; seq: number } | null;
  constructionStages?: Record<string, ConstructionStage>;
  activeBeacon?: { x: number; z: number; color: string } | null;
  cameraPrefs?: ExtendedCameraPrefs;
  cameraResetTick?: number;
  walkSpeedMult?: number;
  paused?: boolean;
  initialPos: [number, number];
  collectedSiteIds?: string[];
  siteCollectedCounts?: Record<string, number>;
  onPosUpdate: (x: number, z: number, rotY?: number) => void;
  onNearBuilding: (b: EarthBuildingDef | null) => void;
  onNearResourceSite?: (site: ResourceSiteDef | null) => void;
  onPedestrianGreet?: (speaker: string, greeting: string) => void;
  onStreamUpdate: (districts: string[]) => void;
  onReachObjective: (step: number) => void;
}) {
  const peerPositionsRef = useRef<Array<{ id: string; x: number; z: number }>>([]);
  const lighting = useMemo(
    () => computeDayNightLighting(simHour, rainIntensity, cloudCover, lightningFlash),
    [simHour, rainIntensity, cloudCover, lightningFlash]
  );
  const roadMat = useMemo(() => computeRoadMaterialParams(roadWetness), [roadWetness]);
  const qualityRank: Record<EffectQuality, number> = { low: 0, medium: 1, high: 2 };
  const { camera, gl } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const playerRef = useRef<THREE.Group>(null);
  const posRef = useRef(new THREE.Vector3(initialPos[0], 0, initialPos[1]));
  const velYRef = useRef(0);
  const rotYRef = useRef(Math.PI);
  const steerRef = useRef(0);
  const driveSpeedRef = useRef(0);
  const lastNearSiteId = useRef<string | null>(null);
  const tnExp = useMemo(() => REGIONAL_EXPEDITIONS_36.find((e) => e.regionId === "tn"), []);
  const syncRef = useRef(0);
  const beaconRef = useRef<THREE.Mesh>(null);
  const gridRef = useRef(new SpatialColliderGrid(24));
  const [streamedDistricts, setStreamedDistricts] = React.useState<string[]>(() =>
    computeStreamedDistricts(initialPos[0], initialPos[1], [], "adyar")
  );
  const streamedSet = useMemo(() => new Set(streamedDistricts), [streamedDistricts]);

  useEffect(() => {
    if (!teleportTarget) return;
    posRef.current.set(teleportTarget.pos[0], 0, teleportTarget.pos[1]);
    velYRef.current = 0;
    onPosUpdateRef.current(teleportTarget.pos[0], teleportTarget.pos[1], rotYRef.current);
  }, [teleportTarget]);

  useEffect(() => {
    const grid = gridRef.current;
    for (const col of CHENNAI_STATIC_COLLIDERS) {
      if (streamedSet.has(col.districtId)) {
        grid.register(col);
      } else {
        grid.unregister(col.id);
      }
    }
    onStreamUpdate(streamedDistricts);
  }, [streamedDistricts, streamedSet, onStreamUpdate]);
  const camYaw = useRef(0);
  const camPitch = useRef(0.32);
  const targetZoom = useRef(9.2);
  const currentZoom = useRef(9.2);
  const isDragging = useRef(false);
  const camPrefsRef = useRef(cameraPrefs);
  camPrefsRef.current = cameraPrefs;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const walkMultRef = useRef(walkSpeedMult);
  walkMultRef.current = walkSpeedMult;
  const onPosUpdateRef = useRef(onPosUpdate);
  onPosUpdateRef.current = onPosUpdate;
  const lastCamDatasetRef = useRef({ yaw: 999, pitch: 999 });

  useEffect(() => {
    if (cameraResetTick > 0) {
      camYaw.current = 0;
      camPitch.current = 0.32;
      targetZoom.current = camPrefsRef.current.distance;
    }
  }, [cameraResetTick]);

  useEffect(() => {
    targetZoom.current = cameraPrefs.distance;
  }, [cameraPrefs.distance]);

  useEffect(() => {
    if (!teleportTarget) return;
    posRef.current.set(teleportTarget.pos[0], 0, teleportTarget.pos[1]);
    velYRef.current = 0;
    onPosUpdateRef.current(teleportTarget.pos[0], teleportTarget.pos[1], rotYRef.current);
  }, [teleportTarget]);
  const lastMouse = useRef({ x: 0, y: 0 });
  const pinchDist = useRef<number | null>(null);
  const isMovingRef = useRef(false);
  const isSprintingRef = useRef(false);
  const isJumpingRef = useRef(false);
  const [animMoving, setAnimMoving] = React.useState(false);
  const [animSprinting, setAnimSprinting] = React.useState(false);
  const [animJumping, setAnimJumping] = React.useState(false);
  const roofFloorY = useRef(0);
  const lastNearId = useRef<string | null>(null);
  const pinchStartZoom = useRef(9.2);
  const rexSurfaceRef = useRef<SurfaceMaterial13AB>("asphalt");

  const grassTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#355e3b";
      ctx.fillRect(0, 0, 256, 256);
      const shades = ["#3d6a43", "#2d5233", "#46754b", "#507d52", "#29482d"];
      let seed = 1337;
      for (let i = 0; i < 3200; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const x = seed % 256;
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const y = seed % 256;
        ctx.fillStyle = shades[i % shades.length];
        ctx.fillRect(x, y, 2, 3);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(140, 140);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  const palms = useMemo<[number, number][]>(
    () => [
      [-14, 62], [14, 62], [-14, 15], [14, 15],
      [-14, -44], [14, -44], [-14, -104], [14, -104],
      [-14, -165], [14, -165], [-92, -45], [-92, -75],
      [112, -45], [112, -75], [-112, -165], [112, -165],
    ],
    []
  );

  useEffect(() => {
    const down = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = true; };
    const up = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    const onPointerDown = (e: PointerEvent) => {
      if (pausedRef.current) return;
      if ((e.target as HTMLElement)?.tagName === "CANVAS" && e.button === 0) {
        isDragging.current = true;
        lastMouse.current = { x: e.clientX, y: e.clientY };
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging.current || pausedRef.current) return;
      const dx = e.clientX - lastMouse.current.x;
      const dy = e.clientY - lastMouse.current.y;
      lastMouse.current = { x: e.clientX, y: e.clientY };
      const cp = camPrefsRef.current;
      const sx = cp.sensitivity * (cp.invertX ? -1 : 1);
      const sy = cp.sensitivity * (cp.invertY ? -1 : 1);
      camYaw.current -= dx * 0.0075 * sx;
      camPitch.current = THREE.MathUtils.clamp(camPitch.current + dy * 0.0055 * sy, 0.06, 1.08);
    };
    const onPointerUp = () => { isDragging.current = false; };
    const onWheel = (e: WheelEvent) => {
      if (pausedRef.current || (e.target as HTMLElement)?.tagName !== "CANVAS") return;
      e.preventDefault();
      targetZoom.current = THREE.MathUtils.clamp(targetZoom.current + e.deltaY * 0.012, 4.2, 24.0);
    };
    const onTouchStart = (e: TouchEvent) => {
      if (pausedRef.current || (e.target as HTMLElement)?.tagName !== "CANVAS") return;
      if (e.touches.length === 2) {
        pinchDist.current = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        pinchStartZoom.current = targetZoom.current;
        isDragging.current = false;
      } else if (e.touches.length === 1) {
        isDragging.current = true;
        lastMouse.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (pausedRef.current) return;
      if (e.touches.length === 2 && pinchDist.current) {
        e.preventDefault();
        const cur = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        if (cur > 8) targetZoom.current = THREE.MathUtils.clamp(pinchStartZoom.current * (pinchDist.current / cur), 4.2, 24.0);
      } else if (e.touches.length === 1 && isDragging.current) {
        const dx = e.touches[0].clientX - lastMouse.current.x;
        const dy = e.touches[0].clientY - lastMouse.current.y;
        lastMouse.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        const cp = camPrefsRef.current;
        const sx = cp.sensitivity * (cp.invertX ? -1 : 1);
        const sy = cp.sensitivity * (cp.invertY ? -1 : 1);
        camYaw.current -= dx * 0.008 * sx;
        camPitch.current = THREE.MathUtils.clamp(camPitch.current + dy * 0.0055 * sy, 0.06, 1.08);
      }
    };
    const onTouchEnd = () => { isDragging.current = false; pinchDist.current = null; };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, []);

  const objective = EARTH_STORY_OBJECTIVES[Math.min(activeStep - 1, EARTH_STORY_OBJECTIVES.length - 1)];

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (pausedRef.current) return;
    const k = keys.current;
    let mx = touchMove.x;
    let mz = touchMove.z;
    if (k["w"] || k["arrowup"]) mz -= 1;
    if (k["s"] || k["arrowdown"]) mz += 1;
    if (k["a"] || k["arrowleft"]) mx -= 1;
    if (k["d"] || k["arrowright"]) mx += 1;

    const moving = Math.abs(mx) > 0.05 || Math.abs(mz) > 0.05;
    const sprinting = (Boolean(k["shift"]) || touchSprint) && !crawlActive;
    if (moving !== isMovingRef.current) {
      isMovingRef.current = moving;
      setAnimMoving(moving);
    }
    if (sprinting !== isSprintingRef.current) {
      isSprintingRef.current = sprinting;
      setAnimSprinting(sprinting);
    }
    const desiredSpeed = moving
      ? (rideActive ? 26.0 : crawlActive ? 4.8 : sprinting ? 18.0 : 10.5) * walkMultRef.current
      : 0;
    driveSpeedRef.current = THREE.MathUtils.lerp(
      driveSpeedRef.current,
      desiredSpeed,
      1 - Math.exp(-(rideActive ? 5.5 : 14) * dt)
    );
    const speed = rideActive ? driveSpeedRef.current : desiredSpeed;

    if (!aboardBus && !drivingBus && (moving || (rideActive && driveSpeedRef.current > 0.4))) {
      if (moving) {
        _earthMoveVec.set(mx, 0, mz).normalize().applyAxisAngle(_earthUpAxis, camYaw.current);
      } else {
        _earthMoveVec.set(Math.sin(rotYRef.current), 0, Math.cos(rotYRef.current));
      }
      const rawX = THREE.MathUtils.clamp(posRef.current.x + _earthMoveVec.x * speed * dt, -340, 340);
      const rawZ = THREE.MathUtils.clamp(posRef.current.z + _earthMoveVec.z * speed * dt, -480, 200);
      const resolved = resolveAxisSeparatedCollision(
        posRef.current.x,
        posRef.current.z,
        rawX,
        rawZ,
        rideActive ? 1.05 : 0.55,
        gridRef.current
      );
      posRef.current.x = resolved.x;
      posRef.current.z = resolved.z;
      const targetRot = Math.atan2(_earthMoveVec.x, _earthMoveVec.z);
      let diff = targetRot - rotYRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      steerRef.current = THREE.MathUtils.clamp(diff, -0.7, 0.7);
      rotYRef.current += diff * (1 - Math.exp(-(rideActive ? 6.5 : 14) * dt));
    } else {
      steerRef.current = THREE.MathUtils.lerp(steerRef.current, 0, 1 - Math.exp(-10 * dt));
    }

    cityAmbience.setDrivingHum(rideActive, THREE.MathUtils.clamp(driveSpeedRef.current / 26.0, 0, 1));

    // Detect proximity to Tamil Nadu 72-site physical extraction compounds
    if (tnExp && onNearResourceSite) {
      let nearS: ResourceSiteDef | null = null;
      for (const s of tnExp.sites) {
        if (
          !collectedSiteIds.includes(s.id) &&
          Math.hypot(posRef.current.x - s.x, posRef.current.z - s.z) <= EXTRACTION_INTERACTION_RADIUS_M
        ) {
          nearS = s;
          break;
        }
      }
      const sid = nearS?.id ?? null;
      if (sid !== lastNearSiteId.current) {
        lastNearSiteId.current = sid;
        onNearResourceSite(nearS);
      }
    }

    // Detect nearby enterable/climbable building
    let nearB: EarthBuildingDef | null = null;
    for (const b of EARTH_BUILDINGS) {
      if (Math.hypot(posRef.current.x - b.pos[0], posRef.current.z - b.pos[2]) < 16) {
        nearB = b;
        break;
      }
    }
    const nearId = nearB?.id ?? null;
    if (nearId !== lastNearId.current) {
      lastNearId.current = nearId;
      onNearBuilding(nearB);
    }
    if (nearB && (k["e"] || climbTrigger > 0)) {
      roofFloorY.current = nearB.roofHeight;
    } else if (!nearB && roofFloorY.current > 0) {
      roofFloorY.current = 0;
    }

    // UNIFIED PHASE 13W EARTH 1G GRAVITY + 0.15m RAISED SIDEWALK STEP-UP
    const sidewalkY = getSidewalkElevation(posRef.current.x, posRef.current.z);
    const floorY = Math.max(roofFloorY.current, sidewalkY);
    if (posRef.current.y >= floorY - 0.05) {
      const phys = stepVerticalPhysics({
        state: {
          y: posRef.current.y,
          vy: velYRef.current,
          grounded: posRef.current.y <= floorY + 0.05 && velYRef.current <= 0,
          airTime: 0,
          energy: 100,
        },
        env: "earth",
        floorY,
        dt,
        jumpPressed: Boolean(k[" "] || touchJump),
      });
      posRef.current.y = phys.next.y;
      velYRef.current = phys.next.vy;
    } else {
      posRef.current.y = THREE.MathUtils.lerp(posRef.current.y, floorY, 1 - Math.exp(-10 * dt));
    }
    const jumpingNow = posRef.current.y > 0.06;
    if (jumpingNow !== isJumpingRef.current) {
      if (jumpingNow) PHASE13Z_AUDIO.playJump("earth");
      else PHASE13Z_AUDIO.playLanding("earth", rexSurfaceRef.current);
      isJumpingRef.current = jumpingNow;
      setAnimJumping(jumpingNow);
    }
    rexSurfaceRef.current = resolveEarthSurfaceMaterial({
      x: posRef.current.x,
      z: posRef.current.z,
      sidewalkY,
      rainIntensity,
      isChennai: true,
    });

    if (playerRef.current) {
      playerRef.current.position.copy(posRef.current);
      playerRef.current.rotation.y = rotYRef.current;
    }

    if (!aboardBus && !drivingBus && taxiState?.status !== "en_route") {
      const cp = camPrefsRef.current;
      const driveZoomBoost = rideActive ? 2.4 : 0;
      currentZoom.current += (targetZoom.current + driveZoomBoost - currentZoom.current) * (1 - Math.exp(-7 * dt));
      const horiz = Math.cos(camPitch.current) * currentZoom.current;
      const desiredX = posRef.current.x + Math.sin(camYaw.current) * horiz;
      const desiredY = posRef.current.y + Math.sin(camPitch.current) * currentZoom.current + (cp.height - 2.6);
      const desiredZ = posRef.current.z + Math.cos(camYaw.current) * horiz;

      let finalX = desiredX;
      let finalY = desiredY;
      let finalZ = desiredZ;
      let obstructed = false;
      if (cp.collisionEnabled) {
        const res = resolveCameraCollision({
          originX: posRef.current.x,
          originY: posRef.current.y + 1.55,
          originZ: posRef.current.z,
          desiredX,
          desiredY,
          desiredZ,
          grid: gridRef.current,
        });
        finalX = res.x;
        finalY = res.y;
        finalZ = res.z;
        obstructed = res.obstructed;
      }
      const dampRate = obstructed ? 15 : getSmoothingRate(cp.smoothing, cp.followMode);
      _earthCamTarget.set(finalX, finalY, finalZ);
      camera.position.lerp(_earthCamTarget, 1 - Math.exp(-dampRate * dt));
      camera.lookAt(posRef.current.x, posRef.current.y + 1.35, posRef.current.z);
      if (
        Math.abs(lastCamDatasetRef.current.yaw - camYaw.current) > 0.015 ||
        Math.abs(lastCamDatasetRef.current.pitch - camPitch.current) > 0.015
      ) {
        lastCamDatasetRef.current.yaw = camYaw.current;
        lastCamDatasetRef.current.pitch = camPitch.current;
        gl.domElement.dataset.camYaw = camYaw.current.toFixed(3);
        gl.domElement.dataset.camPitch = camPitch.current.toFixed(3);
      }
    }

    if (beaconRef.current) {
      beaconRef.current.rotation.y += dt * 1.9;
      beaconRef.current.position.y = 3.6 + Math.sin(performance.now() * 0.004) * 0.4;
    }

    if (objective && Math.hypot(posRef.current.x - objective.pos[0], posRef.current.z - objective.pos[2]) < 7.5) {
      onReachObjective(objective.step);
    }

    syncRef.current += dt;
    if (syncRef.current > 0.2) {
      syncRef.current = 0;
      onPosUpdate(posRef.current.x, posRef.current.z, rotYRef.current);
      const nextStream = computeStreamedDistricts(
        posRef.current.x,
        posRef.current.z,
        streamedDistricts,
        activeStep >= 7 ? "research" : activeStep === 2 ? "school" : "adyar"
      );
      if (
        nextStream.length !== streamedDistricts.length ||
        nextStream.some((id, i) => id !== streamedDistricts[i])
      ) {
        setStreamedDistricts(nextStream);
      }
    }
  });

  const lightingPreset13z = useMemo(() => resolveEarthLightingPreset(simHour), [simHour]);
  const asphaltPbr = useMemo(() => getAsphaltPbrSet(1, 36), []);

  return (
    <group>
      {/* Dynamic Phase 13E/13Z Atmospheric Sky Dome, IBL, Fog, Sun/Moon Lighting & Night Stars */}
      <color attach="background" args={[lighting.skyColor]} />
      <fog attach="fog" args={[lighting.fogColor, lighting.fogNear, lighting.fogFar]} />
      <Phase13ZIbl intensity={lightingPreset13z.iblIntensity} exposure={lightingPreset13z.exposure} />
      <Phase13ZSkyDome presetId={lightingPreset13z.id} cloudCover={cloudCover} radius={580} />
      <Phase13ZDiagnostics sceneName="earth_chennai" />
      <ambientLight intensity={lighting.ambientIntensity} color={lighting.sunColor} />
      <hemisphereLight args={[lighting.hemiSkyColor, lighting.hemiGroundColor, 0.55]} />
      <directionalLight
        position={lighting.sunElevation >= 0 ? lighting.sunPos : lighting.moonPos}
        intensity={lighting.sunIntensity}
        color={lighting.sunColor}
        castShadow
      />
      <NightStarfield opacity={lighting.starOpacity} />
      <DynamicRainSystem playerPosRef={posRef} rainIntensity={rainIntensity} quality={weatherQuality} />
      <Phase13ZAmbientVfx mode="earth_motes" radius={110} height={14} color="#fef9c3" />

      {/* 1200m x 1200m Multi-Layer Procedural Biome Ground Shader (replaces flat tiled plane!) */}
      <Phase13ZBiomeTerrain
        archetype="urban_heritage"
        size={1200}
        wetness={roadWetness}
        presetId={lightingPreset13z.id}
      />
      <Phase13ZInstancedGrass
        archetype="urban_heritage"
        seed={404}
        radius={165}
        roadClearHalfWidth={12.5}
        windStrength={0.18 + rainIntensity * 0.16}
      />
      {/* Paved Concrete Compounds under Chennai Districts so buildings sit on real streets */}
      {[
        [24, 108, 42, 34],     // Adyar Home Compound
        [-25, 48, 36, 36],     // Adyar Chai & Cafe Plaza
        [-104, -52, 68, 64],   // City School Campus
        [0, -120, 74, 48],     // Mylapore Temple & Fountain Square
        [136, -58, 72, 76],    // T. Nagar Bazaar & Mall
        [-132, -180, 76, 84],  // Egmore Hospital & Civic Block
        [140, -180, 82, 92],   // Chennai Central Station & Metro
        [0, -335, 68, 52],     // Wildarion Research Park
      ].map(([cx, cz, w, d], i) => (
        <mesh key={`blk_${i}`} position={[cx, 0.012, cz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[w, d]} />
          <meshStandardMaterial color="#64748b" roughness={0.92} />
        </mesh>
      ))}

      {/* INDIAN METRO ARTERIAL ROAD GRID (Left-Side Traffic, Lane Lines, Zebra Crossings & Footpaths!) */}
      {/* Anna Salai / MG Road (Main N-S 4-Lane Highway, X=0, Z=-480..180) */}
      <mesh position={[0, 0.015, -150]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[21, 660]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.02, -150]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 660]} />
        <meshStandardMaterial
          map={asphaltPbr.map}
          roughnessMap={asphaltPbr.roughnessMap}
          bumpMap={asphaltPbr.bumpMap}
          bumpScale={0.025}
          color={roadMat.colorHex}
          roughness={roadMat.roughness}
          metalness={roadMat.metalness}
        />
      </mesh>
      {/* Outdoor Rain Puddles (strictly on roads & plazas, never inside buildings) */}
      {puddleAlpha > 0.04 &&
        CHENNAI_RAIN_PUDDLES.map((pd) => (
          <mesh key={pd.id} position={[pd.x, 0.027, pd.z]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[pd.radiusX, 18]} />
            <meshStandardMaterial
              color="#64748b"
              roughness={0.18}
              metalness={0.55}
              transparent
              opacity={puddleAlpha}
            />
          </mesh>
        ))}
      <mesh position={[0, 0.026, -150]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.45, 650]} />
        <meshBasicMaterial color="#facc15" />
      </mesh>
      {/* Dashed white lane markings & Zebra Crossings at major junctions */}
      {[-320, -180, -60, 75].map((jz) => (
        <group key={`zx_${jz}`} position={[0, 0.028, jz]}>
          {[-6, -3.5, -1, 1.5, 4, 6.5].map((zx) => (
            <mesh key={zx} position={[zx, 0, 9.5]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.1, 3.2]} />
              <meshBasicMaterial color="#f8fafc" />
            </mesh>
          ))}
        </group>
      ))}
      {/* Raised 0.15m Sidewalks / Footpaths along Anna Salai, School Rd & 5.5m Adyar Residential Lane */}
      {CHENNAI_SIDEWALK_ZONES.map((sw) => (
        <mesh
          key={sw.id}
          position={[(sw.minX + sw.maxX) * 0.5, sw.elevation * 0.5, (sw.minZ + sw.maxZ) * 0.5]}
          receiveShadow
        >
          <boxGeometry args={[sw.maxX - sw.minX, sw.elevation, sw.maxZ - sw.minZ]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.92} />
        </mesh>
      ))}
      {/* Realistic Phase 13AA Adyar Residential Lane (PBR asphalt, kerbs, drains, speed breakers, poles & sagging cables) */}
      <ChennaiAdyarStreetDetails
        roadWetness={roadWetness}
        streetlightsOn={lighting.streetlightsOn}
        windStrength={0.22 + rainIntensity * 0.85}
      />
      {/* Live Signal-Controlled Traffic Lights at Anna Salai Intersections */}
      {CHENNAI_TRAFFIC_INTERSECTIONS.map((intr) => (
        <TrafficSignalPole key={intr.id} def={intr} />
      ))}
      {/* South Ring Road (Z=75) */}
      <mesh position={[0, 0.02, 75]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[520, 14]} />
        <meshStandardMaterial color="#475569" roughness={0.85} />
      </mesh>
      {/* School & Market Road (Z=-60) */}
      <mesh position={[0, 0.02, -60]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[520, 14]} />
        <meshStandardMaterial color="#475569" roughness={0.85} />
      </mesh>
      {/* Hospital & Metro Avenue (Z=-180) */}
      <mesh position={[0, 0.02, -180]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[520, 14]} />
        <meshStandardMaterial color="#475569" roughness={0.85} />
      </mesh>
      {/* Wildarion Research Expressway (Z=-320) */}
      <mesh position={[0, 0.02, -320]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[360, 14]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </mesh>
      {/* East & West Ring Avenues (X=±130) */}
      <mesh position={[130, 0.02, -80]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 340]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </mesh>
      <mesh position={[-130, 0.02, -80]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 340]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </mesh>

      {/* Main Playable Protagonist: REX (hidden when aboard/driving City Bus) */}
      {!(aboardBus || drivingBus) && (
        <group ref={playerRef} position={[16, 0, 108]}>
          <Suspense fallback={null}>
            <RexHumanController
              isMoving={animMoving}
              isSprinting={animSprinting}
              isJumping={animJumping}
              isCrawling={crawlActive}
              isRiding={rideActive}
              loshInCar={activeStep >= 3 && loshFollowing}
              steerRef={steerRef}
              driveSpeedRef={driveSpeedRef}
              surfaceRef={rexSurfaceRef}
            />
          </Suspense>
        </group>
      )}

      {/* LOSH waits at City School until Rex meets & talks to her (Step >= 3), then follows or rides with Rex! */}
      {!(aboardBus || drivingBus) && (
        <LoshPartnerNpc hasJoinedRex={activeStep >= 3 && loshFollowing} isRiding={rideActive} rexPosRef={posRef} rexRotYRef={rotYRef} />
      )}

      {/* STREAMED CHENNAI DISTRICTS (Distance-based loading/unloading with hysteresis) */}
      {streamedSet.has("adyar") && (
        <group>
          {/* DISTRICT 1: ADYAR RESIDENTIAL (Rex's Home, Compound Wall, Chai Corner, 5.5m Lane) */}
          <group position={[26, 0, 110]}><Suspense fallback={null}><GlbModel file="ec4_villa.glb" scale={1} /></Suspense></group>
          <mesh position={[29, 0.9, 102]}><boxGeometry args={[10, 1.8, 0.45]} /><meshStandardMaterial color="#cbd5e1" roughness={0.9} /></mesh>
          <group position={[-32, 0, 108]}><Suspense fallback={null}><GlbModel file="in_house_old.glb" scale={1} /></Suspense></group>
          <group position={[-18, 0, 56]} rotation={[0, 1.57, 0]}><Suspense fallback={null}><GlbModel file="in_chai_corner.glb" scale={1} /></Suspense></group>
          <group position={[-28, 0, 40]}><Suspense fallback={null}><GlbModel file="ec2_coffee_shop.glb" scale={1} /></Suspense></group>
          <group position={[-22, 0, 44]}><Suspense fallback={null}><GlbModel file="ec4_cafe_table.glb" scale={1} /></Suspense></group>
          <group position={[28, 0, 42]}><Suspense fallback={null}><GlbModel file="ec3_apartments.glb" scale={1} /></Suspense></group>
          <group position={[22.4, 0, 98]} rotation={[0, Math.PI, 0]}><Suspense fallback={null}><GlbModel file="ec4_tesla.glb" scale={1} groundToZero /></Suspense></group>
          <group position={[-12, 0, -20]} rotation={[0, 1.57, 0]}><Suspense fallback={null}><GlbModel file="optimized/in_bus_stop.glb" scale={1} /></Suspense></group>
          <Phase13YAssetCluster environment="earth" zoneId="chennai_adyar" position={[-28, 0, 0]} maxItems={8} />
        </group>
      )}

      {streamedSet.has("school") && (
        <group>
          {/* DISTRICT 2: CITY SCHOOL & CAMPUS (Z=-60, X=-110 — Where Rex Meets LOSH!) */}
          <group position={[-118, 0, -34]}><Suspense fallback={null}><GlbModel file="ec5_school.glb" scale={1} /></Suspense></group>
          <mesh position={[-124, 0.9, -44]}><boxGeometry args={[12, 1.8, 0.45]} /><meshStandardMaterial color="#fef3c7" roughness={0.9} /></mesh>
          <group position={[-86, 0, -36]}><Suspense fallback={null}><GlbModel file="ec3_playground.glb" scale={1} /></Suspense></group>
          <group position={[-76, 0, -28]}><Suspense fallback={null}><GlbModel file="optimized/in_banyan_tree_lod.glb" scale={1} /></Suspense></group>
          <group position={[-90, 0, -50]}><Suspense fallback={null}><GlbModel file="optimized/in_bus_stop.glb" scale={1} /></Suspense></group>
          <group position={[-104, 0, -82]}><Suspense fallback={null}><GlbModel file="ec2_treadmill.glb" scale={1} /></Suspense></group>
          <WalkingGlbNpc file="ec4_jane_walk.glb" startPos={[-104, 0, -48]} patrolRadius={5} speed={0.95} />
          <WalkingGlbNpc file="ec3_chibi_walk.glb" startPos={[-96, 0, -68]} patrolRadius={4.5} speed={1.1} />
          <Phase13YAssetCluster environment="earth" zoneId="chennai_school" position={[-128, 0, -68]} maxItems={10} />
        </group>
      )}

      {streamedSet.has("mylapore") && (
        <group>
          {/* DISTRICT 3: MYLAPORE & LOVE FOUNTAIN PLAZA (Z=-120 — Temple cleanly set back on West Plaza, Fountain on East Plaza) */}
          <group position={[18, 0, -120]}>
            <Suspense fallback={null}><GlbModel file="ec_fountain.glb" scale={1} /></Suspense>
            <mesh position={[0, 3.8, 0]}>
              <torusGeometry args={[1.05, 0.14, 12, 24]} />
              <meshStandardMaterial color="#f43f5e" emissive="#f43f5e" emissiveIntensity={1.2} />
            </mesh>
          </group>
          <group position={[-46, 0, -122]} rotation={[0, 1.57, 0]}><Suspense fallback={null}><GlbModel file="in_temple.glb" scale={1} /></Suspense></group>
          <group position={[36, 0, -138]} rotation={[0, -1.57, 0]}><Suspense fallback={null}><GlbModel file="in_house_old.glb" scale={1} /></Suspense></group>
          <group position={[32, 0, -98]}><Suspense fallback={null}><GlbModel file="optimized/in_banyan_tree_lod.glb" scale={1} /></Suspense></group>
          {[[10, -112], [26, -112], [10, -128], [26, -128]].map(([x, z], i) => (
            <group key={`fb_${i}`} position={[x, 0, z]}><Suspense fallback={null}><GlbModel file="ec3_flower_bed.glb" scale={1} /></Suspense></group>
          ))}
          {[[11, -120], [25, -120]].map(([x, z], i) => (
            <group key={`bn_${i}`} position={[x, 0, z]} rotation={[0, i === 0 ? 1.57 : -1.57, 0]}>
              <Suspense fallback={null}><GlbModel file="ec_bench.glb" scale={1} /></Suspense>
            </group>
          ))}
          <Phase13YAssetCluster environment="earth" zoneId="chennai_mylapore" position={[48, 0, 0]} maxItems={8} />
        </group>
      )}

      {streamedSet.has("tnagar") && (
        <group>
          {/* DISTRICT 4: EAST COMMERCIAL MARKET & T. NAGAR BAZAAR (X=+130, Z=-60) */}
          <group position={[156, 0, -32]}><Suspense fallback={null}><GlbModel file="ec4_shopping_center.glb" scale={1} /></Suspense></group>
          <group position={[156, 0, -88]}><Suspense fallback={null}><GlbModel file="ec3_fast_food.glb" scale={1} /></Suspense></group>
          <group position={[114, 0, -52]}><Suspense fallback={null}><GlbModel file="optimized/in_food_cart.glb" scale={1} /></Suspense></group>
          <group position={[104, 0, -40]}><Suspense fallback={null}><GlbModel file="ec2_food_cart.glb" scale={1} /></Suspense></group>
          <group position={[104, 0, -80]}><Suspense fallback={null}><GlbModel file="ec3_ice_cream.glb" scale={1} /></Suspense></group>
          <group position={[164, 0, 24]}><Suspense fallback={null}><GlbModel file="ec4_gas_station.glb" scale={1} /></Suspense></group>
          <group position={[110, 0, -28]}><Suspense fallback={null}><GlbModel file="ec3_city_bldgs.glb" scale={1} /></Suspense></group>
          <Phase13YAssetCluster environment="earth" zoneId="chennai_tnagar" position={[136, 0, -58]} maxItems={12} />
        </group>
      )}

      {streamedSet.has("egmore") && (
        <group>
          {/* DISTRICT 5: WEST CIVIC, HOSPITAL & FIRE STATION (X=-130, Z=-180) */}
          <group position={[-158, 0, -150]}><Suspense fallback={null}><GlbModel file="ec3_hospital.glb" scale={1} /></Suspense></group>
          <group position={[-158, 0, -212]}><Suspense fallback={null}><GlbModel file="ec5_fire_station.glb" scale={1} /></Suspense></group>
          <group position={[-100, 0, -210]}><Suspense fallback={null}><GlbModel file="ec5_museum.glb" scale={1} /></Suspense></group>
          <group position={[-104, 0, -150]}><Suspense fallback={null}><GlbModel file="ec5_clock_tower.glb" scale={1} /></Suspense></group>
          <group position={[-142, 0, -168]}><Suspense fallback={null}><GlbModel file="ec5_ambulance.glb" scale={1} /></Suspense></group>
          <Phase13YAssetCluster environment="earth" zoneId="chennai_egmore" position={[-132, 0, -182]} maxItems={10} />
        </group>
      )}

      {streamedSet.has("central") && (
        <group>
          {/* DISTRICT 6: CHENNAI CENTRAL RAILWAY STATION & METRO PARK (X=+130, Z=-180) */}
          <group position={[156, 0, -182]} rotation={[0, -1.57, 0]}><Suspense fallback={null}><GlbModel file="optimized/in_railway_station.glb" scale={1} /></Suspense></group>
          <group position={[172, 0, -182]} rotation={[0, 0, 0]}><Suspense fallback={null}><GlbModel file="optimized/in_train.glb" scale={1} /></Suspense></group>
          <group position={[154, 0, -142]}><Suspense fallback={null}><GlbModel file="ec5_ferris_wheel.glb" scale={1} /></Suspense></group>
          <group position={[154, 0, -222]}><Suspense fallback={null}><GlbModel file="ec5_waterfall.glb" scale={1} /></Suspense></group>
          <group position={[104, 0.04, -162]}><Suspense fallback={null}><GlbModel file="ec5_tram.glb" scale={1} /></Suspense></group>
          <group position={[104, 0, -206]}><Suspense fallback={null}><GlbModel file="ec2_city_bus.glb" scale={1} /></Suspense></group>
          <Phase13YAssetCluster environment="earth" zoneId="chennai_central" position={[132, 0, -182]} maxItems={12} />
        </group>
      )}

      {streamedSet.has("research") && (
        <group position={[0, 0, -320]}>
          {/* DISTRICT 7: WILDARION SPACE HEADQUARTERS (Z=-320, X=0 — Dr. Mitu's Office, Gautham's PA Workstation & Assembly Hangar!) */}
          <mesh position={[-6, 4.5, 0]}><boxGeometry args={[1.4, 9, 1.4]} /><meshStandardMaterial color="#cbd5e1" metalness={0.7} /></mesh>
          <mesh position={[6, 4.5, 0]}><boxGeometry args={[1.4, 9, 1.4]} /><meshStandardMaterial color="#cbd5e1" metalness={0.7} /></mesh>
          <mesh position={[0, 9, 0]}><boxGeometry args={[14, 1.4, 1.6]} /><meshStandardMaterial color="#facc15" emissive="#f59e0b" emissiveIntensity={0.5} /></mesh>
          {/* Hangar Backdrop & Comms Array */}
          <group position={[0, 0, -38]} rotation={[0, Math.PI, 0]}><Suspense fallback={null}><GlbModel file="ws_space_hangar.glb" scale={0.9} /></Suspense></group>
          <group position={[22, 0, -18]} rotation={[0, -0.6, 0]}><Suspense fallback={null}><GlbModel file="ec2_radar_dish.glb" scale={1} /></Suspense></group>
          <group position={[28, 0, -6]} rotation={[0, -0.4, 0]}><Suspense fallback={null}><GlbModel file="ws_satellite_dish.glb" scale={0.95} /></Suspense></group>
          <group position={[-22, 0, -18]}><Suspense fallback={null}><GlbModel file="ec2_scifi_console.glb" scale={1} /></Suspense></group>
          {/* Dr. Mitu's Office Hologram Console & Gautham's PA Workstation Pad */}
          <group position={[-8, 0, -12]}><Suspense fallback={null}><GlbModel file="ws_hologram_console.glb" scale={0.95} /></Suspense></group>
          <mesh position={[0, 0.04, -10]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.1, 2.5, 24]} />
            <meshBasicMaterial color="#38bdf8" side={THREE.DoubleSide} />
          </mesh>
          <group position={[14, 0, -6]}><Suspense fallback={null}><GlbModel file="ws_floodlight.glb" scale={0.9} /></Suspense></group>
          <group position={[-14, 0, -6]}><Suspense fallback={null}><GlbModel file="ws_floodlight.glb" scale={0.9} /></Suspense></group>
          {/* Dr. Mitu (Rex's sister), Gautham (PA to Dr. Mitu) & Research Team */}
          <PromotedSketchfabCluster zone="hq" offset={0} limit={6} scale={0.9} />
          <PromotedSketchfabCluster zone="hq" position={[0, 0, -28]} offset={6} limit={6} scale={0.85} />
          <PromotedSketchfabCluster zone="interiors" position={[-22, 0, -18]} offset={0} limit={6} scale={0.8} />
          <PromotedSketchfabCluster zone="interiors" position={[22, 0, -18]} offset={6} limit={8} scale={0.8} />
          <Phase13ZHologramConsole position={[-11, 0, -9]} rotationY={0.45} color="#38bdf8" scale={1.0} />
          <Phase13ZHologramConsole position={[11, 0, -9]} rotationY={-0.45} color="#f59e0b" scale={0.95} />
          <Phase13YAssetCluster environment="hq" zoneId="hq_district_7" maxItems={20} />
          <Phase13YAssetCluster environment="interiors" zoneId="hq_interiors" maxItems={12} />
          <WalkingGlbNpc file="ec5_dr_mitu_sci.glb" startPos={[-5, 0, -10]} rotY={0.35} />
          <WalkingGlbNpc file="ec2_craftsman.glb" startPos={[0, 0, -8]} rotY={0.0} patrolRadius={3.2} speed={0.7} />
          <WalkingGlbNpc file="ec5_dr_scp.glb" startPos={[5, 0, -10]} rotY={-0.35} />
          <WalkingGlbNpc file="ec4_dr_elena.glb" startPos={[-12, 0, -16]} rotY={0.6} />
          <WalkingGlbNpc file="ec4_dr_mitu.glb" startPos={[12, 0, -16]} rotY={-0.6} />
        </group>
      )}

      {streamedSet.has("spaceport") && (
        <group position={[0, 0, -430]}>
          {/* DISTRICT 8: WILDARION SPACEPORT LAUNCH COMPLEX (Z=-430, X=0 — Far North!) */}
          <Suspense fallback={null}><GlbModel file="ws_falcon9_pad.glb" scale={0.95} /></Suspense>
          <group position={[16, 0, 12]} rotation={[0, -0.5, 0]}>
            <Suspense fallback={null}><GlbModel file="ws_space_capsule.glb" scale={1.1} /></Suspense>
          </group>
          <group position={[-28, 0, 8]}><Suspense fallback={null}><GlbModel file="ec2_helipad.glb" scale={1} /></Suspense></group>
          <group position={[-28, 0.3, 8]}><Suspense fallback={null}><GlbModel file="ec3_helicopter.glb" scale={1} /></Suspense></group>
          <Phase13YAssetCluster environment="launch" zoneId="chennai_spaceport" maxItems={16} />
        </group>
      )}

      {/* Avenue Trees & Sleek Wildarion Smart LED Streetlights (Replaces broken ec_street_light Sphere_9 purple orb) */}
      {palms.map(([x, z], i) => (
        <group key={`p_${i}`} position={[x, 0, z]} rotation={[0, i * 0.9, 0]}>
          <Suspense fallback={null}><GlbModel file={i % 2 === 0 ? "ec3_tree.glb" : "optimized/in_banyan_tree_lod.glb"} scale={1} autoFitMaxDim={6.2} groundToZero /></Suspense>
        </group>
      ))}
      {[[-11, 30], [11, 30], [-11, -30], [11, -30], [-11, -90], [11, -90], [-11, -150], [11, -150], [-11, -240], [11, -240]].map(([x, z], i) => (
        <group key={`l_${i}`} position={[x, 0, z]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <mesh position={[0, 2.75, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.12, 5.5, 10]} />
            <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.28} />
          </mesh>
          <mesh position={[0, 5.45, 0.65]} rotation={[0.18, 0, 0]}>
            <boxGeometry args={[0.12, 0.1, 1.4]} />
            <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh position={[0, 5.32, 1.2]}>
            <boxGeometry args={[0.32, 0.08, 0.52]} />
            <meshStandardMaterial
              color={lighting.streetlightsOn ? "#fef08a" : "#cbd5e1"}
              emissive={lighting.streetlightsOn ? "#fde047" : "#38bdf8"}
              emissiveIntensity={lighting.streetlightsOn ? 2.2 : 0.25}
            />
          </mesh>
        </group>
      ))}
      {/* Single warm fill light near player when streetlights are active at night */}
      {lighting.streetlightsOn && (
        <pointLight position={[posRef.current.x, 7, posRef.current.z]} intensity={8} distance={28} color="#fde68a" />
      )}

      {/* MARINA BEACH SHORELINE & ECR PROMENADE (East Coast, X >= 200) */}
      <mesh position={[235, 0.03, -80]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[55, 520]} />
        <meshStandardMaterial color="#eab308" roughness={0.92} />
      </mesh>
      <Phase13ZWaterSurface
        archetype="coastal"
        position={[315, 0.04, -80]}
        width={128}
        length={560}
        presetId={lightingPreset13z.id}
      />
      <group position={[210, 0, -85]}><Suspense fallback={null}><GlbModel file="optimized/in_food_cart.glb" scale={1} /></Suspense></group>
      {[[-10, -40], [-60, -90], [-120, -140]].map(([, z], i) => (
        <group key={`mpalm_${i}`} position={[208, 0, z]}><Suspense fallback={null}><GlbModel file="in_palm_tree.glb" scale={1} /></Suspense></group>
      ))}
      {/* ECR Coastal Road (X=198) */}
      <mesh position={[198, 0.02, -80]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 420]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </mesh>

      {/* Moving Indian Left-Side Traffic obeying Signal Lights, Lane Spacing & Player Safety */}
      <MovingTrafficCar id="dyn_auto" file="in_auto_rickshaw.glb" axis="z" laneCoord={-4.0} startPos={95} dir={-1} minBound={-360} maxBound={160} maxSpeed={10.5} gridRef={gridRef} playerPosRef={posRef} />
      <MovingTrafficCar id="dyn_taxi" file="ec3_taxi.glb" axis="z" laneCoord={-4.2} startPos={-20} dir={-1} minBound={-360} maxBound={160} maxSpeed={12.0} gridRef={gridRef} playerPosRef={posRef} />
      <MovingTrafficCar id="dyn_scifi" file="ec_scifi_car.glb" axis="z" laneCoord={4.2} startPos={-140} dir={1} minBound={-360} maxBound={160} maxSpeed={13.0} gridRef={gridRef} playerPosRef={posRef} />
      <MovingTrafficCar id="dyn_tesla" file="ec4_tesla.glb" axis="x" laneCoord={-63.5} startPos={-140} dir={1} minBound={-240} maxBound={200} maxSpeed={11.5} gridRef={gridRef} playerPosRef={posRef} />
      <MovingTrafficCar id="dyn_conv" file="ec2_sports_car.glb" axis="x" laneCoord={-176.5} startPos={120} dir={-1} minBound={-240} maxBound={200} maxSpeed={11.0} gridRef={gridRef} playerPosRef={posRef} />
      <MovingElectricBike laneCoord={-6.4} startPos={45} dir={-1} speed={14.5} playerPosRef={posRef} />
      <MovingElectricBike laneCoord={6.4} startPos={-95} dir={1} speed={15.2} playerPosRef={posRef} />
      {/* Active Phase 13E/13G Anna Salai City Bus Route + Shared Passenger Camera */}
      <CityBusRunner
        gridRef={gridRef}
        syncedBus={syncedBus}
        aboardLocal={aboardBus}
        driveLocal={drivingBus}
        touchMove={touchMove}
        onBusPosUpdate={(bx, bz, byaw) => {
          posRef.current.set(bx, 0, bz);
          onPosUpdate(bx, bz, byaw);
        }}
      />
      {/* Futuristic Anna Salai Holographic Highway Signage Gantries */}
      {[20, -88, -240].map((gz, gi) => (
        <group key={`gantry_${gi}`} position={[0, 0, gz]}>
          <mesh position={[-11.2, 3.6, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.28, 7.2, 10]} />
            <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[11.2, 3.6, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.28, 7.2, 10]} />
            <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 6.9, 0]}>
            <boxGeometry args={[22.8, 1.15, 0.35]} />
            <meshStandardMaterial color="#0f172a" emissive="#0284c7" emissiveIntensity={0.45} metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, 6.9, 0.2]}>
            <boxGeometry args={[18.5, 0.16, 0.05]} />
            <meshBasicMaterial color={gi === 2 ? "#22c55e" : "#38bdf8"} />
          </mesh>
        </group>
      ))}
      {/* Tamil Nadu Physical 72-Site Resource Compounds (Rex physically travels here to extract!) */}
      {tnExp?.sites.map((site) => {
        const col = collectedSiteIds.includes(site.id);
        const partialCount = siteCollectedCounts[site.id] ?? 0;
        const inRange = !col && lastNearSiteId.current === site.id;
        return (
          <PhysicalResourceSitePad
            key={site.id}
            site={site}
            collected={col}
            partial={!col && partialCount > 0}
            inRange={inRange}
            isTarget={!col}
          />
        );
      })}
      {/* Phase 001 / 003 / 005 / 006 / 007 / 009 / 010: Districts, Metro, EV Taxi, Airport, Port, Holograms & Robots */}
      <FuturisticDistrictBeacons3D />
      <ChennaiMetroSystem3D />
      <ChennaiAirportAndPort3D />
      <HolographicAdBoards3D />
      <HospitalAndVaultBeacons3D />
      <CityInfraAndFarms3D rainIntensity={rainIntensity} />
      <CivicAndFestivals3D constructionStages={constructionStages} />
      <CityServiceRobots3D />
      <AutonomousTaxi3D taxi={taxiState} />
      <RemotePlayersGroup players={remotePlayers} />
      <ActiveObjectiveBeacon3D target={activeBeacon} />

      {/* District-streamed Outdoor Living Pedestrians with safe signal crossing & greeting */}
      {OUTDOOR_PEDESTRIANS.filter(
        (p) => streamedSet.has(p.districtId) && qualityRank[p.minQuality] <= qualityRank[weatherQuality]
      ).map((ped) => (
        <Suspense key={ped.id} fallback={null}>
          <OutdoorPedestrianRunner
            def={ped}
            hour={simHour}
            rainIntensity={rainIntensity}
            playerPosRef={posRef}
            peerPositionsRef={peerPositionsRef}
            onGreet={onPedestrianGreet}
          />
        </Suspense>
      ))}

      {debugColliders && <ColliderDebugOverlay grid={gridRef.current} />}

      {/* Friendly Citizens & Pups */}
      <WalkingGlbNpc file="ec3_couple_walk.glb" startPos={[18, 0, -110]} patrolRadius={4.5} speed={0.85} playerPosRef={posRef} />
      <WalkingGlbNpc file="ec2_city_girl_3.glb" startPos={[-18, 0, -110]} patrolRadius={4.2} speed={0.95} playerPosRef={posRef} />
      <WalkingGlbNpc file="ec2_craftsman.glb" startPos={[-16, 0, 52]} patrolRadius={2.2} speed={0.7} playerPosRef={posRef} />
      <PartyPup pos={[12, 0, 96]} speed={1.3} />
      <PartyPup pos={[-98, 0, -48]} speed={1.2} />

      {/* Dedicated Dr. Mitu at Wildarion Spaceport HQ */}
      <WalkingGlbNpc file="ec5_dr_mitu_sci.glb" startPos={[4, 0, -312]} patrolRadius={2.2} speed={0.85} rotY={-0.35} playerPosRef={posRef} />
      {/* Active Golden Story Objective Beacon */}
      {objective && (
        <group position={objective.pos}>
          <mesh ref={beaconRef} position={[0, 3.6, 0]}>
            <octahedronGeometry args={[0.9, 0]} />
            <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={1.6} />
          </mesh>
          <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.8, 3.4, 28]} />
            <meshBasicMaterial color="#facc15" side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function RegionalWildlifeGroup({
  archetype,
  playerPosRef,
}: {
  archetype: keyof typeof REGIONAL_WILDLIFE_BY_ARCHETYPE;
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
}) {
  const species = REGIONAL_WILDLIFE_BY_ARCHETYPE[archetype];
  const groupRef = useRef<THREE.Group>(null);
  const seeds = useMemo(
    () =>
      Array.from({ length: species.count }, (_, i) => ({
        angle: (i / species.count) * Math.PI * 2,
        radius: species.kind === "bird" ? 26 + i * 7 : species.kind === "butterfly" ? 8 + i * 2.5 : 16 + i * 6,
        phase: i * 1.7,
      })),
    [species.count, species.kind]
  );

  useFrame((state) => {
    const g = groupRef.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const px = playerPosRef.current.x;
    const pz = playerPosRef.current.z;
    g.children.forEach((child, idx) => {
      const s = seeds[idx];
      if (!s) return;
      const a = s.angle + t * (species.speed / Math.max(s.radius, 6));
      let x = Math.cos(a) * s.radius;
      let z = Math.sin(a) * s.radius - 14;
      const dx = x - px;
      const dz = z - pz;
      const dSq = dx * dx + dz * dz;
      // Gently flee when Rex approaches ground fauna or butterflies
      if (species.kind !== "bird" && dSq < 49 && dSq > 0.01) {
        const inv = (7 - Math.sqrt(dSq)) / Math.sqrt(dSq);
        x += dx * inv * 0.85;
        z += dz * inv * 0.85;
      }
      const bob = species.kind === "bird" ? Math.sin(t * 2.2 + s.phase) * 0.9 : species.kind === "butterfly" ? Math.sin(t * 5.2 + s.phase) * 0.45 : Math.abs(Math.sin(t * 3.1 + s.phase)) * 0.14;
      child.position.set(x, species.altitude + bob, z);
      child.rotation.y = -a;
    });
  });

  return (
    <group ref={groupRef}>
      {seeds.map((_, i) => (
        <mesh key={i}>
          {species.kind === "bird" ? (
            <coneGeometry args={[0.35, 1.0, 4]} />
          ) : species.kind === "butterfly" ? (
            <octahedronGeometry args={[0.24, 0]} />
          ) : (
            <boxGeometry args={[0.55, 0.55, 0.95]} />
          )}
          <meshStandardMaterial color={species.color} roughness={0.65} />
        </mesh>
      ))}
    </group>
  );
}

function SwayingTreeGroup({
  position,
  seed,
  rotationY = 0,
  children,
}: {
  position: [number, number, number];
  seed: number;
  rotationY?: number;
  children: React.ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.rotation.z = Math.sin(t * 1.15 + seed * 0.37) * 0.022;
    ref.current.rotation.x = Math.cos(t * 0.9 + seed * 0.21) * 0.015;
  });
  return (
    <group ref={ref} position={position} rotation={[0, rotationY, 0]}>
      {children}
    </group>
  );
}

function RegionalIndiaScene({
  regionId,
  touchMove,
  touchJump,
  touchSprint = false,
  rideActive = false,
  activeStep = 3,
  loshFollowing = false,
  collectedSiteIds = [],
  siteCollectedCounts = {},
  cameraPrefs = DEFAULT_EXTENDED_CAMERA_PREFS,
  cameraResetTick = 0,
  walkSpeedMult = 1.0,
  paused = false,
  onPosUpdate,
  onNearResourceSite,
}: {
  regionId: string;
  touchMove: { x: number; z: number };
  touchJump: boolean;
  touchSprint?: boolean;
  rideActive?: boolean;
  activeStep?: number;
  loshFollowing?: boolean;
  collectedSiteIds?: string[];
  siteCollectedCounts?: Record<string, number>;
  cameraPrefs?: ExtendedCameraPrefs;
  cameraResetTick?: number;
  walkSpeedMult?: number;
  paused?: boolean;
  onPosUpdate: (x: number, z: number, rotY?: number) => void;
  onNearResourceSite?: (site: ResourceSiteDef | null) => void;
}) {
  const { camera, gl } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const playerRef = useRef<THREE.Group>(null);
  const posRef = useRef(new THREE.Vector3(0, 0, 24));
  const velYRef = useRef(0);
  const rotYRef = useRef(Math.PI);
  const steerRef = useRef(0);
  const driveSpeedRef = useRef(0);
  const lastNearSiteId = useRef<string | null>(null);
  const syncRef = useRef(0);
  const camYaw = useRef(0);
  const camPitch = useRef(0.32);
  const targetZoom = useRef(cameraPrefs.distance);
  const currentZoom = useRef(cameraPrefs.distance);
  const isDragging = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const pinchDist = useRef<number | null>(null);
  const pinchStartZoom = useRef(cameraPrefs.distance);
  const camPrefsRef = useRef(cameraPrefs);
  camPrefsRef.current = cameraPrefs;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const walkMultRef = useRef(walkSpeedMult);
  walkMultRef.current = walkSpeedMult;
  const onPosUpdateRef = useRef(onPosUpdate);
  onPosUpdateRef.current = onPosUpdate;
  const lastCamDatasetRef = useRef({ yaw: 999, pitch: 999 });

  useEffect(() => {
    if (cameraResetTick > 0) {
      camYaw.current = 0;
      camPitch.current = 0.32;
      targetZoom.current = camPrefsRef.current.distance;
    }
  }, [cameraResetTick]);

  useEffect(() => {
    targetZoom.current = cameraPrefs.distance;
  }, [cameraPrefs.distance]);
  const isMovingRef = useRef(false);
  const isSprintingRef = useRef(false);
  const isJumpingRef = useRef(false);
  const regSurfaceRef = useRef<SurfaceMaterial13AB>("asphalt");
  const [animMoving, setAnimMoving] = React.useState(false);
  const [animSprinting, setAnimSprinting] = React.useState(false);
  const [animJumping, setAnimJumping] = React.useState(false);

  const envProfile = REGIONAL_ENVIRONMENT_PROFILES_36[regionId];
  const worldCfg = REGIONAL_WORLD_CATALOG_36[regionId];
  const regExp = REGIONAL_EXPEDITIONS_36.find((e) => e.regionId === regionId);
  const archetype = worldCfg?.archetype ?? envProfile?.archetype ?? "plateau";
  const isDesert = archetype === "desert";
  const isHimalaya = archetype === "mountain" || archetype === "high_altitude";
  const isBackwater = archetype === "backwater" || archetype === "coastal" || archetype === "island";
  const isIsland = archetype === "island";
  const isTeaHills = archetype === "tea_hills";
  const isPlateau = archetype === "plateau";
  const isRiverPlains = archetype === "river_plains";

  const groundColor = worldCfg?.groundColor ?? envProfile?.groundColor ?? "#2d5a27";
  const skyColor = worldCfg?.skyColor ?? envProfile?.skyColor ?? "#38bdf8";
  const fogColor = worldCfg?.fogColor ?? envProfile?.fogColor ?? skyColor;
  const roadColor = worldCfg?.roadColor ?? "#334155";
  const accentColor = worldCfg?.accentColor ?? envProfile?.accentColor ?? "#0284c7";
  const roadWidth = worldCfg?.roadStyle === "highway_grid" ? 16 : worldCfg?.roadStyle === "village_lane" ? 10 : 12.5;
  const npcFile = worldCfg ? worldCfg.npcProfile.modelPath.replace(/^\/models\//, "") : "ec5_dr_scp.glb";
  const regionalGrid = useMemo(() => {
    const g = new SpatialColliderGrid(24);
    for (const c of buildRegionalColliders(regionId)) g.register(c);
    return g;
  }, [regionId]);

  useEffect(() => {
    posRef.current.set(0, 0, 24);
    const down = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = true; };
    const up = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    const onPointerDown = (e: PointerEvent) => {
      if (pausedRef.current) return;
      if ((e.target as HTMLElement)?.tagName === "CANVAS" && e.button === 0) {
        isDragging.current = true;
        lastMouse.current = { x: e.clientX, y: e.clientY };
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging.current || pausedRef.current) return;
      const cp = camPrefsRef.current;
      const sx = cp.sensitivity * (cp.invertX ? -1 : 1);
      const sy = cp.sensitivity * (cp.invertY ? -1 : 1);
      camYaw.current -= (e.clientX - lastMouse.current.x) * 0.0075 * sx;
      camPitch.current = THREE.MathUtils.clamp(camPitch.current + (e.clientY - lastMouse.current.y) * 0.0055 * sy, 0.06, 1.08);
      lastMouse.current = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = () => { isDragging.current = false; };
    const onWheel = (e: WheelEvent) => {
      if (pausedRef.current || (e.target as HTMLElement)?.tagName !== "CANVAS") return;
      e.preventDefault();
      targetZoom.current = THREE.MathUtils.clamp(targetZoom.current + e.deltaY * 0.012, 4.2, 24.0);
    };
    const onTouchStart = (e: TouchEvent) => {
      if (pausedRef.current || (e.target as HTMLElement)?.tagName !== "CANVAS") return;
      if (e.touches.length === 2) {
        pinchDist.current = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        pinchStartZoom.current = targetZoom.current;
        isDragging.current = false;
      } else if (e.touches.length === 1) {
        isDragging.current = true;
        lastMouse.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (pausedRef.current) return;
      if (e.touches.length === 2 && pinchDist.current) {
        e.preventDefault();
        const cur = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        if (cur > 8) targetZoom.current = THREE.MathUtils.clamp(pinchStartZoom.current * (pinchDist.current / cur), 4.2, 24.0);
      } else if (e.touches.length === 1 && isDragging.current) {
        const dx = e.touches[0].clientX - lastMouse.current.x;
        const dy = e.touches[0].clientY - lastMouse.current.y;
        lastMouse.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        const cp = camPrefsRef.current;
        const sx = cp.sensitivity * (cp.invertX ? -1 : 1);
        const sy = cp.sensitivity * (cp.invertY ? -1 : 1);
        camYaw.current -= dx * 0.008 * sx;
        camPitch.current = THREE.MathUtils.clamp(camPitch.current + dy * 0.0055 * sy, 0.06, 1.08);
      }
    };
    const onTouchEnd = () => { isDragging.current = false; pinchDist.current = null; };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [regionId]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (pausedRef.current) return;
    const k = keys.current;
    let mx = touchMove.x;
    let mz = touchMove.z;
    if (k["w"] || k["arrowup"]) mz -= 1;
    if (k["s"] || k["arrowdown"]) mz += 1;
    if (k["a"] || k["arrowleft"]) mx -= 1;
    if (k["d"] || k["arrowright"]) mx += 1;

    const moving = Math.abs(mx) > 0.05 || Math.abs(mz) > 0.05;
    const sprinting = Boolean(k["shift"]) || touchSprint;
    if (moving !== isMovingRef.current) { isMovingRef.current = moving; setAnimMoving(moving); }
    if (sprinting !== isSprintingRef.current) { isSprintingRef.current = sprinting; setAnimSprinting(sprinting); }
    const desiredSpeed = moving
      ? (rideActive ? 25.0 : sprinting ? 18.0 : 10.5) * walkMultRef.current
      : 0;
    driveSpeedRef.current = THREE.MathUtils.lerp(
      driveSpeedRef.current,
      desiredSpeed,
      1 - Math.exp(-(rideActive ? 5.5 : 14) * dt)
    );
    const speed = rideActive ? driveSpeedRef.current : desiredSpeed;

    if (moving || (rideActive && driveSpeedRef.current > 0.4)) {
      if (moving) {
        _earthMoveVec.set(mx, 0, mz).normalize().applyAxisAngle(_earthUpAxis, camYaw.current);
      } else {
        _earthMoveVec.set(Math.sin(rotYRef.current), 0, Math.cos(rotYRef.current));
      }
      const nx = THREE.MathUtils.clamp(posRef.current.x + _earthMoveVec.x * speed * dt, -180, 180);
      const nz = THREE.MathUtils.clamp(posRef.current.z + _earthMoveVec.z * speed * dt, -180, 180);
      const resolved = resolveAxisSeparatedCollision(
        posRef.current.x,
        posRef.current.z,
        nx,
        nz,
        rideActive ? 1.0 : 0.55,
        regionalGrid
      );
      posRef.current.x = resolved.x;
      posRef.current.z = resolved.z;
      const targetRot = Math.atan2(_earthMoveVec.x, _earthMoveVec.z);
      let diff = targetRot - rotYRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      steerRef.current = THREE.MathUtils.clamp(diff, -0.7, 0.7);
      rotYRef.current += diff * (1 - Math.exp(-(rideActive ? 6.5 : 14) * dt));
    } else {
      steerRef.current = THREE.MathUtils.lerp(steerRef.current, 0, 1 - Math.exp(-10 * dt));
    }

    cityAmbience.setDrivingHum(rideActive, THREE.MathUtils.clamp(driveSpeedRef.current / 25.0, 0, 1));

    if (regExp && onNearResourceSite) {
      let nearS: ResourceSiteDef | null = null;
      for (const s of regExp.sites) {
        if (
          !collectedSiteIds.includes(s.id) &&
          Math.hypot(posRef.current.x - s.x, posRef.current.z - s.z) <= EXTRACTION_INTERACTION_RADIUS_M
        ) {
          nearS = s;
          break;
        }
      }
      const sid = nearS?.id ?? null;
      if (sid !== lastNearSiteId.current) {
        lastNearSiteId.current = sid;
        onNearResourceSite(nearS);
      }
    }
    const regPhys = stepVerticalPhysics({
      state: {
        y: posRef.current.y,
        vy: velYRef.current,
        grounded: posRef.current.y <= 0.04 && velYRef.current <= 0,
        airTime: 0,
        energy: 100,
      },
      env: "earth",
      floorY: 0,
      dt,
      jumpPressed: Boolean(k[" "] || touchJump),
    });
    posRef.current.y = regPhys.next.y;
    velYRef.current = regPhys.next.vy;
    const jumpingNow = posRef.current.y > 0.06;
    if (jumpingNow !== isJumpingRef.current) {
      if (jumpingNow) PHASE13Z_AUDIO.playJump("earth");
      else PHASE13Z_AUDIO.playLanding("earth", regSurfaceRef.current);
      isJumpingRef.current = jumpingNow;
      setAnimJumping(jumpingNow);
    }
    regSurfaceRef.current = resolveEarthSurfaceMaterial({
      x: posRef.current.x,
      z: posRef.current.z,
      sidewalkY: 0,
      rainIntensity: 0,
      archetype,
    });
    if (playerRef.current) {
      playerRef.current.position.copy(posRef.current);
      playerRef.current.rotation.y = rotYRef.current;
    }
    const cp = camPrefsRef.current;
    currentZoom.current += (targetZoom.current - currentZoom.current) * (1 - Math.exp(-9 * dt));
    const horiz = Math.cos(camPitch.current) * currentZoom.current;
    const desiredX = posRef.current.x + Math.sin(camYaw.current) * horiz;
    const desiredY = posRef.current.y + Math.sin(camPitch.current) * currentZoom.current + (cp.height - 2.6);
    const desiredZ = posRef.current.z + Math.cos(camYaw.current) * horiz;
    let finalX = desiredX;
    let finalY = desiredY;
    let finalZ = desiredZ;
    let obstructed = false;
    if (cp.collisionEnabled) {
      const res = resolveCameraCollision({
        originX: posRef.current.x,
        originY: posRef.current.y + 1.55,
        originZ: posRef.current.z,
        desiredX,
        desiredY,
        desiredZ,
        grid: regionalGrid,
      });
      finalX = res.x;
      finalY = res.y;
      finalZ = res.z;
      obstructed = res.obstructed;
    }
    const dampRate = obstructed ? 15 : getSmoothingRate(cp.smoothing, cp.followMode);
    _earthCamTarget.set(finalX, finalY, finalZ);
    camera.position.lerp(_earthCamTarget, 1 - Math.exp(-dampRate * dt));
    camera.lookAt(posRef.current.x, posRef.current.y + 1.35, posRef.current.z);
    if (
      Math.abs(lastCamDatasetRef.current.yaw - camYaw.current) > 0.015 ||
      Math.abs(lastCamDatasetRef.current.pitch - camPitch.current) > 0.015
    ) {
      lastCamDatasetRef.current.yaw = camYaw.current;
      lastCamDatasetRef.current.pitch = camPitch.current;
      gl.domElement.dataset.camYaw = camYaw.current.toFixed(3);
      gl.domElement.dataset.camPitch = camPitch.current.toFixed(3);
    }
    syncRef.current += dt;
    if (syncRef.current > 0.2) { syncRef.current = 0; onPosUpdate(posRef.current.x, posRef.current.z, rotYRef.current); }
  });

  const regionSkyPreset = archetype === "desert" ? "earth_sunset" : archetype === "tea_hills" || archetype === "mountain" ? "earth_morning" : "earth_noon";
  const regionSeed = useMemo(() => hashString13Y(regionId), [regionId]);

  return (
    <group>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[fogColor, 140, 380]} />
      <Phase13ZIbl intensity={0.88} exposure={1.04} />
      <Phase13ZSkyDome presetId={regionSkyPreset} cloudCover={archetype === "tea_hills" ? 0.55 : archetype === "desert" ? 0.15 : 0.35} radius={440} />
      <Phase13ZDiagnostics sceneName={`earth_region_${regionId}`} />
      <ambientLight intensity={0.36} color="#fffbeb" />
      <hemisphereLight args={[skyColor, groundColor, 0.65]} />
      <directionalLight position={[65, 95, 55]} intensity={worldCfg?.lightingIntensity ?? 2.2} color="#fff7ed" castShadow />

      {/* Biome-Specific Procedural GLSL Terrain Shader + GPU Wind-Swaying Grass */}
      <Phase13ZBiomeTerrain archetype={archetype} size={540} presetId={regionSkyPreset} />
      <Phase13ZInstancedGrass archetype={archetype} seed={regionSeed} radius={105} roadClearHalfWidth={roadWidth * 0.6 + 2} />
      <Phase13ZHologramConsole position={[20, 0, -14]} rotationY={-0.65} color="#38bdf8" scale={0.9} />
      {/* Region-styled main & cross roads */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[roadWidth, 340]} />
        <meshStandardMaterial color={roadColor} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[340, roadWidth]} />
        <meshStandardMaterial color={roadColor} roughness={0.85} />
      </mesh>
      {/* Raised centre lane divider */}
      <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.35, 320]} />
        <meshBasicMaterial color={isDesert ? "#fde68a" : "#facc15"} />
      </mesh>
      <RegionalRoadsideDetails archetype={archetype} roadWidth={roadWidth} />

      {/* Archetype Terrain Elevation & Animated Fresnel Water Features */}
      {isBackwater && (
        <Phase13ZWaterSurface archetype={archetype} position={[120, 0.04, 0]} width={78} length={360} presetId={regionSkyPreset} />
      )}
      {isIsland && (
        <Phase13ZWaterSurface archetype="island" position={[0, -0.02, -195]} width={520} length={160} presetId={regionSkyPreset} />
      )}
      {isRiverPlains && (
        <Phase13ZWaterSurface archetype="river_plains" position={[-115, 0.04, 0]} width={44} length={360} presetId={regionSkyPreset} />
      )}
      {isHimalaya && (
        <RegionalMountainRanges
          regionId={regionId}
          archetype={archetype}
          accentColor={accentColor}
        />
      )}
      {(isDesert || isTeaHills || isPlateau) && (
        <RegionalTerrainRelief regionId={regionId} archetype={archetype} />
      )}

      {/* 3 Exploration Destination Markers */}
      {worldCfg?.destinations.map((dest) => (
        <group key={dest.id} position={dest.position}>
          <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.2, 2.8, 24]} />
            <meshBasicMaterial color={dest.kind === "research" ? "#38bdf8" : dest.kind === "landmark" ? "#facc15" : "#22c55e"} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 4.2, 0]}>
            <octahedronGeometry args={[0.55, 0]} />
            <meshStandardMaterial color={dest.kind === "research" ? "#38bdf8" : "#facc15"} emissive={dest.kind === "research" ? "#0284c7" : "#f59e0b"} emissiveIntensity={1.1} />
          </mesh>
        </group>
      ))}

      {/* Physical 72-Site Resource Collection Compounds positioned identically to Radar/Atlas Coordinates */}
      {regExp?.sites.map((site) => {
        const col = collectedSiteIds.includes(site.id);
        const partialCount = siteCollectedCounts[site.id] ?? 0;
        const inRange = !col && lastNearSiteId.current === site.id;
        return (
          <PhysicalResourceSitePad
            key={site.id}
            site={site}
            collected={col}
            partial={!col && partialCount > 0}
            inRange={inRange}
            isTarget={!col}
          />
        );
      })}

      <group ref={playerRef} position={[0, 0, 24]}>
        <Suspense fallback={null}>
          <RexHumanController
            isMoving={animMoving}
            isSprinting={animSprinting}
            isJumping={animJumping}
            isCrawling={false}
            isRiding={rideActive}
            loshInCar={activeStep >= 3 && loshFollowing}
            steerRef={steerRef}
            driveSpeedRef={driveSpeedRef}
            surfaceRef={regSurfaceRef}
          />
        </Suspense>
      </group>
      <LoshPartnerNpc hasJoinedRex={activeStep >= 3 && loshFollowing} isRiding={rideActive} rexPosRef={posRef} rexRotYRef={rotYRef} />

      {/* Region-specific NPC Field Officer & Lightweight Ambient Wildlife */}
      <WalkingGlbNpc file={npcFile} startPos={worldCfg?.npcProfile.position ?? [-14, 0, -14]} patrolRadius={3.4} speed={0.75} playerPosRef={posRef} />
      <RegionalWildlifeGroup archetype={archetype} playerPosRef={posRef} />
      <ProceduralRegionalProps archetype={archetype} accentColor={accentColor} />
      <PromotedSketchfabCluster zone="earth" seed={regionId} limit={8} scale={1.0} />
      <PromotedSketchfabCluster zone="earth" position={[0, 0, -56]} offset={16} seed={`${regionId}_north`} limit={6} scale={0.95} />
      <Phase13YAssetCluster environment="earth" zoneId={regionId} maxItems={22} />

      {/* Region-specific unique architecture, landmark, props & vegetation */}
      <group position={[-34, 0, -24]}><Suspense fallback={null}><GlbModel file={worldCfg?.secondaryBuildingFile ?? "ec4_villa.glb"} scale={1} autoFitMaxDim={16} groundToZero /></Suspense></group>
      <group position={[36, 0, -28]}><Suspense fallback={null}><GlbModel file={worldCfg?.tertiaryBuildingFile ?? "ec4_shopping_center.glb"} scale={1} autoFitMaxDim={16} groundToZero /></Suspense></group>
      <group position={[28, 0, 24]}><Suspense fallback={null}><GlbModel file={worldCfg?.accentPropFile ?? "ec2_coffee_shop.glb"} scale={1} autoFitMaxDim={6.5} groundToZero /></Suspense></group>
      <group position={[-32, 0, 26]}><Suspense fallback={null}><GlbModel file="ec5_museum.glb" scale={1} autoFitMaxDim={15} groundToZero /></Suspense></group>
      <RegionalLandmark regionId={regionId} position={[0, 0, -68]} />
      <MovingTrafficCar id="reg_taxi" file="ec3_taxi.glb" axis="z" laneCoord={-4.0} startPos={-60} dir={1} minBound={-120} maxBound={120} maxSpeed={10} intersections={[]} />
      <MovingTrafficCar id="reg_bus" file="ec2_city_bus.glb" axis="x" laneCoord={3.8} startPos={40} dir={-1} minBound={-120} maxBound={120} maxSpeed={9} intersections={[]} />
      {[[-14, -14], [14, -14], [-14, 14], [14, 14], [-48, -44], [48, -44], [-58, 12], [58, -12]].map(([x, z], i) => (
        <SwayingTreeGroup key={`rt_${i}`} position={[x, 0, z]} seed={regionSeed + i * 17} rotationY={(i * 1.17) % (Math.PI * 2)}>
          <Suspense fallback={null}>
            <GlbModel file={worldCfg?.vegetationFile ?? "ec_palm_tree.glb"} scale={1} autoFitMaxDim={9.5} groundToZero />
          </Suspense>
        </SwayingTreeGroup>
      ))}
    </group>
  );
}

export default function EarthWorldScene(props: {
  touchMove: { x: number; z: number };
  touchJump: boolean;
  touchSprint?: boolean;
  activeStep: number;
  loshFollowing: boolean;
  loshMet?: boolean;
  activeRegionId?: string;
  crawlActive?: boolean;
  rideActive?: boolean;
  climbTrigger?: number;
  debugColliders?: boolean;
  simHour?: number;
  rainIntensity?: number;
  cloudCover?: number;
  roadWetness?: number;
  puddleAlpha?: number;
  lightningFlash?: number;
  weatherQuality?: EffectQuality;
  remotePlayers?: RemotePlayerState[];
  syncedBus?: { z: number; dir: 1 | -1; speed: number; currentStopName?: string | null } | null;
  aboardBus?: boolean;
  drivingBus?: boolean;
  taxiState?: AutonomousTaxiState | null;
  teleportTarget?: { pos: [number, number]; seq: number } | null;
  constructionStages?: Record<string, ConstructionStage>;
  activeBeacon?: { x: number; z: number; color: string } | null;
  cameraPrefs?: ExtendedCameraPrefs;
  cameraResetTick?: number;
  walkSpeedMult?: number;
  paused?: boolean;
  initialPos?: [number, number];
  insideBuilding?: EarthBuildingDef | null;
  onExitInterior?: () => void;
  onMeetLoshInSchool?: () => void;
  onTriggerInteriorActivity?: (act: string) => void;
  collectedSiteIds?: string[];
  siteCollectedCounts?: Record<string, number>;
  onPosUpdate: (x: number, z: number, rotY?: number) => void;
  onNearBuilding?: (b: EarthBuildingDef | null) => void;
  onNearResourceSite?: (site: ResourceSiteDef | null) => void;
  onPedestrianGreet?: (speaker: string, greeting: string) => void;
  onStreamUpdate?: (districts: string[]) => void;
  onReachObjective: (step: number) => void;
}) {
  const isChennai = !props.activeRegionId || props.activeRegionId === "tn";
  const [isCompactDevice, setIsCompactDevice] = React.useState(false);
  useEffect(() => {
    const check = () => {
      const coarse = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
      setIsCompactDevice(coarse || window.innerWidth < 1024 || window.innerHeight < 540);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);
  const minDpr = isCompactDevice ? 0.75 : 0.9;
  const maxDpr = isCompactDevice
    ? props.weatherQuality === "low" ? 0.9 : 1.15
    : props.weatherQuality === "low" ? 1.0 : props.weatherQuality === "medium" ? 1.25 : 1.5;
  const enableShadows = !isCompactDevice && props.weatherQuality !== "low";
  return (
    <Canvas
      data-testid="earth-world-canvas"
      shadows={enableShadows}
      camera={{ position: [16, 4.6, 117.2], fov: 54, near: 0.2, far: isCompactDevice ? 420 : 650 }}
      dpr={[minDpr, maxDpr]}
      gl={{
        powerPreference: "high-performance",
        antialias: !isCompactDevice && props.weatherQuality !== "low",
        stencil: false,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.04,
      }}
    >
      <EarthAdaptiveQualityMonitor minDpr={minDpr} maxDpr={maxDpr} isCompact={isCompactDevice} />
      {props.insideBuilding?.id === "school" ? (
        <CitySchoolInteriorScene
          touchMove={props.touchMove}
          loshMet={Boolean(props.loshMet)}
          onMeetLosh={props.onMeetLoshInSchool ?? (() => { })}
          onExitInterior={props.onExitInterior ?? (() => { })}
          onRoomEvent={(title, text) => props.onTriggerInteriorActivity?.(`${title}: ${text}`)}
        />
      ) : props.insideBuilding?.id === "mall" ? (
        <TNagarMallInteriorScene
          touchMove={props.touchMove}
          onExitInterior={props.onExitInterior ?? (() => { })}
          onShopInteract={(shopName, desc) => props.onTriggerInteriorActivity?.(`${shopName} — ${desc}`)}
        />
      ) : props.insideBuilding ? (
        <WalkableInteriorScene
          building={props.insideBuilding}
          touchMove={props.touchMove}
          touchJump={props.touchJump}
          loshFollowing={props.loshFollowing}
          onExitInterior={props.onExitInterior ?? (() => { })}
          onTriggerActivity={props.onTriggerInteriorActivity ?? (() => { })}
        />
      ) : isChennai ? (
        <EarthCityWorld
          touchMove={props.touchMove}
          touchJump={props.touchJump}
          touchSprint={props.touchSprint}
          activeStep={props.activeStep}
          loshFollowing={props.loshFollowing}
          crawlActive={Boolean(props.crawlActive)}
          rideActive={Boolean(props.rideActive)}
          climbTrigger={props.climbTrigger ?? 0}
          debugColliders={Boolean(props.debugColliders)}
          simHour={props.simHour}
          rainIntensity={props.rainIntensity}
          cloudCover={props.cloudCover}
          roadWetness={props.roadWetness}
          puddleAlpha={props.puddleAlpha}
          lightningFlash={props.lightningFlash}
          weatherQuality={props.weatherQuality}
          remotePlayers={props.remotePlayers}
          syncedBus={props.syncedBus}
          aboardBus={props.aboardBus}
          drivingBus={props.drivingBus}
          taxiState={props.taxiState}
          teleportTarget={props.teleportTarget}
          constructionStages={props.constructionStages}
          activeBeacon={props.activeBeacon}
          cameraPrefs={props.cameraPrefs}
          cameraResetTick={props.cameraResetTick}
          walkSpeedMult={props.walkSpeedMult}
          paused={props.paused}
          initialPos={props.initialPos ?? [16, 108]}
          collectedSiteIds={props.collectedSiteIds}
          siteCollectedCounts={props.siteCollectedCounts}
          onPosUpdate={props.onPosUpdate}
          onNearBuilding={props.onNearBuilding ?? (() => { })}
          onNearResourceSite={props.onNearResourceSite}
          onPedestrianGreet={props.onPedestrianGreet}
          onStreamUpdate={props.onStreamUpdate ?? (() => { })}
          onReachObjective={props.onReachObjective}
        />
      ) : (
        <RegionalIndiaScene
          regionId={props.activeRegionId!}
          touchMove={props.touchMove}
          touchJump={props.touchJump}
          touchSprint={props.touchSprint}
          rideActive={Boolean(props.rideActive)}
          activeStep={props.activeStep}
          loshFollowing={props.loshFollowing}
          collectedSiteIds={props.collectedSiteIds}
          siteCollectedCounts={props.siteCollectedCounts}
          cameraPrefs={props.cameraPrefs}
          cameraResetTick={props.cameraResetTick}
          walkSpeedMult={props.walkSpeedMult}
          paused={props.paused}
          onPosUpdate={props.onPosUpdate}
          onNearResourceSite={props.onNearResourceSite}
        />
      )}
    </Canvas>
  );
}
