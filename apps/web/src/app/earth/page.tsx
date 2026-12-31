"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { EARTH_BUILDINGS, EARTH_STORY_OBJECTIVES, type EarthBuildingDef } from "@/components/earth/EarthWorldScene";
import { EarthMinimap } from "@/components/earth/EarthMinimap";
import { EarthSettingsModal } from "@/components/earth/EarthSettingsModal";
import { EarthPauseModal } from "@/components/earth/EarthPauseModal";
import { EarthTransitModal } from "@/components/earth/EarthTransitModal";
import { EarthCityOpsModal } from "@/components/earth/EarthCityOpsModal";
import { EarthScienceMallModal } from "@/components/earth/EarthScienceMallModal";
import { EarthInfraHomeModal } from "@/components/earth/EarthInfraHomeModal";
import { EarthCivicFestivalsModal } from "@/components/earth/EarthCivicFestivalsModal";
import {
  DEFAULT_EARTH_HUD_SETTINGS,
  loadEarthHudSettings,
  saveEarthHudSettings,
  type EarthHudSettings,
} from "@/components/earth/earthSettings";
import { VirtualJoystick } from "@/components/game/VirtualJoystick";
import AssetStreamHud from "@/components/game/AssetStreamHud";
import {
  ANNA_SALAI_BUS_STOPS,
  CAMERA_PREFS_STORAGE_KEY,
  CHARACTER_CANON_13O,
  CHENNAI_ACHIEVEMENTS,
  CHENNAI_BUSINESSES,
  CHENNAI_CAMPAIGN_MISSIONS,
  CHENNAI_DISCOVERIES,
  CHENNAI_DISTRICTS_12,
  CHENNAI_METRO_STATIONS,
  CHENNAI_NPC_DIALOGUES,
  CHENNAI_STORY_CHAPTERS,
  CHENNAI_WEATHER_PRESETS,
  CITY_ACTIVITY_STORAGE_KEY,
  CITY_MENU_ITEMS,
  CITY_SIM_STORAGE_KEY,
  CITY_VENDORS,
  COLLECTION_METHODS_12,
  createInitialAutonomousTaxi,
  getCityTrafficTelemetry,
  hailAutonomousTaxi,
  resolveFuturisticDistrict,
  stepAutonomousTaxi,
  type AutonomousTaxiState,
  DEFAULT_AUDIO_PREFERENCES,
  DEFAULT_EXTENDED_CAMERA_PREFS,
  DR_MITU_GAUTHAM_DIALOGUES,
  DYNAMIC_CITY_MISSIONS,
  EXPEDITION_STORAGE_KEY,
  EXTRACTION_INTERACTION_RADIUS_M,
  FOOD_COURT_SEATS,
  HQ_INTERACTION_POS,
  HQ_INTERACTION_RADIUS_M,
  HQ_REGION_ID,
  INDIA_BORDER_PROVENANCE,
  INDIA_FESTIVALS,
  INDIA_NE10M_CENTROIDS,
  INDIA_OPTIONAL_ACTIVITIES,
  INDIA_REGIONS_36,
  INDIA_STATE_BORDER_PATHS,
  INITIAL_CHENNAI_JOURNAL,
  INITIAL_CITY_ACTIVITIES,
  DYNAMIC_WORLD_EVENTS_19,
  createInitialLivingWorldState,
  startLivingWorldEvent,
  completeLivingWorldEvent,
  migrateLivingWorldState,
  isDynamicEventAvailable,
  getLoshContextualDialogue,
  getMituContextualBriefing,
  getGauthamLogisticsUpdate,
  type LivingWorldSaveState,
  INITIAL_EXPEDITION_STATE,
  INITIAL_SCHOOL_STORY_FLAGS,
  INITIAL_WEATHER_STATE,
  INITIAL_WORLD_CLOCK,
  JOURNAL_STORAGE_KEY,
  LOSH_STAGE_LABELS,
  MISSION_TARGET_COORDS,
  OPTIONAL_AI_NPC_RESPONSES,
  PHASE13O_STORY_CHAPTERS,
  REGIONAL_EXPEDITIONS_36,
  REGIONAL_FACILITIES_36,
  REGIONAL_WORLD_CATALOG_36,
  REX_LOSH_COMMANDS,
  SPACECRAFT_ASSEMBLY_STAGES,
  SPACECRAFT_COMPONENTS_12,
  TOTAL_REQUIRED_COMPONENTS,
  WILDARION_HQ_ROOMS,
  advanceCityOrders,
  advanceConstructionSite,
  assertExpeditionInvariant,
  attendFestivalMarket,
  boardCityBus,
  buildGauthamBriefing,
  canInteractWithResourceSite,
  canInteractWithWildarionHQ,
  canRunAssemblyStage,
  canStartLaunch,
  checkInAirportFlight,
  checkProximityDiscoveries,
  claimSeat,
  clearStormDrain,
  collectCityFoodOrder,
  completeAssemblyStage,
  completeHospitalMission,
  completeLabExperiment,
  completePartialResourceExtraction,
  completeResourceExtraction,
  completeSchoolActivity,
  completeWeatherMission,
  computeCompassBearing,
  createCityFoodOrder,
  createInitialAirportState,
  createInitialCityInfraState,
  createInitialCityScienceState,
  createInitialCivicState,
  createInitialPortState,
  createInitialSmartBuildings,
  createInitialSyncedBus,
  depositCarriedAtHQ,
  detectQualityProfile,
  dispatchPortCargo,
  dispatchEmergencyUnit,
  evaluateMissionEligibility,
  evaluateUnlockedAchievements,
  exitCityBus,
  formatDistanceLabel,
  formatWorldTime,
  getAchievementProgress,
  getActiveStoryMission,
  getBusinessState,
  getCampaignStageStatus,
  getFieldOfficerDialogue,
  getGauthamScheduleEntry,
  getResourceSiteStatus,
  getSiteCollectedCount,
  getSiteRemainingQuantity,
  visitResourceSite,
  getLoshRelationshipStage,
  getMissionStatus,
  getTotalAccountedComponents,
  getTrafficDensityMultiplier,
  irrigateAndHarvestFarm,
  isMultiplayerEnabled,
  migrateExtendedCameraPrefs,
  migratePersistedCityActivities,
  migratePersistedCitySim,
  migratePersistedExpedition,
  migratePersistedJournal,
  processMissionEvent,
  purchaseMallItem,
  releasePlayerSeats,
  repairSubstationOutage,
  resolveAmbienceZone,
  setCityBusDestination,
  setWeatherTarget,
  solveUndergroundPuzzle,
  stepBusRoute,
  stepWeatherState,
  stepWorldClock,
  sumCounts,
  toggleSmartHomeAppliance,
  traverseUndergroundTunnel,
  updateSmartBuilding,
  type AirportCheckInState,
  type AudioPreferences,
  type CityCivicAndFestivalState,
  type CityInfraAndHomeState,
  type CityScienceAndLifeState,
  type PortOperationsState,
  type SmartBuildingState,
  type CameraFollowMode,
  type CameraSmoothingPreset,
  type EffectQuality,
  type ExtendedCameraPrefs,
  type FoodOrderRecord,
  type IndiaRegionDef,
  type IndiaZone,
  type MissionEvent,
  type PersistedChennaiJournal,
  type PersistedCityActivities,
  type PersistedExpeditionState,
  type ResourceSiteDef,
  type SchoolStoryFlags,
  type SyncedBusState,
  type WeatherState,
  type WeatherType,
  type WorldClockState,
} from "@moon-paati/game-core";
import { playSfx } from "@/lib/audio";
import { PHASE13Z_AUDIO } from "@/components/graphics/phase13zAudio";
import {
  EARTH_VOICE_ENGINE,
  EARTH_VOICE_CONFIGS,
  formatSubtitleDisplayText,
  resolveCharacterIdFromSpeaker,
  type VoiceLanguage,
  type VoiceMood,
} from "@/lib/earthVoiceSystem";

function speakCharacterLine(
  speaker: string,
  text: string,
  muted: boolean,
  mood: VoiceMood = "normal",
  lang: VoiceLanguage = "en",
  volume = 0.9
) {
  EARTH_VOICE_ENGINE.speak({ speaker, text, mood, lang, muted, volume });
}
import { CinematicIntro } from "@/components/intro/CinematicIntro";
import { cityAmbience } from "@/lib/cityAmbience";
import { CityMultiplayerClient, type MpConnectionState } from "@/lib/cityMultiplayerClient";
import type { CitySyncSnapshot } from "@moon-paati/game-core";
import type { RemotePlayerState } from "@moon-paati/shared-types";
import { Award, ArrowRight, BookOpen, Bus, Camera, ChevronDown, ChevronUp, Coffee, Globe2, Heart, LogOut, MapPin, Pause, Rocket, Settings, Sparkles, Users, Volume2, VolumeX, Wifi, WifiOff, X } from "lucide-react";

const EarthWorldScene = dynamic(() => import("@/components/earth/EarthWorldScene"), {
  ssr: false,
});
const SpacecraftAssemblyView = dynamic(() => import("@/components/earth/SpacecraftAssemblyView"), {
  ssr: false,
});
const SpacecraftAssemblyCinematic = dynamic(() => import("@/components/earth/SpacecraftAssemblyCinematic"), {
  ssr: false,
});
const ExtractionMinigameModal = dynamic(() => import("@/components/earth/ExtractionMinigameModal"), {
  ssr: false,
});

export default function EarthStoryPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(1);
  const [certEarned, setCertEarned] = useState(false);
  const [pos, setPos] = useState({ x: 16, z: 108 });
  const [playerRotY, setPlayerRotY] = useState(Math.PI);
  const [touchMove, setTouchMove] = useState({ x: 0, z: 0 });
  const [touchJump, setTouchJump] = useState(false);
  const [touchSprint, setTouchSprint] = useState(false);
  const [isMobilePortrait, setIsMobilePortrait] = useState(false);
  const [portraitDismissed, setPortraitDismissed] = useState(false);
  const [crawlActive, setCrawlActive] = useState(false);
  const [rideActive, setRideActive] = useState(false);
  const [climbTrigger, setClimbTrigger] = useState(0);
  const [nearBuilding, setNearBuilding] = useState<EarthBuildingDef | null>(null);
  const [nearResourceSite, setNearResourceSite] = useState<ResourceSiteDef | null>(null);
  const voiceLang: VoiceLanguage = "en";
  const lastDrivingCueRef = React.useRef<string>("");
  const [insideBuilding, setInsideBuilding] = useState<EarthBuildingDef | null>(null);
  const [savedOutdoorPos, setSavedOutdoorPos] = useState<[number, number]>([16, 108]);
  const [debugColliders, setDebugColliders] = useState(false);
  const [streamedCount, setStreamedCount] = useState(2);
  const [schoolFlags, setSchoolFlags] = useState<SchoolStoryFlags>(INITIAL_SCHOOL_STORY_FLAGS);
  const [launcherCountdown, setLauncherCountdown] = useState<number | null>(null);

  // Phase 13E: Dynamic Living City Simulation State (offline, persisted to moonpaati_city_sim_v1)
  const [simClock, setSimClock] = useState<WorldClockState>(INITIAL_WORLD_CLOCK);
  const [simWeather, setSimWeather] = useState<WeatherState>(INITIAL_WEATHER_STATE);
  const [audioPrefs, setAudioPrefs] = useState<AudioPreferences>(DEFAULT_AUDIO_PREFERENCES);
  const audioMutedRef = React.useRef(audioPrefs.muted);
  audioMutedRef.current = audioPrefs.muted;
  const [showMobileHudChips, setShowMobileHudChips] = useState(false);
  const [completedDynMissions, setCompletedDynMissions] = useState<string[]>([]);
  const [showSimDebug, setShowSimDebug] = useState(false);

  // Phase 13F: Interactive Tea Stall / Food Court Ordering, Seating & Playable City Bus
  const [showFoodModal, setShowFoodModal] = useState(false);
  const [activeVendorId, setActiveVendorId] = useState(CITY_VENDORS[0].id);
  const [orderQty, setOrderQty] = useState<Record<string, number>>({});
  const [cityOrders, setCityOrders] = useState<FoodOrderRecord[]>([]);
  const [foodSeats, setFoodSeats] = useState<Record<string, string>>({});
  const [foodNotice, setFoodNotice] = useState<string | null>(null);
  const [showBusModal, setShowBusModal] = useState(false);
  const [soloBus, setSoloBus] = useState<SyncedBusState>(() => createInitialSyncedBus());
  const [drivingBus, setDrivingBus] = useState(false);
  const [busNotice, setBusNotice] = useState<string | null>(null);
  const [cityActivities, setCityActivities] = useState<PersistedCityActivities>(INITIAL_CITY_ACTIVITIES);
  const processedReqRef = React.useRef<Set<string>>(new Set());
  const SOLO_PLAYER_ID = "solo_rex";

  // Phase 13G: Live Online Multiplayer Client & Remote Players (falls back cleanly to Solo when offline)
  const mpClientRef = React.useRef<CityMultiplayerClient | null>(null);
  const [mpState, setMpState] = useState<MpConnectionState>("offline");
  const [mpRoomCode, setMpRoomCode] = useState<string | null>(null);
  const [mpJoinInput, setMpJoinInput] = useState("");
  const [mpPlayers, setMpPlayers] = useState<RemotePlayerState[]>([]);
  const [mpNotice, setMpNotice] = useState<string | null>(null);
  const [showMpModal, setShowMpModal] = useState(false);
  const localPlayerIdRef = React.useRef<string>(`rex_${Math.random().toString(36).slice(2, 8)}`);
  const isLocalAboardBus = soloBus.passengers.some(
    (p) => p.playerId === SOLO_PLAYER_ID || p.playerId === localPlayerIdRef.current
  );

  // Phase 13I: Feature-gated multiplayer (default false -> Coming Soon) + Exploration Journal
  const mpEnabled = useMemo(() => isMultiplayerEnabled(), []);
  const [showJournal, setShowJournal] = useState(false);
  const [journalTab, setJournalTab] = useState<"chapters" | "discoveries" | "npcs" | "badges">("chapters");
  const [journal, setJournal] = useState<PersistedChennaiJournal>(INITIAL_CHENNAI_JOURNAL);
  const [discoveryToast, setDiscoveryToast] = useState<string | null>(null);
  const [npcReplyId, setNpcReplyId] = useState<string | null>(null);
  const [celebrationToast, setCelebrationToast] = useState<{ title: string; detail: string; kind: "mission" | "achievement" } | null>(null);

  // Phase 13L: Premium Camera Settings Drawer (persisted to moonpaati_camera_prefs_v1)
  const [showCameraDrawer, setShowCameraDrawer] = useState(false);
  const [cameraPrefs, setCameraPrefs] = useState<ExtendedCameraPrefs>(DEFAULT_EXTENDED_CAMERA_PREFS);
  const [cameraResetTick, setCameraResetTick] = useState(0);

  // Phase 13AF: Moon-World Parity HUD, Settings, Pause & Touch Controls
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [settingsTab, setSettingsTab] = useState<"controls" | "camera" | "graphics" | "audio">("controls");
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [showHudMenu, setShowHudMenu] = useState(false);
  const [showTransitModal, setShowTransitModal] = useState(false);
  const [showCityOpsModal, setShowCityOpsModal] = useState(false);
  const [showScienceModal, setShowScienceModal] = useState(false);
  const [showInfraModal, setShowInfraModal] = useState(false);
  const [showCivicModal, setShowCivicModal] = useState(false);
  const [scienceState, setScienceState] = useState<CityScienceAndLifeState>(() => createInitialCityScienceState());
  const [infraState, setInfraState] = useState<CityInfraAndHomeState>(() => createInitialCityInfraState());
  const [civicState, setCivicState] = useState<CityCivicAndFestivalState>(() => createInitialCivicState());
  const [airportState, setAirportState] = useState<AirportCheckInState>(() => createInitialAirportState());
  const [portState, setPortState] = useState<PortOperationsState>(() => createInitialPortState());
  const [smartBuildings, setSmartBuildings] = useState<Record<string, SmartBuildingState>>(() => createInitialSmartBuildings());
  const [taxiState, setTaxiState] = useState<AutonomousTaxiState>(() => createInitialAutonomousTaxi());
  const [teleportTarget, setTeleportTarget] = useState<{ pos: [number, number]; seq: number } | null>(null);
  const [trackerCollapsed, setTrackerCollapsed] = useState(false);
  const [hudSettings, setHudSettings] = useState<EarthHudSettings>(DEFAULT_EARTH_HUD_SETTINGS);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [localWaypoint, setLocalWaypoint] = useState<{ pos: [number, number, number]; label: string } | null>(null);

  // Phase 13N/13O: 36-Region Indian Expedition, 500-Component Manifest, Gautham PA & 7-Stage Spacecraft Assembly
  const [showExpedition, setShowExpedition] = useState(false);
  const [showAssemblyCinematic, setShowAssemblyCinematic] = useState(false);
  const [assemblyFilmWatched, setAssemblyFilmWatched] = useState(false);
  const LIVING_WORLD_STORAGE_KEY = "moonpaati_living_world_v1";
  const [livingWorld, setLivingWorld] = useState<LivingWorldSaveState>(createInitialLivingWorldState);
  const [livingWorldHydrated, setLivingWorldHydrated] = useState(false);
  const [showLivingWorldModal, setShowLivingWorldModal] = useState(false);
  const [expTab, setExpTab] = useState<"manifest" | "regions" | "hq" | "gautham" | "hangar">("manifest");
  const [expedition, setExpedition] = useState<PersistedExpeditionState>(INITIAL_EXPEDITION_STATE);
  const [expNotice, setExpNotice] = useState<string | null>(null);
  const [activeExtractSite, setActiveExtractSite] = useState<ResourceSiteDef | null>(null);
  const [expandedRegionInfo, setExpandedRegionInfo] = useState<string | null>(null);
  const totalCollected500 = useMemo(() => getTotalAccountedComponents(expedition), [expedition]);
  const gauthamBriefing = useMemo(() => buildGauthamBriefing(expedition), [expedition]);
  const gauthamSchedule = useMemo(() => getGauthamScheduleEntry(simClock.hour), [simClock.hour]);
  const expeditionInvariant = useMemo(() => assertExpeditionInvariant(expedition), [expedition]);
  const launchGate = useMemo(() => canStartLaunch(expedition), [expedition]);
  const campaignStage = useMemo(
    () => getCampaignStageStatus(expedition, schoolFlags.loshFirstMeetingCompleted, certEarned),
    [expedition, schoolFlags.loshFirstMeetingCompleted, certEarned]
  );
  const activeMituGauthamDialogue = useMemo(() => {
    if (expedition.spacecraftCompleted) return DR_MITU_GAUTHAM_DIALOGUES[2];
    if (gauthamBriefing.remainingToCollect === 0) return DR_MITU_GAUTHAM_DIALOGUES[1];
    return DR_MITU_GAUTHAM_DIALOGUES[0];
  }, [expedition.spacecraftCompleted, gauthamBriefing.remainingToCollect]);

  const expeditionLoadedRef = useRef(false);
  const expeditionRef = useRef(expedition);
  expeditionRef.current = expedition;
  const extractionLockRef = useRef(false);

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(EXPEDITION_STORAGE_KEY) ?? "null");
      const hydrated = migratePersistedExpedition(raw);
      expeditionRef.current = hydrated;
      setExpedition(hydrated);
    } catch {
      // ignore invalid stored payload safely
    } finally {
      expeditionLoadedRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (!expeditionLoadedRef.current) return;
    try {
      localStorage.setItem(EXPEDITION_STORAGE_KEY, JSON.stringify(expedition));
    } catch {
      // ignore
    }
  }, [expedition]);

  const cameraLoadedRef = useRef(false);
  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(CAMERA_PREFS_STORAGE_KEY) ?? "null");
      setCameraPrefs(migrateExtendedCameraPrefs(raw));
    } catch {
      // ignore
    } finally {
      cameraLoadedRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (!cameraLoadedRef.current) return;
    try {
      localStorage.setItem(CAMERA_PREFS_STORAGE_KEY, JSON.stringify(cameraPrefs));
    } catch {
      // ignore
    }
  }, [cameraPrefs]);

  const activeStoryMission = useMemo(
    () => getActiveStoryMission(journal.completedMissionIds),
    [journal.completedMissionIds]
  );
  const activeBeacon = useMemo(
    () => (activeStoryMission ? MISSION_TARGET_COORDS[activeStoryMission.id] ?? null : null),
    [activeStoryMission]
  );
  const compassInfo = useMemo(
    () => (activeBeacon ? computeCompassBearing(pos.x, pos.z, activeBeacon.x, activeBeacon.z) : null),
    [activeBeacon, pos.x, pos.z]
  );

  const dispatchMissionEvent = React.useCallback(
    (event: MissionEvent, overrides?: { completedOrdersCount?: number; busTripsCompleted?: number; loshMet?: boolean }) => {
      setJournal((prev) => {
        const res = processMissionEvent(event, {
          journal: prev,
          completedOrdersCount: overrides?.completedOrdersCount ?? cityActivities.completedOrderIds.length,
          busTripsCompleted: overrides?.busTripsCompleted ?? cityActivities.busTripsCompleted,
          loshMet: overrides?.loshMet ?? schoolFlags.loshFirstMeetingCompleted,
        });
        if (res.newlyCompletedMissionIds.length > 0) {
          const m = CHENNAI_CAMPAIGN_MISSIONS.find((x) => x.id === res.newlyCompletedMissionIds[0]);
          if (m) {
            if (!audioPrefs.muted) playSfx("success");
            setCelebrationToast({ title: `Mission Complete: ${m.title}`, detail: `+${m.rewardXp} XP${m.rewardBadge ? ` • Badge: ${m.rewardBadge}` : ""}`, kind: "mission" });
            setTimeout(() => setCelebrationToast(null), 4500);
          }
        } else if (res.newlyUnlockedAchievementIds.length > 0) {
          const a = CHENNAI_ACHIEVEMENTS.find((x) => x.id === res.newlyUnlockedAchievementIds[0]);
          if (a) {
            if (!audioPrefs.muted) playSfx("success");
            setCelebrationToast({ title: `Achievement Unlocked: ${a.title}`, detail: a.description, kind: "achievement" });
            setTimeout(() => setCelebrationToast(null), 4500);
          }
        }
        return res.nextJournal;
      });
    },
    [audioPrefs.muted, cityActivities.completedOrderIds.length, cityActivities.busTripsCompleted, schoolFlags.loshFirstMeetingCompleted]
  );

  const openBusinessesCount = useMemo(
    () => CHENNAI_BUSINESSES.filter((b) => getBusinessState(b, simClock.hour).isOpen).length,
    [simClock.hour]
  );
  const eligibleMissions = useMemo(
    () =>
      DYNAMIC_CITY_MISSIONS.filter(
        (m) =>
          !completedDynMissions.includes(m.id) &&
          evaluateMissionEligibility(m, { hour: simClock.hour, rainIntensity: simWeather.rainIntensity })
      ),
    [completedDynMissions, simClock.hour, simWeather.rainIntensity]
  );

  // Phase 13G/13I: Initialize CityMultiplayerClient ONLY when NEXT_PUBLIC_MULTIPLAYER_ENABLED=true
  useEffect(() => {
    if (!mpEnabled) return;
    const client = new CityMultiplayerClient();
    mpClientRef.current = client;
    const unsubState = client.onStateChange((st, detail) => {
      setMpState(st);
      if (detail) setMpNotice(detail);
      if (st === "in_room" && detail) setMpRoomCode(detail);
      if (st === "disconnected" || st === "connected") {
        setMpRoomCode(null);
        setMpPlayers([]);
      }
    });
    const unsubMsg = client.onMessage((msg) => {
      if (msg.type === "room_joined") {
        setMpRoomCode(msg.roomCode);
        setMpPlayers(msg.players.filter((p) => p.playerId !== localPlayerIdRef.current));
        const snap = msg.city as CitySyncSnapshot | undefined;
        if (snap) {
          setSimClock(snap.clock);
          setSoloBus(snap.bus);
          setCityOrders(snap.orders);
          setFoodSeats(snap.foodCourtSeats);
        }
      } else if (msg.type === "player_joined") {
        setMpPlayers((prev) =>
          msg.player.playerId === localPlayerIdRef.current
            ? prev
            : [...prev.filter((p) => p.playerId !== msg.player.playerId), msg.player]
        );
        setMpNotice(`${msg.player.displayName} joined the room.`);
      } else if (msg.type === "player_left") {
        setMpPlayers((prev) => prev.filter((p) => p.playerId !== msg.playerId));
      } else if (msg.type === "player_state") {
        if (msg.player.playerId === localPlayerIdRef.current) return;
        setMpPlayers((prev) => [...prev.filter((p) => p.playerId !== msg.player.playerId), msg.player]);
      } else if (msg.type === "city_state") {
        const snap = msg.city as CitySyncSnapshot | undefined;
        if (snap) {
          setSimClock(snap.clock);
          setSimWeather((w) => ({
            ...w,
            current: snap.weather.current,
            target: snap.weather.target,
            rainIntensity: snap.weather.rainIntensity,
            cloudCover: snap.weather.cloudCover,
            roadWetness: snap.weather.roadWetness,
          }));
          setSoloBus(snap.bus);
          setCityOrders(snap.orders);
          setFoodSeats(snap.foodCourtSeats);
        }
      } else if (msg.type === "city_action_result" && msg.message) {
        setMpNotice(msg.message);
      }
    });
    return () => {
      unsubState();
      unsubMsg();
      client.disconnect();
    };
  }, []);

  // Phase 13I: Load & save Chennai Exploration Journal (preserves all earlier save keys)
  const journalLoadedRef = useRef(false);
  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(JOURNAL_STORAGE_KEY) ?? "null");
      setJournal(migratePersistedJournal(raw));
    } catch {
      // ignore
    } finally {
      journalLoadedRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (!journalLoadedRef.current) return;
    try {
      localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(journal));
    } catch {
      // ignore
    }
  }, [journal]);

  // Broadcast local Rex movement when in an online multiplayer room (throttled ~15Hz)
  useEffect(() => {
    if (mpState !== "in_room" || !mpClientRef.current) return;
    mpClientRef.current.sendMovement({
      x: pos.x,
      y: 0,
      z: pos.z,
      rotationY: 0,
      animation: "idle",
    });
  }, [pos.x, pos.z, mpState]);

  // Phase 13E & 13F: 1 Hz simulation tick (zero per-frame React re-renders)
  useEffect(() => {
    const id = window.setInterval(() => {
      setSimClock((c) => stepWorldClock(c, 1.0, c.realTimeMode ? new Date() : undefined));
      setSimWeather((w) => {
        const next = stepWeatherState(w, 1.0);
        if (next.lightningFlash > 0.85 && w.lightningFlash < 0.5) {
          cityAmbience.playThunder();
        }
        return next;
      });
      setSoloBus((b) => {
        const nextRoute = stepBusRoute(b, 0.05, 9.2);
        return { ...b, ...nextRoute, doorsOpen: nextRoute.dwellTimer > 0 && nextRoute.speed === 0 };
      });
      setCityOrders((prev) => {
        if (prev.length === 0) return prev;
        const copy = prev.map((o) => ({ ...o }));
        advanceCityOrders(copy, 1.0);
        return copy;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const cityActLoadedRef = useRef(false);
  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(CITY_ACTIVITY_STORAGE_KEY) ?? "null");
      setCityActivities(migratePersistedCityActivities(raw));
    } catch {
      // ignore
    } finally {
      cityActLoadedRef.current = true;
    }
    try {
      const lwRaw = JSON.parse(localStorage.getItem(LIVING_WORLD_STORAGE_KEY) ?? "null");
      if (lwRaw) setLivingWorld(migrateLivingWorldState(lwRaw));
    } catch {
      // ignore
    } finally {
      setLivingWorldHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!livingWorldHydrated) return;
    try {
      localStorage.setItem(LIVING_WORLD_STORAGE_KEY, JSON.stringify(livingWorld));
    } catch {
      // ignore quota
    }
  }, [livingWorld, livingWorldHydrated]);

  useEffect(() => {
    if (!cityActLoadedRef.current) return;
    try {
      localStorage.setItem(CITY_ACTIVITY_STORAGE_KEY, JSON.stringify(cityActivities));
    } catch {
      // ignore
    }
  }, [cityActivities]);

  // Update procedural WebAudio ambience & persist simulation snapshot cleanly
  useEffect(() => {
    const zone = resolveAmbienceZone({
      x: pos.x,
      z: pos.z,
      insideBuildingId: insideBuilding?.id ?? null,
    });
    cityAmbience.update({
      zone,
      rainIntensity: simWeather.rainIntensity,
      trafficDensity: getTrafficDensityMultiplier(simClock.hour),
      indoors: Boolean(insideBuilding),
    });
  }, [pos.x, pos.z, insideBuilding, simWeather.rainIntensity, simClock.hour]);

  useEffect(() => {
    const saveTimer = window.setTimeout(() => {
      try {
        localStorage.setItem(
          CITY_SIM_STORAGE_KEY,
          JSON.stringify({
            hour: simClock.hour,
            day: simClock.day,
            weather: simWeather.target,
            roadWetness: simWeather.roadWetness,
            completedMissionIds: completedDynMissions,
            audio: audioPrefs,
          })
        );
      } catch {
        // ignore quota errors
      }
    }, 800);
    return () => window.clearTimeout(saveTimer);
  }, [simClock.hour, simClock.day, simWeather.target, simWeather.roadWetness, completedDynMissions, audioPrefs]);

  // Morning Routine at Rex's Adyar Home
  const [morningDone, setMorningDone] = useState<{ phone: boolean; breakfast: boolean }>({
    phone: false,
    breakfast: false,
  });

  // Rex–LOSH Relationship & Companion State
  const [loshFollowing, setLoshFollowing] = useState(true);
  const [relationship, setRelationship] = useState({ trust: 15, friendship: 20, memories: 1 });
  const loshStage = useMemo(
    () => getLoshRelationshipStage(relationship.trust, schoolFlags.loshFirstMeetingCompleted),
    [relationship.trust, schoolFlags.loshFirstMeetingCompleted]
  );
  const [showLoshMenu, setShowLoshMenu] = useState(false);

  // Full-Screen India World Map Modal & Playable Region State
  const [showIndiaMap, setShowIndiaMap] = useState(false);
  const [zoneFilter, setZoneFilter] = useState<"All" | IndiaZone>("All");
  const [activeRegionId, setActiveRegionId] = useState<string>("tn");

  useEffect(() => {
    setNearBuilding(null);
    setNearResourceSite(null);
  }, [activeRegionId]);
  const [selectedRegion, setSelectedRegion] = useState<IndiaRegionDef>(
    INDIA_REGIONS_36.find((r) => r.id === "tn") ?? INDIA_REGIONS_36[0]
  );

  const hqProximity = useMemo(
    () => canInteractWithWildarionHQ(activeRegionId, pos, HQ_INTERACTION_RADIUS_M),
    [activeRegionId, pos]
  );

  const expeditionSummary = useMemo(() => {
    const accounted = getTotalAccountedComponents(expedition);
    return {
      collected: accounted,
      carried: sumCounts(expedition.carried),
      deposited: sumCounts(expedition.deposited),
      consumed: sumCounts(expedition.consumed),
      remaining: Math.max(0, TOTAL_REQUIRED_COMPONENTS - accounted),
    };
  }, [expedition]);

  const openResourceExtraction = (site: ResourceSiteDef) => {
    const prox = canInteractWithResourceSite(
      site,
      activeRegionId,
      pos,
      EXTRACTION_INTERACTION_RADIUS_M
    );
    if (!prox.ok) {
      setExpNotice(prox.error ?? "Move closer to the resource site to extract.");
      setDialogue({
        speaker: "GAUTHAM",
        title: "Out of Extraction Range",
        text: prox.error ?? "Move closer to the resource compound to begin extraction.",
        stepNum: step,
        mood: "warning",
      });
      return;
    }
    if (expeditionRef.current.collectedSiteIds.includes(site.id)) {
      setExpNotice(`${site.name} has already been fully extracted.`);
      return;
    }
    extractionLockRef.current = false;
    setActiveExtractSite(site);
  };

  // Support direct ?region=<id> deep links into any of the 36 State/UT worlds
  useEffect(() => {
    if (typeof window === "undefined") return;
    const req = new URLSearchParams(window.location.search).get("region");
    if (req) {
      const hit = INDIA_REGIONS_36.find((r) => r.id === req);
      if (hit) {
        setActiveRegionId(hit.id);
        setSelectedRegion(hit);
      }
    }
  }, []);

  // Wire Phase 13Z procedural ambient audio (gesture unlock, mute sync, biome/HQ zone switch)
  useEffect(() => {
    const onUnlock = () => {
      PHASE13Z_AUDIO.unlock();
      PHASE13Z_AUDIO.setMuted(audioMutedRef.current);
    };
    window.addEventListener("pointerdown", onUnlock, { once: true });
    window.addEventListener("keydown", onUnlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", onUnlock);
      window.removeEventListener("keydown", onUnlock);
      PHASE13Z_AUDIO.startAmbience("silent");
    };
  }, []);

  useEffect(() => {
    PHASE13Z_AUDIO.setMuted(audioPrefs.muted);
    PHASE13Z_AUDIO.setRainIntensity(simWeather.rainIntensity);
    const biome = INDIA_REGIONS_36.find((r) => r.id === activeRegionId)?.biome ?? "";
    if (activeRegionId === "tn" && pos.z < -265) {
      PHASE13Z_AUDIO.startAmbience("hq");
    } else if (/coastal|island|backwater/i.test(biome)) {
      PHASE13Z_AUDIO.startAmbience("coastal");
    } else if (/himalay|mountain|alpine|ladakh|high/i.test(biome)) {
      PHASE13Z_AUDIO.startAmbience("mountain");
    } else if (/tea|forest|rainforest|valley/i.test(biome)) {
      PHASE13Z_AUDIO.startAmbience("forest");
    } else {
      PHASE13Z_AUDIO.startAmbience("earth");
    }
  }, [activeRegionId, pos.z, audioPrefs.muted, simWeather.rainIntensity]);
  const activeRegion = useMemo(
    () => INDIA_REGIONS_36.find((r) => r.id === activeRegionId) ?? INDIA_REGIONS_36[0],
    [activeRegionId]
  );
  const activeRegionSites = useMemo(
    () => REGIONAL_EXPEDITIONS_36.find((r) => r.regionId === activeRegionId)?.sites ?? [],
    [activeRegionId]
  );
  const completedRegionIds = useMemo(
    () =>
      REGIONAL_EXPEDITIONS_36.filter((r) =>
        r.sites.every((s) => expedition.collectedSiteIds.includes(s.id))
      ).map((r) => r.regionId),
    [expedition.collectedSiteIds]
  );
  const nextPendingSite = useMemo(() => {
    const localNext = activeRegionSites.find((s) => !expedition.collectedSiteIds.includes(s.id));
    if (localNext) return localNext;
    for (const exp of REGIONAL_EXPEDITIONS_36) {
      const hit = exp.sites.find((s) => !expedition.collectedSiteIds.includes(s.id));
      if (hit) return hit;
    }
    return null;
  }, [activeRegionSites, expedition.collectedSiteIds]);
  const showTouchControls =
    hudSettings.touchControlsMode === "on" ||
    (hudSettings.touchControlsMode === "auto" && isTouchDevice);
  const futuristicDistrict = useMemo(
    () => resolveFuturisticDistrict(pos.x, pos.z),
    [pos.x, pos.z]
  );
  const trafficTelemetry = useMemo(
    () => getCityTrafficTelemetry(simClock.hour, Math.floor(simClock.hour * 3600)),
    [simClock.hour]
  );

  useEffect(() => {
    if (taxiState.status !== "en_route") return;
    const iv = window.setInterval(() => {
      setTaxiState((prev) => {
        const next = stepAutonomousTaxi(prev, 0.1, 40);
        if (next.status === "arrived") {
          setTeleportTarget((t) => ({ pos: [next.targetX, next.targetZ], seq: (t?.seq ?? 0) + 1 }));
          setDiscoveryToast(`EV Taxi arrived at ${next.targetName} (₹${next.fareInr})`);
          window.setTimeout(() => setDiscoveryToast(null), 3500);
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(iv);
  }, [taxiState.status]);

  // Automatic single-award proximity discovery & rain/night exploration tracking
  useEffect(() => {
    if (activeRegionId !== "tn") return;
    const hit = checkProximityDiscoveries(pos.x, pos.z, journal.discoveredIds);
    const inRain = simWeather.rainIntensity >= 0.2 && !insideBuilding;
    const atNight = simClock.hour >= 19 || simClock.hour < 5;
    if (hit || (inRain && !journal.exploredInRain) || (atNight && !journal.exploredAtNight)) {
      setJournal((prev) => {
        const nextDisc = hit && !prev.discoveredIds.includes(hit.id)
          ? [...prev.discoveredIds, hit.id]
          : prev.discoveredIds;
        const nextDist = hit && !prev.visitedDistricts.includes(hit.districtId)
          ? [...prev.visitedDistricts, hit.districtId]
          : prev.visitedDistricts;
        const nextXp = prev.totalDiscoveryXp + (hit && !prev.discoveredIds.includes(hit.id) ? hit.rewardXp : 0);
        const nextRain = prev.exploredInRain || inRain;
        const nextNight = prev.exploredAtNight || atNight;
        const unlocked = evaluateUnlockedAchievements({
          discoveredIds: nextDisc,
          visitedDistricts: nextDist,
          completedOrdersCount: cityActivities.completedOrderIds.length,
          busTripsCompleted: cityActivities.busTripsCompleted,
          exploredInRain: nextRain,
          exploredAtNight: nextNight,
          loshMet: schoolFlags.loshFirstMeetingCompleted,
        }).map((a) => a.id);
        return {
          ...prev,
          discoveredIds: nextDisc,
          visitedDistricts: nextDist,
          totalDiscoveryXp: nextXp,
          exploredInRain: nextRain,
          exploredAtNight: nextNight,
          unlockedAchievementIds: Array.from(new Set([...prev.unlockedAchievementIds, ...unlocked])),
        };
      });
      if (hit) {
        setDiscoveryToast(`Discovered: ${hit.name} (+${hit.rewardXp} XP)`);
        setTimeout(() => setDiscoveryToast(null), 4000);
        dispatchMissionEvent({ type: "PLAYER_DISCOVERED_LOCATION", targetId: hit.id });
      }
      if (inRain && !journal.exploredInRain) {
        dispatchMissionEvent({ type: "WEATHER_EXPLORED_RAIN" });
      }
      if (atNight && !journal.exploredAtNight) {
        dispatchMissionEvent({ type: "TIME_EXPLORED_NIGHT" });
      }
    }
  }, [pos.x, pos.z, activeRegionId, insideBuilding, simWeather.rainIntensity, simClock.hour, journal.discoveredIds, journal.exploredInRain, journal.exploredAtNight, cityActivities.completedOrderIds.length, cityActivities.busTripsCompleted, schoolFlags.loshFirstMeetingCompleted, dispatchMissionEvent]);

  const [dialogue, setDialogue] = useState<{
    speaker: string;
    title: string;
    text: string;
    stepNum: number;
    mood?: VoiceMood;
  } | null>({
    speaker: "DR. MITU • SPACEPORT",
    title: "Mission: Spaceport & 500 Components",
    text: "Rex, report to Wildarion Spaceport HQ. We need 500 spacecraft components from 72 Indian locations — meet LOSH at City School on the way!",
    stepNum: 0,
    mood: "normal",
  });

  useEffect(() => {
    if (!dialogue) return;
    speakCharacterLine(
      dialogue.speaker,
      dialogue.text,
      audioPrefs.muted,
      dialogue.mood ?? "normal",
      voiceLang,
      audioPrefs.masterVolume
    );
  }, [dialogue, audioPrefs.muted, audioPrefs.masterVolume, voiceLang]);

  // Contextual LOSH passenger voice lines while driving together past Chennai landmarks
  useEffect(() => {
    if (!rideActive || activeRegionId !== "tn" || !(step >= 3 && loshFollowing)) return;
    let cueId = "";
    let line = "";
    if (pos.z < -360) {
      cueId = "drive_spaceport";
      line = "Look ahead Rex, Wildarion Spaceport Pad! Dr. Mitu and the team are waiting for us.";
    } else if (pos.z < -265) {
      cueId = "drive_hq";
      line = "Approaching Wildarion Space HQ. We can hand over recovered components to Dr. Mitu here.";
    } else if (pos.x > 165) {
      cueId = "drive_marina";
      line = "The Bay of Bengal sparkles along Marina Road! Driving out here feels so peaceful.";
    } else if (pos.z > -155 && pos.z < -95 && Math.abs(pos.x) < 60) {
      cueId = "drive_mylapore";
      line = "Look at Mylapore Temple and the plaza fountains beside Anna Salai, Rex!";
    }
    if (cueId && lastDrivingCueRef.current !== cueId) {
      lastDrivingCueRef.current = cueId;
      setDialogue({
        speaker: "LOSH",
        title: "Driving With LOSH",
        text: line,
        stepNum: step,
        mood: "driving",
      });
    }
  }, [rideActive, activeRegionId, step, loshFollowing, pos.x, pos.z]);

  useEffect(() => {
    setHudSettings(loadEarthHudSettings());
    const checkTouch = () => {
      const coarse = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
      setIsTouchDevice(coarse || window.innerWidth < 1024 || "ontouchstart" in window);
      setIsMobilePortrait(window.innerWidth < 900 && window.innerHeight > window.innerWidth);
    };
    checkTouch();
    window.addEventListener("resize", checkTouch);
    window.addEventListener("orientationchange", checkTouch);
    const onEsc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (showIndiaMap) { setShowIndiaMap(false); return; }
      if (showSettingsModal) { setShowSettingsModal(false); return; }
      setShowPauseModal((p) => !p);
    };
    window.addEventListener("keydown", onEsc);
    return () => {
      window.removeEventListener("resize", checkTouch);
      window.removeEventListener("orientationchange", checkTouch);
      window.removeEventListener("keydown", onEsc);
    };
  }, [showIndiaMap, showSettingsModal]);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("moonpaati_earth_rex_v1") ??
        localStorage.getItem("moonpaati_earth_losh_v1") ??
        "null"
      );
      if (saved?.step) setStep(saved.step);
      if (saved?.certEarned) setCertEarned(true);
      if (saved?.relationship) setRelationship(saved.relationship);
      if (saved?.schoolFlags) setSchoolFlags(saved.schoolFlags);
    } catch {
      // ignore
    }
    try {
      const simRaw = JSON.parse(localStorage.getItem(CITY_SIM_STORAGE_KEY) ?? "null");
      const migrated = migratePersistedCitySim(simRaw);
      setSimClock((c) => ({ ...c, hour: migrated.hour, day: migrated.day }));
      setSimWeather((w) => setWeatherTarget({ ...w, roadWetness: migrated.roadWetness }, migrated.weather, true));
      setAudioPrefs(migrated.audio);
      setCompletedDynMissions(migrated.completedMissionIds);
      cityAmbience.setPreferences(migrated.audio);
    } catch {
      // ignore
    }
    // Capability-aware quality profile (CPU cores + deviceMemory + viewport width)
    if (typeof window !== "undefined") {
      const nav = navigator as Navigator & { deviceMemory?: number };
      const quality = detectQualityProfile({
        viewportWidth: window.innerWidth,
        hardwareConcurrency: nav.hardwareConcurrency,
        deviceMemoryGb: nav.deviceMemory,
      });
      setSimWeather((w) => ({ ...w, quality }));
    }
    // Enable dev-only simulation debug panel only on explicit ?debug=1 or dev mode F9
    if (typeof window !== "undefined" && window.location.search.includes("debug=1")) {
      setShowSimDebug(true);
    }
    const onGesture = () => cityAmbience.unlock();
    const onDebugKey = (e: KeyboardEvent) => {
      if (e.key === "F9" && process.env.NODE_ENV !== "production") {
        setShowSimDebug((s) => !s);
      }
    };
    window.addEventListener("pointerdown", onGesture, { once: true });
    window.addEventListener("keydown", onGesture, { once: true });
    window.addEventListener("keydown", onDebugKey);
    return () => {
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
      window.removeEventListener("keydown", onDebugKey);
      cityAmbience.dispose();
    };
  }, []);

  // Keyboard shortcuts: Crawl (C), Drive Car (V), Collider Debug (B), Extract Resource (F)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "c") setCrawlActive((c) => !c);
      if (k === "v") setRideActive((r) => !r);
      if (k === "b") setDebugColliders((d) => !d);
      if (k === "f" && nearResourceSite) openResourceExtraction(nearResourceSite);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [nearResourceSite]);

  // In-scene Wildarion Launcher auto-redirect directly to /campaign ONLY after full 500 + 7-stage completion
  useEffect(() => {
    if (launcherCountdown === null) return;
    if (!launchGate.ok) {
      setLauncherCountdown(null);
      setExpNotice(launchGate.reason ?? "Complete the 500-component expedition & 7-stage assembly first.");
      setShowExpedition(true);
      return;
    }
    if (launcherCountdown <= 0) {
      if (!assemblyFilmWatched) {
        setLauncherCountdown(null);
        setShowAssemblyCinematic(true);
        return;
      }
      router.push("/campaign");
      return;
    }
    const t = setTimeout(() => setLauncherCountdown((c) => (c !== null ? c - 1 : null)), 1000);
    return () => clearTimeout(t);
  }, [launcherCountdown, launchGate.ok, launchGate.reason, assemblyFilmWatched, router]);

  const currentObj = EARTH_STORY_OBJECTIVES[Math.min(step - 1, EARTH_STORY_OBJECTIVES.length - 1)];
  const dist = Math.round(Math.hypot(pos.x - currentObj.pos[0], pos.z - currentObj.pos[2]));
  const district =
    pos.z < -380
      ? "Wildarion Spaceport"
      : pos.z < -280
        ? "Guindy Research Park"
        : pos.x > 180
          ? "Marina Beach & ECR"
          : pos.z > 40
            ? "Adyar Residential"
            : pos.x < -70 && pos.z > -110
              ? "Anna Nagar • City School"
              : pos.x > 70 && pos.z > -110
                ? "T. Nagar Bazaar"
                : pos.x < -70
                  ? "Egmore Civic & Hospital"
                  : pos.x > 70
                    ? "Central Metro & Park"
                    : "Anna Salai • Mylapore";

  const persistProgress = (
    nextStep: number,
    earned: boolean,
    rel = relationship,
    flags = schoolFlags
  ) => {
    try {
      localStorage.setItem(
        "moonpaati_earth_rex_v1",
        JSON.stringify({ step: nextStep, certEarned: earned, relationship: rel, schoolFlags: flags })
      );
    } catch {
      // ignore
    }
  };

  const handleReach = (reachedStep: number) => {
    if (reachedStep !== step) return;
    const obj = EARTH_STORY_OBJECTIVES[reachedStep - 1];
    setDialogue({
      speaker: obj.speaker,
      title: obj.title,
      text: obj.dialogue,
      stepNum: reachedStep,
    });
    const nextStep = Math.min(EARTH_STORY_OBJECTIVES.length, step + 1);
    const earned = reachedStep >= EARTH_STORY_OBJECTIVES.length;
    setStep(nextStep);
    if (earned) {
      setCertEarned(true);
      setLauncherCountdown(3);
    }
    persistProgress(nextStep, earned || certEarned);
  };

  const filteredRegions = useMemo(
    () =>
      INDIA_REGIONS_36.filter((r) => zoneFilter === "All" || r.zone === zoneFilter),
    [zoneFilter]
  );

  // Phase 13AC — Luxury 15-Second Cinematic Opening Experience with Real Loading Progress
  if (!ready) {
    return <CinematicIntro onEnter={() => setReady(true)} />;
  }

  return (
    <div className="fixed inset-0 bg-[#38bdf8] overflow-hidden select-none">
      <EarthWorldScene
        touchMove={touchMove}
        touchJump={touchJump}
        touchSprint={touchSprint}
        activeStep={step}
        loshFollowing={loshFollowing}
        loshMet={schoolFlags.loshFirstMeetingCompleted}
        activeRegionId={activeRegionId}
        crawlActive={crawlActive}
        rideActive={rideActive}
        climbTrigger={climbTrigger}
        debugColliders={debugColliders}
        simHour={simClock.hour}
        rainIntensity={simWeather.rainIntensity}
        cloudCover={simWeather.cloudCover}
        roadWetness={simWeather.roadWetness}
        puddleAlpha={simWeather.puddleAlpha}
        lightningFlash={simWeather.lightningFlash}
        weatherQuality={simWeather.quality}
        remotePlayers={mpPlayers}
        syncedBus={mpState === "in_room" ? soloBus : null}
        aboardBus={isLocalAboardBus}
        drivingBus={drivingBus}
        taxiState={taxiState}
        teleportTarget={teleportTarget}
        constructionStages={civicState.constructionStages}
        activeBeacon={!insideBuilding && activeRegionId === "tn" ? activeBeacon : null}
        cameraPrefs={cameraPrefs}
        cameraResetTick={cameraResetTick}
        walkSpeedMult={hudSettings.walkSpeedMult}
        paused={showPauseModal || showIndiaMap || showSettingsModal}
        initialPos={savedOutdoorPos}
        insideBuilding={insideBuilding}
        collectedSiteIds={expedition.collectedSiteIds}
        siteCollectedCounts={expedition.siteCollectedCounts}
        onExitInterior={() => {
          setInsideBuilding(null);
          EARTH_VOICE_ENGINE.dispatchCommand("earth.exit_building");
        }}
        onNearResourceSite={(site) => {
          setNearResourceSite(site);
          if (site) {
            setExpedition((prev) => visitResourceSite(prev, site.id));
            const remaining = getSiteRemainingQuantity(expeditionRef.current, site.id);
            speakCharacterLine(
              "GAUTHAM",
              `Approaching ${site.name}. Press F or tap Extract to recover ${remaining} ${site.componentId.replace(/_/g, " ")}.`,
              audioPrefs.muted,
              "normal",
              voiceLang,
              audioPrefs.masterVolume
            );
          }
        }}
        onPedestrianGreet={(speaker, greeting) => {
          setDialogue({
            speaker,
            title: "Chennai Street",
            text: greeting,
            stepNum: step,
            mood: "normal",
          });
        }}
        onMeetLoshInSchool={() => {
          if (schoolFlags.loshFirstMeetingCompleted) return;
          const nextFlags: SchoolStoryFlags = {
            citySchoolVisited: true,
            loshFirstMeetingCompleted: true,
            schoolIntroductionCompleted: true,
          };
          setSchoolFlags(nextFlags);
          const nextStep = Math.max(step, 3);
          setStep(nextStep);
          persistProgress(nextStep, certEarned, relationship, nextFlags);
          dispatchMissionEvent({ type: "PLAYER_MET_LOSH_SCHOOL" }, { loshMet: true });
          setDialogue({
            speaker: "LOSH",
            title: "First Meeting — City School Library",
            text: "Hey Rex! I saw you reading the Space Atlas! I'm LOSH — want to team up for the aerospace project?",
            stepNum: 2,
          });
        }}
        onTriggerInteriorActivity={(act) =>
          setDialogue({
            speaker: step >= 3 && loshFollowing ? "REX & LOSH" : "REX",
            title: insideBuilding?.name ?? "Interior",
            text: `Completed inside ${insideBuilding?.name}: ${act}!`,
            stepNum: step,
          })
        }
        onPosUpdate={(x, z, rotY) => {
          setPos({ x, z });
          if (typeof rotY === "number") setPlayerRotY(rotY);
        }}
        onNearBuilding={setNearBuilding}
        onStreamUpdate={(d) => setStreamedCount(d.length)}
        onReachObjective={handleReach}
      />

      {/* TOP-LEFT: MOON-PARITY RADAR MINIMAP + PLAYER PORTRAIT / REGION / EXPEDITION */}
      <div className="pointer-events-none fixed top-3 left-3 flex items-start gap-3 z-30">
        <EarthMinimap
          playerPos={pos}
          playerRotY={playerRotY}
          activeRegionId={activeRegionId}
          activeRegion={activeRegion}
          districtLabel={activeRegionId === "tn" ? district : activeRegion.capital}
          activeWaypoint={
            localWaypoint?.pos ??
            (activeRegionId === "tn"
              ? [currentObj.pos[0], 0, currentObj.pos[2]]
              : activeRegionSites[0]
                ? [activeRegionSites[0].x, 0, activeRegionSites[0].z]
                : [0, 0, -68])
          }
          activeWaypointLabel={
            localWaypoint?.label ??
            (activeRegionId === "tn" ? currentObj.title : activeRegion.capital)
          }
          buildings={EARTH_BUILDINGS.map((b) => ({
            id: b.id,
            name: b.name,
            pos: b.pos,
            color: b.id === "school" ? "#EC4899" : b.id === "hq" ? "#0EA5E9" : b.id === "home" ? "#22C55E" : "#FACC15",
          }))}
          regionSites={activeRegionSites}
          extractedSiteIds={expedition.collectedSiteIds}
          visitedSiteIds={expedition.visitedSiteIds}
          siteCollectedCounts={expedition.siteCollectedCounts}
          completedRegionIds={completedRegionIds}
          expeditionSummary={expeditionSummary}
          expanded={showIndiaMap}
          onToggleExpand={() => setShowIndiaMap((v) => !v)}
          onSelectRegionTravel={(reg) => {
            setSelectedRegion(reg);
            setActiveRegionId(reg.id);
            setLocalWaypoint(null);
            setDialogue({
              speaker: "REX",
              title: `Arrived in ${reg.name}`,
              text:
                reg.id === "tn"
                  ? "Back in Chennai! Continue your story across Anna Salai, City School, and Marina Beach."
                  : `Exploring ${reg.capital}, ${reg.name} (${reg.biome}). Open the Atlas anytime to travel across all 36 states & UTs!`,
              stepNum: step,
            });
          }}
          onSelectLocalWaypoint={(wpos, label) => {
            if (!wpos) {
              setLocalWaypoint(null);
              return;
            }
            setLocalWaypoint({ pos: wpos, label: label ?? "Waypoint" });
          }}
          onTrackResourceSite={(site) => {
            const reg = INDIA_REGIONS_36.find((r) => r.id === site.regionId);
            if (reg && reg.id !== activeRegionId) {
              setSelectedRegion(reg);
              setActiveRegionId(reg.id);
            }
            setLocalWaypoint({ pos: [site.x, 0, site.z], label: site.name });
            setDialogue({
              speaker: "GAUTHAM",
              title: `Tracking ${site.name}`,
              text: `Radar locked on ${site.name} in ${reg?.name ?? site.regionId}. Follow the gold beacon to collect ${getSiteRemainingQuantity(expeditionRef.current, site.id)} units.`,
              stepNum: step,
              mood: "normal",
            });
          }}
          onTrackHQ={() => {
            const tnReg = INDIA_REGIONS_36.find((r) => r.id === HQ_REGION_ID);
            if (tnReg && activeRegionId !== HQ_REGION_ID) {
              setSelectedRegion(tnReg);
              setActiveRegionId(HQ_REGION_ID);
            }
            setLocalWaypoint({
              pos: [HQ_INTERACTION_POS.x, 0, HQ_INTERACTION_POS.z],
              label: "Wildarion Spaceport HQ",
            });
            setDialogue({
              speaker: "DR. MITU",
              title: "Return to Wildarion HQ",
              text: "Bring recovered components to Wildarion Spaceport HQ on North Anna Salai for verification and spacecraft assembly.",
              stepNum: step,
              mood: "normal",
            });
          }}
        />

        <div className="pointer-events-auto hidden sm:flex items-center gap-3 bg-[#070B14]/85 border border-[#BDD6E6]/30 px-3.5 py-2 rounded-lg backdrop-blur-md">
          <div className="w-10 h-10 rounded-full border-2 border-[#38BDF8] bg-[#111726] flex items-center justify-center font-display font-bold text-[#DE8435]">
            R
          </div>
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display text-xs font-bold text-[#F4EFE6]">Astronaut Rex</span>
              <span className="text-[11px] font-condensed text-[#DE8435]">
                D{simClock.day} • {formatWorldTime(simClock.hour)}
              </span>
            </div>
            <div className="text-[10px] font-mono text-[#BDD6E6]/85 truncate max-w-[190px]">
              {activeRegionId === "tn" ? `${futuristicDistrict.name}` : `${activeRegion.name} (${activeRegion.capital})`}
            </div>
            <div className="w-36 h-1.5 bg-black/70 rounded-full overflow-hidden border border-white/15">
              <div
                className="h-full bg-[#22C55E] transition-all"
                style={{ width: `${Math.min(100, Math.round((totalCollected500 / TOTAL_REQUIRED_COMPONENTS) * 100))}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* TOP-RIGHT: MOON-PARITY TELEMETRY PILL BAR, MENU DROPDOWN, PAUSE, SETTINGS, EXIT & MISSION TRACKER */}
      <div className="pointer-events-none fixed top-2 lg:top-3 right-2 lg:right-3 flex flex-col items-end gap-1.5 lg:gap-2 z-30">
        <div className="relative z-40 pointer-events-auto flex items-center gap-1 lg:gap-2 bg-[#000015]/90 border border-white/15 px-1.5 lg:px-2.5 py-1 lg:py-1.5 rounded-full backdrop-blur-md shadow-xl">
          <button
            type="button"
            onClick={() => {
              setShowExpedition(true);
              setExpNotice(null);
              EARTH_VOICE_ENGINE.dispatchCommand("expedition.view_inventory", {
                collected: totalCollected500,
                deposited: sumCounts(expedition.deposited) + sumCounts(expedition.consumed),
                language: voiceLang,
              });
            }}
            className="px-1.5 lg:px-2 py-0.5 rounded-full text-[9px] lg:text-xs font-orbitron font-bold text-[#FCD052] cursor-pointer hover:bg-white/10"
          >
            🚀 {totalCollected500}/{TOTAL_REQUIRED_COMPONENTS}
          </button>
          <button
            type="button"
            onClick={() => {
              setShowIndiaMap(true);
              EARTH_VOICE_ENGINE.dispatchCommand("earth.open_atlas", { language: voiceLang });
            }}
            className="px-1.5 lg:px-2.5 py-0.5 rounded-full text-[9px] lg:text-xs font-orbitron font-bold text-[#38BDF8] hover:bg-white/10 flex items-center gap-1 cursor-pointer"
          >
            <Globe2 className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
            <span className="hidden sm:inline">Atlas</span>
          </button>
          <div className="relative">
            <button
              type="button"
              data-testid="earth-hud-menu-btn"
              onClick={() => {
                playSfx("click");
                setShowHudMenu((o) => {
                  if (!o) EARTH_VOICE_ENGINE.dispatchCommand("system.open_menu", { language: voiceLang });
                  return !o;
                });
              }}
              className="px-2.5 lg:px-3.5 py-1 bg-gradient-to-r from-[#3b82f6] to-[#a855f7] hover:brightness-110 rounded-full text-[10px] lg:text-xs font-orbitron font-bold uppercase text-white flex items-center gap-1 shadow-lg cursor-pointer"
            >
              Menu {showHudMenu ? "▴" : "▾"}
            </button>

            {showHudMenu && (
              <div className="absolute right-0 top-full mt-2 w-60 sm:w-72 max-h-[72svh] overflow-y-auto rounded-2xl bg-[#070b18]/95 border border-white/20 backdrop-blur-xl shadow-2xl p-2.5 grid grid-cols-2 gap-1.5 z-50">
                {[
                  { label: "Transit Hub", color: "from-[#22c55e] to-[#0ea5e9]", onClick: () => setShowTransitModal(true) },
                  { label: "City Ops", color: "from-[#0284c7] to-[#38bdf8]", onClick: () => setShowCityOpsModal(true) },
                  { label: "Labs & Mall", color: "from-[#7c3aed] to-[#ec4899]", onClick: () => setShowScienceModal(true) },
                  { label: "Grid & Home", color: "from-[#059669] to-[#10b981]", onClick: () => setShowInfraModal(true) },
                  { label: "Civic & Fest", color: "from-[#db2777] to-[#f43f5e]", onClick: () => setShowCivicModal(true) },
                  { label: "India Atlas", color: "from-[#0ea5e9] to-[#6366f1]", onClick: () => setShowIndiaMap(true) },
                  { label: "500 Parts", color: "from-[#f59e0b] to-[#ea580c]", onClick: () => { setShowExpedition(true); setExpNotice(null); } },
                  { label: "Living World", color: "from-[#14b8a6] to-[#0ea5e9]", onClick: () => { setShowLivingWorldModal(true); EARTH_VOICE_ENGINE.dispatchCommand("earth.living_world_open", { language: voiceLang }); } },
                  { label: "Chai & Food", color: "from-[#ca8a04] to-[#facc15]", onClick: () => { setShowFoodModal(true); setFoodNotice(null); } },
                  { label: "City Bus", color: "from-[#0369a1] to-[#38bdf8]", onClick: () => { setShowBusModal(true); setBusNotice(null); } },
                  { label: "Journal", color: "from-[#a855f7] to-[#ec4899]", onClick: () => setShowJournal(true) },
                  { label: "Camera", color: "from-[#0891b2] to-[#22d3ee]", onClick: () => { setSettingsTab("camera"); setShowSettingsModal(true); } },
                  ...(schoolFlags.loshFirstMeetingCompleted
                    ? [{ label: `LOSH (${relationship.trust}♥)`, color: "from-[#db2777] to-[#f472b6]", onClick: () => setShowLoshMenu((s) => !s) }]
                    : []),
                  { label: "Launch Pad", color: "from-[#ca8a04] to-[#eab308]", onClick: () => { router.push("/campaign"); } },
                  { label: "Orbit Shuttle", color: "from-[#6366f1] to-[#0ea5e9]", onClick: () => { router.push("/orbit"); } },
                  { label: "Moon World", color: "from-[#d4af37] to-[#f59e0b]", onClick: () => { router.push("/play?mode=solo"); } },
                  { label: "Multiplayer", color: "from-[#4f46e5] to-[#818cf8]", onClick: () => setShowMpModal(true) },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      playSfx("click");
                      setShowHudMenu(false);
                      item.onClick();
                    }}
                    className={`px-2.5 py-2 rounded-xl bg-gradient-to-r ${item.color} text-white text-[10px] font-orbitron font-bold uppercase tracking-wider hover:brightness-110 transition cursor-pointer text-left`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            data-testid="earth-pause-btn"
            aria-label="Pause Game"
            onClick={() => {
              setShowPauseModal(true);
              EARTH_VOICE_ENGINE.dispatchCommand("system.pause", { language: voiceLang });
            }}
            className="p-1 lg:px-2 lg:py-1 bg-white/10 hover:bg-white/20 rounded-full text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <Pause className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            data-testid="earth-settings-btn"
            aria-label="Earth Settings"
            onClick={() => { setSettingsTab("controls"); setShowSettingsModal(true); }}
            className="p-1 lg:px-2.5 lg:py-1 bg-white/10 hover:bg-white/20 rounded-full text-[10px] lg:text-xs font-orbitron font-bold text-white flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
          <Link
            href="/profile"
            className="px-2 lg:px-3 py-0.5 lg:py-1 bg-white/10 hover:bg-white/20 rounded-full text-[9px] lg:text-xs font-orbitron font-bold uppercase text-white flex items-center gap-1 transition-colors"
          >
            <LogOut className="w-3 h-3 lg:w-3.5 lg:h-3.5" /> Exit
          </Link>
        </div>

        {/* Collapsible Mission & Region Tracker (Matches Moon World) */}
        <div className="pointer-events-auto bg-[#070B14]/90 border border-[#38BDF8]/40 rounded-lg p-2 lg:p-3 w-44 lg:w-64 backdrop-blur-md shadow-xl">
          <button
            type="button"
            onClick={() => setTrackerCollapsed((c) => !c)}
            className="w-full flex items-center justify-between text-left cursor-pointer"
          >
            <span className="font-condensed uppercase tracking-wider text-[10px] lg:text-xs font-bold text-[#FBBF24] truncate">
              {activeRegionId === "tn" ? `🌍 ${currentObj.title}` : `📍 ${activeRegion.name}`}
            </span>
            {trackerCollapsed ? <ChevronDown className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" /> : <ChevronUp className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />}
          </button>
          {!trackerCollapsed && (
            <div className="mt-1.5 space-y-1 text-[10px] text-[#BDD6E6]/90">
              <div className="flex items-center justify-between font-mono text-[9px]">
                <span>{CHENNAI_WEATHER_PRESETS[simWeather.target].label}</span>
                <span className="text-amber-300">
                  {activeRegionId === "tn" && compassInfo
                    ? `${compassInfo.cardinal} • ${formatDistanceLabel(compassInfo.distanceM)}`
                    : `${dist}m • ${activeRegion.capital}`}
                </span>
              </div>
              {activeRegionId !== "tn" && (
                <button
                  type="button"
                  onClick={() => setActiveRegionId("tn")}
                  className="w-full py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-200 text-[9px] font-bold uppercase cursor-pointer"
                >
                  ← Return to Chennai
                </button>
              )}
              {step === 1 && (!morningDone.phone || !morningDone.breakfast) && (
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {!morningDone.phone && (
                    <button
                      type="button"
                      onClick={() => setMorningDone((m) => ({ ...m, phone: true }))}
                      className="px-2 py-0.5 rounded bg-sky-500/25 hover:bg-sky-500/40 text-[9px] font-bold text-sky-200 cursor-pointer"
                    >
                      📱 Phone
                    </button>
                  )}
                  {!morningDone.breakfast && (
                    <button
                      type="button"
                      onClick={() => setMorningDone((m) => ({ ...m, breakfast: true }))}
                      className="px-2 py-0.5 rounded bg-amber-500/25 hover:bg-amber-500/40 text-[9px] font-bold text-amber-200 cursor-pointer"
                    >
                      🍽️ Breakfast
                    </button>
                  )}
                </div>
              )}
              {nextPendingSite && (
                <div className="flex items-center gap-1 pt-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (nextPendingSite.regionId !== activeRegionId) {
                        const targetReg = INDIA_REGIONS_36.find((r) => r.id === nextPendingSite.regionId);
                        if (targetReg) {
                          setSelectedRegion(targetReg);
                          setActiveRegionId(targetReg.id);
                        }
                      }
                      setLocalWaypoint({
                        pos: [nextPendingSite.x, 0, nextPendingSite.z],
                        label: `${nextPendingSite.name} (${nextPendingSite.quantity}×)`,
                      });
                      setDialogue({
                        speaker: "GAUTHAM",
                        title: "Resource Tracking Active",
                        text: `Radar locked on ${nextPendingSite.name}. Travel to the site beacon and press F to extract ${nextPendingSite.quantity} units.`,
                        stepNum: step,
                        mood: "normal",
                      });
                    }}
                    className="flex-1 py-1 px-2 rounded bg-sky-500/25 hover:bg-sky-500/40 text-sky-200 text-[9px] font-bold uppercase truncate cursor-pointer"
                  >
                    🎯 Track Part ({expedition.collectedSiteIds.length}/72)
                  </button>
                  <span
                    className="px-1.5 py-1 rounded bg-white/10 text-[9px] font-mono font-bold text-amber-300"
                    title="English Voice & Subtitles"
                  >
                    EN
                  </span>
                </div>
              )}
              {launchGate.ok && (
                assemblyFilmWatched ? (
                  <Link
                    href="/campaign"
                    className="block text-center py-1 rounded bg-gradient-to-r from-amber-400 to-emerald-400 text-black text-[9px] font-extrabold uppercase"
                  >
                    Wildarion Launch →
                  </Link>
                ) : (
                  <button
                    type="button"
                    data-testid="hud-launch-assembly-btn"
                    onClick={() => setShowAssemblyCinematic(true)}
                    className="w-full block text-center py-1 rounded bg-gradient-to-r from-amber-400 to-emerald-400 text-black text-[9px] font-extrabold uppercase cursor-pointer"
                  >
                    🎬 Assemble &amp; Launch →
                  </button>
                )
              )}
            </div>
          )}
        </div>
      </div>

      {/* Rex–LOSH Contextual Companion Interaction Drawer (Strictly Locked Until City School First Meeting!) */}
      {showLoshMenu && schoolFlags.loshFirstMeetingCompleted && (
        <div className="fixed top-20 right-3 z-30 w-80 max-h-[70vh] overflow-y-auto rounded-2xl bg-[#070b14]/90 backdrop-blur-xl border border-pink-400/50 p-4 text-white space-y-3 shadow-2xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-pink-300">
                LOSH • {LOSH_STAGE_LABELS[loshStage]}
              </div>
              <div className="text-[11px] text-white/75">
                Trust {relationship.trust} • Friendship {relationship.friendship} • Memories {relationship.memories}
              </div>
            </div>
            <button type="button" onClick={() => setShowLoshMenu(false)} className="p-1 rounded-full bg-white/10 cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setLoshFollowing((f) => !f)}
            className={`w-full py-1.5 rounded-full text-[10px] font-bold uppercase cursor-pointer ${loshFollowing ? "bg-pink-500 text-white" : "bg-white/10 text-white/80"
              }`}
          >
            {loshFollowing ? "Walking Together ✓ (Click to Wait)" : "Invite LOSH to Walk Together"}
          </button>
          <div className="grid grid-cols-1 gap-1.5">
            {REX_LOSH_COMMANDS.map((cmd) => {
              const unlocked = step >= cmd.minStep && relationship.trust >= cmd.minTrust;
              return (
                <button
                  key={cmd.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => {
                    const nextRel = {
                      trust: Math.min(100, relationship.trust + cmd.trustDelta),
                      friendship: Math.min(100, relationship.friendship + cmd.friendshipDelta),
                      memories: relationship.memories + cmd.memoryDelta,
                    };
                    setRelationship(nextRel);
                    persistProgress(step, certEarned, nextRel);
                    setShowLoshMenu(false);
                    setDialogue({
                      speaker: "LOSH",
                      title: cmd.label,
                      text: `${cmd.loshReply} (Trust +${cmd.trustDelta})`,
                      stepNum: step,
                    });
                  }}
                  className={`text-left px-3 py-2 rounded-xl border text-[11px] ${unlocked
                    ? "bg-white/5 hover:bg-pink-500/20 border-white/15 cursor-pointer"
                    : "bg-black/30 border-white/5 opacity-45 cursor-not-allowed"
                    }`}
                >
                  <div className="font-bold flex justify-between">
                    <span>{cmd.label}</span>
                    {!unlocked && <span className="text-[9px] text-amber-300">Trust {cmd.minTrust}+</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Phase 15 Box-Free Centered Cinematic Subtitles & Character Voice Line (No dark panel/border!) */}
      {dialogue && (() => {
        const charId = resolveCharacterIdFromSpeaker(dialogue.speaker);
        const charColor = EARTH_VOICE_CONFIGS[charId]?.accentHex ?? "#7DD3FC";
        const shownText = formatSubtitleDisplayText(dialogue.text, charId, voiceLang);
        return (
          <div
            data-testid="earth-story-overlay"
            className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+10.6rem)] [@media(max-height:540px)]:bottom-13 sm:bottom-14 z-40 flex flex-col items-center justify-end px-4 sm:px-8 text-center animate-in fade-in duration-300"
          >
            <span
              className="text-[10px] sm:text-[11px] font-display font-extrabold uppercase tracking-[0.2em]"
              style={{
                color: charColor,
                textShadow: "0 2px 8px rgba(0,0,0,0.95), 0 0 14px rgba(0,0,0,0.85)",
              }}
            >
              {dialogue.speaker}
            </span>
            <p
              className="mt-0.5 max-w-2xl text-xs sm:text-sm md:text-base font-medium text-white leading-snug"
              style={{
                textShadow: "0 2px 10px rgba(0,0,0,0.98), 0 0 20px rgba(0,0,0,0.9)",
              }}
            >
              {shownText}
            </p>
            <button
              type="button"
              data-testid="earth-story-continue"
              onClick={() => {
                EARTH_VOICE_ENGINE.stop();
                setDialogue(null);
              }}
              className="pointer-events-auto mt-1 text-[9px] font-display font-bold uppercase tracking-[0.18em] text-white/75 hover:text-white cursor-pointer transition"
              style={{
                textShadow: "0 1px 6px rgba(0,0,0,0.95)",
              }}
            >
              Dismiss
            </button>
          </div>
        );
      })()}

      {/* Walkable 3D Building Interior HUD Overlay (Keeps 3D Room Visible!) */}
      {insideBuilding && (
        <div className="fixed top-20 right-3 z-30 w-72 rounded-2xl bg-[#070b14]/90 border border-amber-400/60 p-4 text-white space-y-2.5 shadow-2xl">
          <div className="text-[10px] font-extrabold uppercase tracking-widest text-amber-300">
            Walkable Interior • {step >= 3 && loshFollowing ? "Rex & LOSH" : "Rex Solo"}
          </div>
          <div className="text-sm font-black uppercase">{insideBuilding.name}</div>
          <p className="text-[11px] text-white/75">Walk to the green doorway mat or press Exit to return outside.</p>
          <div className="grid grid-cols-1 gap-1.5">
            {insideBuilding.id === "research" && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setInsideBuilding(null);
                    setExpTab("hq");
                    setShowExpedition(true);
                  }}
                  className="py-1.5 px-3 rounded-xl bg-sky-500/25 hover:bg-sky-500/40 border border-sky-400/45 text-sky-200 text-[11px] font-bold text-left cursor-pointer"
                >
                  🚀 Open Dr. Mitu HQ &amp; 7-Stage Hangar
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/campaign")}
                  className="py-1.5 px-3 rounded-xl bg-amber-500/25 hover:bg-amber-500/40 border border-amber-400/45 text-amber-200 text-[11px] font-bold text-left cursor-pointer"
                >
                  🛰️ Go to Wildarion Launch Pad
                </button>
              </>
            )}
            {insideBuilding.id === "hospital" && (
              <button
                type="button"
                onClick={() => {
                  setInsideBuilding(null);
                  setShowCityOpsModal(true);
                }}
                className="py-1.5 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold text-left cursor-pointer"
              >
                🏥 Open Hospital &amp; Emergency Ops
              </button>
            )}
            {insideBuilding.id === "mall" && (
              <button
                type="button"
                onClick={() => {
                  setInsideBuilding(null);
                  setShowScienceModal(true);
                }}
                className="py-1.5 px-3 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-500/35 border border-fuchsia-400/40 text-fuchsia-200 text-[11px] font-bold text-left cursor-pointer"
              >
                🛍️ Open T. Nagar Mall &amp; Science Labs
              </button>
            )}
            {insideBuilding.id === "chai" && (
              <button
                type="button"
                onClick={() => {
                  setInsideBuilding(null);
                  setShowFoodModal(true);
                }}
                className="py-1.5 px-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 text-[11px] font-bold text-left cursor-pointer"
              >
                ☕ Order Masala Chai &amp; Snacks
              </button>
            )}
            {insideBuilding.id === "school" && (
              <button
                type="button"
                onClick={() => {
                  setInsideBuilding(null);
                  if (schoolFlags.loshFirstMeetingCompleted) {
                    setShowLoshMenu(true);
                  } else {
                    setDialogue({
                      speaker: "LOSH",
                      title: "City School Library",
                      text: OPTIONAL_AI_NPC_RESPONSES.canon,
                      stepNum: step,
                    });
                  }
                }}
                className="py-1.5 px-3 rounded-xl bg-pink-500/20 hover:bg-pink-500/35 border border-pink-400/40 text-pink-200 text-[11px] font-bold text-left cursor-pointer"
              >
                🎓 {schoolFlags.loshFirstMeetingCompleted ? "Talk with LOSH" : "Ask School Archivist"}
              </button>
            )}
            {insideBuilding.activities.map((act) => (
              <button
                key={act}
                type="button"
                onClick={() =>
                  setDialogue({
                    speaker: step >= 3 && loshFollowing ? "REX & LOSH" : "REX",
                    title: insideBuilding.name,
                    text: `Completed: ${act}!`,
                    stepNum: step,
                  })
                }
                className="py-1.5 px-3 rounded-xl bg-white/10 hover:bg-amber-500/25 text-[11px] font-bold text-left cursor-pointer"
              >
                {act}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setInsideBuilding(null)}
            className="w-full py-2 rounded-full bg-gradient-to-r from-amber-400 to-sky-500 text-black text-xs font-extrabold uppercase cursor-pointer"
          >
            Exit Building
          </button>
        </div>
      )}

      {/* In-Scene Wildarion Launcher Auto-Transition (No Extra Screen or Button Needed!) */}
      {launcherCountdown !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl border-2 border-emerald-400 bg-[#040812]/95 p-6 text-center text-white space-y-3 shadow-[0_0_80px_rgba(34,197,94,0.45)]">
            <div className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-emerald-300">
              WILDARION LAUNCHER • AUTO-BOARDING
            </div>
            <h2 className="text-2xl font-black uppercase">Earth Tasks Complete!</h2>
            <p className="text-xs text-white/80">
              Launching directly to Wildarion Spaces Camp in{" "}
              <span className="text-amber-300 font-black text-base">{launcherCountdown}s</span>...
            </p>
          </div>
        </div>
      )}

      {/* MOBILE & TABLET PORTRAIT -> LANDSCAPE ROTATION PROMPT (Matches Moon World) */}
      {isMobilePortrait && !portraitDismissed && (
        <div
          data-testid="earth-landscape-prompt"
          className="fixed inset-0 z-[80] bg-[#050811]/95 flex flex-col items-center justify-center p-6 text-center gap-4"
        >
          <div className="w-16 h-10 rounded-lg border-4 border-[#FFD400] animate-bounce flex items-center justify-center">
            <span className="text-[10px] font-display font-bold text-[#FFD400]">PLAY</span>
          </div>
          <h2 className="font-display text-2xl font-bold uppercase text-[#FFD400]">
            Rotate to Landscape
          </h2>
          <p className="text-sm text-white/80 max-w-xs">
            Earth World 3D plays smoothest in widescreen landscape mode on mobile &amp; tablet for full 360° camera and thumb controls!
          </p>
          <button
            type="button"
            onClick={async () => {
              try {
                await document.documentElement.requestFullscreen?.();
                await (screen.orientation as unknown as { lock?: (o: string) => Promise<void> })?.lock?.("landscape");
              } catch {
                // fallback: user rotates device manually
              }
            }}
            className="px-6 py-3 rounded-full bg-[#FFD400] text-[#212121] font-display font-bold uppercase text-sm border-2 border-[#212121] shadow-xl active:scale-95 cursor-pointer"
          >
            Enter Landscape Mode
          </button>
          <button
            type="button"
            onClick={() => setPortraitDismissed(true)}
            className="text-xs text-white/60 hover:text-white underline cursor-pointer"
          >
            Continue in Portrait
          </button>
        </div>
      )}

      {/* MOBILE & TABLET SINGLE-CIRCLE VIRTUAL JOYSTICK & ACTION BUTTONS (Matches Moon World) */}
      {showTouchControls && (
        <>
          <div
            style={{
              transform: `scale(${
                ((hudSettings.controlScale === "compact"
                  ? 0.85
                  : hudSettings.controlScale === "large"
                    ? 1.15
                    : 1) *
                  hudSettings.buttonScalePct) /
                100
              })`,
              transformOrigin:
                hudSettings.joystickSide === "right" ? "bottom right" : "bottom left",
            }}
            className={`fixed bottom-3 z-20 ${
              hudSettings.joystickSide === "right" ? "right-3" : "left-3"
            }`}
          >
            <VirtualJoystick onMove={setTouchMove} size={104} />
          </div>

          <div
            style={{
              bottom: "calc(env(safe-area-inset-bottom) + 0.85rem)",
              transform: `scale(${
                ((hudSettings.controlScale === "compact"
                  ? 0.85
                  : hudSettings.controlScale === "large"
                    ? 1.15
                    : 1) *
                  hudSettings.buttonScalePct) /
                100
              })`,
              transformOrigin:
                hudSettings.joystickSide === "right" ? "bottom left" : "bottom right",
            }}
            className={`fixed z-20 flex items-center gap-2 ${
              hudSettings.joystickSide === "right" ? "left-3" : "right-3"
            }`}
          >
            <button
              type="button"
              aria-label="Sprint"
              onTouchStart={(e) => {
                e.preventDefault();
                setTouchSprint(true);
              }}
              onTouchEnd={() => setTouchSprint(false)}
              onTouchCancel={() => setTouchSprint(false)}
              onPointerDown={() => setTouchSprint(true)}
              onPointerUp={() => setTouchSprint(false)}
              onPointerCancel={() => setTouchSprint(false)}
              className="px-3 py-2 rounded-full bg-[#111726]/85 border border-[#DE8435]/75 text-[10px] font-display font-bold uppercase text-[#DE8435] shadow-lg active:scale-95"
            >
              Sprint
            </button>
            <button
              type="button"
              aria-label="Jump"
              onPointerDown={() => setTouchJump(true)}
              onPointerUp={() => setTouchJump(false)}
              onPointerCancel={() => setTouchJump(false)}
              onPointerLeave={() => setTouchJump(false)}
              className="w-14 h-14 rounded-full bg-gradient-to-br from-[#38BDF8] to-[#0284C7] border-2 border-white/60 text-white text-[10px] font-display font-extrabold uppercase shadow-xl active:scale-95"
            >
              Jump
            </button>
          </div>
        </>
      )}

      {/* Action Controls Strip: bottom-center in landscape, lifted above thumb controls on portrait, bottom-right on desktop */}
      {/* Centered Bottom Action Commands with Character Voice */}
      <div
        className="fixed z-20 left-3 right-3 sm:left-1/2 sm:-translate-x-1/2 sm:right-auto [@media(max-height:540px)]:!left-36 [@media(max-height:540px)]:!right-40 [@media(max-height:540px)]:!translate-x-0 [@media(max-height:540px)]:!bottom-2 bottom-[calc(env(safe-area-inset-bottom)+7.6rem)] sm:bottom-3 flex flex-nowrap sm:flex-wrap [@media(max-height:540px)]:!flex-nowrap overflow-x-auto sm:overflow-visible [@media(max-height:540px)]:!overflow-x-auto items-center justify-start sm:justify-center [@media(max-height:540px)]:!justify-start gap-2 pb-1 sm:pb-0 [scrollbar-width:none]"
      >
        {nearResourceSite && !insideBuilding && (
          <button
            type="button"
            data-testid="earth-extract-btn"
            onClick={() => openResourceExtraction(nearResourceSite)}
            className="shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 text-black text-[10px] font-extrabold uppercase shadow-xl cursor-pointer animate-pulse"
          >
            🔧 Extract {nearResourceSite.name} ({getSiteRemainingQuantity(expedition, nearResourceSite.id)}/{nearResourceSite.quantity}×) [F]
          </button>
        )}
        {insideBuilding && (
          <button
            type="button"
            data-testid="earth-sit-table-btn"
            onClick={() => {
              window.dispatchEvent(new KeyboardEvent("keydown", { key: "f" }));
            }}
            className="shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full bg-amber-400 text-black text-[10px] font-extrabold uppercase shadow-xl cursor-pointer"
          >
            🪑 Sit / Stand (F)
          </button>
        )}
        {!insideBuilding && activeRegionId === "tn" && (
          <>
            <button
              type="button"
              data-testid="hud-bus-sit-btn"
              onClick={() => setShowBusModal(true)}
              className="shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full bg-cyan-400 text-black text-[10px] font-extrabold uppercase shadow-xl cursor-pointer"
            >
              🚌 {isLocalAboardBus ? "Bus Seat" : "Board / Sit Bus"}
            </button>
            <button
              type="button"
              data-testid="hud-bus-drive-btn"
              onClick={() => {
                const next = !drivingBus;
                setDrivingBus(next);
                EARTH_VOICE_ENGINE.dispatchCommand(next ? "earth.drive_vehicle" : "earth.exit_vehicle", {
                  vehicleName: "Anna Salai City Bus",
                  loshMet: step >= 3 && loshFollowing,
                });
              }}
              className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full text-[10px] font-extrabold uppercase shadow-xl cursor-pointer ${
                drivingBus ? "bg-rose-500 text-white" : "bg-sky-400 text-black"
              }`}
            >
              {drivingBus ? "Exit Bus Wheel" : "🚌 Drive Bus"}
            </button>
          </>
        )}
        {nearBuilding && !insideBuilding && (
          <>
            <button
              type="button"
              onClick={() => {
                setSavedOutdoorPos([pos.x, pos.z]);
                setInsideBuilding(nearBuilding);
                EARTH_VOICE_ENGINE.dispatchCommand("earth.enter_building", {
                  buildingName: nearBuilding.name,
                });
                setDialogue({
                  speaker: step >= 3 && loshFollowing ? "REX & LOSH" : "REX",
                  title: nearBuilding.name,
                  text: `Entering ${nearBuilding.name}. Let's inspect the facility.`,
                  stepNum: step,
                });
              }}
              className="shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full bg-amber-400 text-black text-[10px] font-extrabold uppercase shadow-xl cursor-pointer"
            >
              Enter {nearBuilding.name}
            </button>
            <button
              type="button"
              onClick={() => {
                setClimbTrigger((c) => c + 1);
                speakCharacterLine("REX", "Climbing up to the rooftop vantage point!", audioPrefs.muted);
              }}
              className="shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full bg-emerald-500 text-black text-[10px] font-extrabold uppercase shadow-xl cursor-pointer"
            >
              Climb Roof (E)
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => {
            setDebugColliders((d) => {
              const next = !d;
              speakCharacterLine("REX", next ? "Collider scanner online." : "Collider scanner off.", audioPrefs.muted);
              return next;
            });
          }}
          className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full text-[10px] font-extrabold uppercase shadow-xl cursor-pointer border ${debugColliders ? "bg-cyan-400 text-black border-cyan-300" : "bg-black/80 text-white border-white/25"
            }`}
        >
          Colliders (B)
        </button>
        <button
          type="button"
          onClick={() => {
            setCrawlActive((c) => {
              const next = !c;
              speakCharacterLine("REX", next ? "Stealth crawl mode active." : "Standing upright.", audioPrefs.muted);
              return next;
            });
          }}
          className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full text-[10px] font-extrabold uppercase shadow-xl cursor-pointer border ${crawlActive ? "bg-amber-400 text-black border-amber-300" : "bg-black/80 text-white border-white/25"
            }`}
        >
          {crawlActive ? "Crawling (C)" : "Crawl (C)"}
        </button>
        <button
          type="button"
          onClick={() => {
            setRideActive((r) => {
              const next = !r;
              EARTH_VOICE_ENGINE.dispatchCommand(next ? "earth.drive_vehicle" : "earth.exit_vehicle", {
                vehicleName: "Wildarion EV Car",
                loshMet: step >= 3 && loshFollowing,
              });
              if (next) {
                const withLosh = step >= 3 && loshFollowing;
                setDialogue({
                  speaker: withLosh ? "LOSH" : "REX",
                  title: withLosh ? "Driving With LOSH" : "Wildarion EV Car",
                  text: withLosh
                    ? "Buckle up, Rex! Let's drive across Chennai together to the Wildarion Spaceport!"
                    : "EV Convertible engaged! Heading to Wildarion Spaceport for the 500-component mission.",
                  stepNum: step,
                });
              } else {
                speakCharacterLine("REX", "Parked the car. Continuing on foot.", audioPrefs.muted);
              }
              return next;
            });
          }}
          className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full text-[10px] font-extrabold uppercase shadow-xl cursor-pointer border ${rideActive ? "bg-emerald-400 text-black border-emerald-300" : "bg-black/80 text-white border-white/25"
            }`}
        >
          {rideActive ? (step >= 3 && loshFollowing ? "Driving w/ LOSH (V)" : "Driving Car (V)") : (step >= 3 && loshFollowing ? "Drive w/ LOSH (V)" : "Drive Car (V)")}
        </button>
      </div>

      {/* Developer-Only Simulation Debug Panel (?debug=1 or dev F9) */}
      {showSimDebug && (
        <div className="fixed bottom-16 left-3 z-40 w-[260px] rounded-2xl border border-amber-400/50 bg-[#070b14]/90 p-3 text-[10px] text-white backdrop-blur-md shadow-2xl space-y-2">
          <div className="flex items-center justify-between font-bold text-amber-300 uppercase tracking-wider">
            <span>Sim Debug (Dev)</span>
            <button type="button" onClick={() => setShowSimDebug(false)} className="text-white/60 hover:text-white cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1 font-mono text-[9px] text-white/85">
            <span>Time: {formatWorldTime(simClock.hour)}</span>
            <span>Day: {simClock.day}</span>
            <span>Weather: {simWeather.target}</span>
            <span>Rain: {(simWeather.rainIntensity * 100).toFixed(0)}%</span>
            <span>Wetness: {(simWeather.roadWetness * 100).toFixed(0)}%</span>
            <span>Shops: {openBusinessesCount}/{CHENNAI_BUSINESSES.length}</span>
            <span>Quality: {simWeather.quality}</span>
            <span>Stream: {streamedCount}/8</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {([["Morning", 7.5], ["Noon", 12.5], ["Evening", 17.5], ["Night", 21.5]] as const).map(([lbl, h]) => (
              <button
                key={lbl}
                type="button"
                onClick={() => setSimClock((c) => ({ ...c, hour: h }))}
                className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                {lbl}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1">
            {([["Clear", "clear"], ["Rain", "light_rain"], ["Heavy", "heavy_rain"], ["Storm", "thunderstorm"]] as const).map(([lbl, wt]) => (
              <button
                key={wt}
                type="button"
                onClick={() => setSimWeather((w) => setWeatherTarget(w, wt as WeatherType, false))}
                className="px-2 py-0.5 rounded bg-sky-500/25 hover:bg-sky-500/40 cursor-pointer"
              >
                {lbl}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => setSimClock((c) => ({ ...c, paused: !c.paused }))}
              className="px-2 py-0.5 rounded bg-amber-500/25 hover:bg-amber-500/40 cursor-pointer"
            >
              {simClock.paused ? "Resume" : "Pause"}
            </button>
            {(["low", "medium", "high"] as EffectQuality[]).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setSimWeather((w) => ({ ...w, quality: q }))}
                className={`px-2 py-0.5 rounded cursor-pointer ${simWeather.quality === q ? "bg-emerald-500 text-black font-bold" : "bg-white/10"}`}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Phase 13F: Centered Interactive Tea Stall & T. Nagar Mall Food Court Modal */}
      {showFoodModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3">
          <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl border border-orange-400/40 bg-[#0b1020] p-4 sm:p-5 text-white shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-orange-300">Chennai Tea Stalls & Food Court</h2>
                <p className="text-[11px] text-white/70">Select a fictional vendor, place an order, wait for prep, and collect.</p>
              </div>
              <button type="button" onClick={() => setShowFoodModal(false)} className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {CITY_VENDORS.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => { setActiveVendorId(v.id); setFoodNotice(null); }}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-bold whitespace-nowrap cursor-pointer ${activeVendorId === v.id ? "bg-orange-400 text-black" : "bg-white/10 text-white/80 hover:bg-white/20"}`}
                >
                  {v.name}
                </button>
              ))}
            </div>

            {(() => {
              const vendor = CITY_VENDORS.find((v) => v.id === activeVendorId) ?? CITY_VENDORS[0];
              const biz = CHENNAI_BUSINESSES.find((b) => b.id === vendor.businessId);
              const bizState = biz ? getBusinessState(biz, simClock.hour) : null;
              const items = CITY_MENU_ITEMS.filter((i) => i.vendorId === vendor.id);
              return (
                <div className="space-y-3">
                  <div className="rounded-2xl bg-white/5 p-3 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-amber-200">{vendor.vendorNpcName}</div>
                      <div className="text-white/75">{vendor.greeting}</div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold ${bizState?.isOpen ? "bg-emerald-500/25 text-emerald-300" : "bg-rose-500/25 text-rose-300"}`}>
                      {bizState?.statusLabel ?? "OPEN"}
                    </span>
                  </div>

                  {foodNotice && (
                    <div className="rounded-xl bg-sky-500/20 border border-sky-400/35 px-3 py-2 text-xs text-sky-100">{foodNotice}</div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {items.map((item) => {
                      const q = orderQty[item.id] ?? 1;
                      return (
                        <div key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-3 flex flex-col justify-between gap-2">
                          <div>
                            <div className="flex items-center justify-between text-xs font-bold">
                              <span>{item.name}</span>
                              <span className="text-amber-300">₹{item.priceInr}</span>
                            </div>
                            <div className="text-[10px] text-white/65">{item.description}</div>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1">
                              <button type="button" onClick={() => setOrderQty((p) => ({ ...p, [item.id]: Math.max(1, q - 1) }))} className="w-6 h-6 rounded bg-white/10 cursor-pointer">-</button>
                              <span className="text-xs font-mono w-5 text-center">{q}</span>
                              <button type="button" onClick={() => setOrderQty((p) => ({ ...p, [item.id]: Math.min(item.maxQty, q + 1) }))} className="w-6 h-6 rounded bg-white/10 cursor-pointer">+</button>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const nextOrders = cityOrders.map((o) => ({ ...o }));
                                const res = createCityFoodOrder({
                                  existingOrders: nextOrders,
                                  processedRequestIds: processedReqRef.current,
                                  requestId: `req_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                                  vendorId: vendor.id,
                                  playerId: SOLO_PLAYER_ID,
                                  playerName: "Rex",
                                  itemId: item.id,
                                  quantity: q,
                                  worldHour: simClock.hour,
                                });
                                if (!res.ok) {
                                  setFoodNotice(res.error ?? "Unable to place order.");
                                  return;
                                }
                                setCityOrders(nextOrders);
                                setFoodNotice(`Order placed: ${q}× ${item.name} (₹${res.order?.totalPriceInr}). Preparing...`);
                              }}
                              className="px-3 py-1 rounded-full bg-orange-400 hover:bg-orange-300 text-black text-[10px] font-extrabold cursor-pointer"
                            >
                              Order ₹{item.priceInr * q}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Active Order Queue & Collection */}
                  {cityOrders.length > 0 && (
                    <div className="rounded-2xl border border-white/10 bg-black/30 p-3 space-y-1.5">
                      <div className="text-[10px] uppercase font-bold tracking-wider text-white/60">Your Orders ({cityOrders.length})</div>
                      {cityOrders.slice(-4).map((o) => (
                        <div key={o.orderId} className="flex items-center justify-between text-xs bg-white/5 rounded-xl px-2.5 py-1.5">
                          <span>{o.quantity}× {o.itemName} • ₹{o.totalPriceInr}</span>
                          {o.status === "ready" ? (
                            <button
                              type="button"
                              onClick={() => {
                                const copy = cityOrders.map((x) => ({ ...x }));
                                const res = collectCityFoodOrder(copy, o.orderId, SOLO_PLAYER_ID);
                                if (res.ok && res.order) {
                                  setCityOrders(copy);
                                  setCityActivities((a) => {
                                    const nextOrdersCount = a.completedOrderIds.length + 1;
                                    dispatchMissionEvent({ type: "PLAYER_COLLECTED_FOOD_ORDER", targetId: res.order!.vendorId }, { completedOrdersCount: nextOrdersCount });
                                    return {
                                      ...a,
                                      consumables: { ...a.consumables, [res.order!.itemId]: (a.consumables[res.order!.itemId] ?? 0) + res.order!.quantity },
                                      completedOrderIds: [...a.completedOrderIds, res.order!.orderId],
                                    };
                                  });
                                  setFoodNotice(`Collected ${res.order.quantity}× ${res.order.itemName}!`);
                                }
                              }}
                              className="px-2.5 py-0.5 rounded-full bg-emerald-400 text-black text-[10px] font-extrabold cursor-pointer"
                            >
                              Collect
                            </button>
                          ) : (
                            <span className="text-[10px] font-mono text-amber-200 uppercase">
                              {o.status === "preparing" ? `Prep ${Math.ceil(o.remainingPrepSec)}s` : o.status}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Food Court Seating */}
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                    <div className="text-[10px] uppercase font-bold text-white/60 mb-1.5">Food Court Seating</div>
                    <div className="flex flex-wrap gap-1.5">
                      {FOOD_COURT_SEATS.map((seat) => {
                        const mine = foodSeats[seat.id] === SOLO_PLAYER_ID;
                        return (
                          <button
                            key={seat.id}
                            type="button"
                            onClick={() => {
                              const next = { ...foodSeats };
                              if (mine) {
                                releasePlayerSeats(next, SOLO_PLAYER_ID);
                                setFoodNotice(`Stood up from ${seat.label}.`);
                              } else {
                                const res = claimSeat(next, FOOD_COURT_SEATS, seat.id, SOLO_PLAYER_ID);
                                if (res.ok) setFoodNotice(`Seated at ${seat.label}.`);
                              }
                              setFoodSeats(next);
                            }}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer ${mine ? "bg-emerald-400 text-black" : "bg-white/10 text-white/80"}`}
                          >
                            {seat.label} {mine ? "✓" : ""}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Phase 13F: Centered Playable Anna Salai City Bus Boarding Modal */}
      {showBusModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3">
          <div className="w-full max-w-lg rounded-3xl border border-cyan-400/40 bg-[#071324] p-5 text-white shadow-2xl space-y-3.5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-cyan-300">Anna Salai City Bus</h2>
                <p className="text-[11px] text-white/70">Wait until doors open at a stop, board a seat, choose your stop, and ride live.</p>
              </div>
              <button type="button" onClick={() => setShowBusModal(false)} className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-2xl bg-white/5 p-3 grid grid-cols-2 gap-2 text-xs font-mono">
              <span>Pos Z: {soloBus.z.toFixed(0)}m</span>
              <span>Speed: {soloBus.speed.toFixed(1)} m/s</span>
              <span>Doors: {soloBus.doorsOpen ? "OPEN" : "CLOSED"}</span>
              <span>Seats: {soloBus.passengers.length}/{soloBus.capacity}</span>
            </div>
            {busNotice && (
              <div className="rounded-xl bg-cyan-500/20 border border-cyan-400/35 px-3 py-2 text-xs text-cyan-100">{busNotice}</div>
            )}
            <div className="space-y-1.5">
              <div className="text-[10px] uppercase font-bold text-white/60">Route Stops</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {ANNA_SALAI_BUS_STOPS.map((stop) => {
                  const aboard = soloBus.passengers.find((p) => p.playerId === SOLO_PLAYER_ID);
                  const isDest = aboard?.destinationStopName === stop.name;
                  return (
                    <button
                      key={stop.name}
                      type="button"
                      onClick={() => {
                        const copy: SyncedBusState = { ...soloBus, passengers: soloBus.passengers.map((p) => ({ ...p })) };
                        if (!aboard) {
                          const res = boardCityBus(copy, SOLO_PLAYER_ID, "Rex", stop.name);
                          setBusNotice(res.ok ? `Boarded seat ${res.passenger?.seatId} toward ${stop.name}.` : res.error ?? "Wait for bus stop.");
                          if (res.ok) setSoloBus(copy);
                        } else {
                          const res = setCityBusDestination(copy, SOLO_PLAYER_ID, stop.name);
                          setBusNotice(res.ok ? `Destination updated to ${stop.name}.` : res.error ?? "Invalid stop.");
                          if (res.ok) setSoloBus(copy);
                        }
                      }}
                      className={`px-3 py-2 rounded-xl text-left text-xs font-bold cursor-pointer ${isDest ? "bg-cyan-400 text-black" : "bg-white/10 hover:bg-white/20"}`}
                    >
                      <div>{stop.name}</div>
                      <div className="text-[10px] opacity-70 font-mono">z={stop.z}m</div>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[10px] text-white/60">Completed Bus Trips: {cityActivities.busTripsCompleted}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="drive-city-bus-btn"
                  onClick={() => {
                    const next = !drivingBus;
                    setDrivingBus(next);
                    if (next) {
                      setShowBusModal(false);
                      EARTH_VOICE_ENGINE.dispatchCommand("earth.drive_vehicle", {
                        vehicleName: "Anna Salai City Bus",
                        loshMet: step >= 3 && loshFollowing,
                      });
                    } else {
                      EARTH_VOICE_ENGINE.dispatchCommand("earth.exit_vehicle");
                    }
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold cursor-pointer ${
                    drivingBus
                      ? "bg-amber-400 text-black"
                      : "bg-sky-400 hover:bg-sky-300 text-black"
                  }`}
                >
                  {drivingBus ? "Exit Bus Driver Seat" : "Drive City Bus"}
                </button>
                {soloBus.passengers.some((p) => p.playerId === SOLO_PLAYER_ID) && (
                  <button
                    type="button"
                    onClick={() => {
                      const copy: SyncedBusState = { ...soloBus, passengers: soloBus.passengers.map((p) => ({ ...p })) };
                      const res = exitCityBus(copy, SOLO_PLAYER_ID);
                      setSoloBus(copy);
                      setPos({ x: res.exitPos[0], z: res.exitPos[1] });
                      EARTH_VOICE_ENGINE.dispatchCommand("earth.exit_vehicle");
                      setCityActivities((a) => {
                        const nextTrips = a.busTripsCompleted + 1;
                        dispatchMissionEvent({ type: "PLAYER_COMPLETED_BUS_JOURNEY" }, { busTripsCompleted: nextTrips });
                        return { ...a, busTripsCompleted: nextTrips };
                      });
                      setBusNotice(`Safely exited at ${res.stopName}.`);
                    }}
                    className="px-4 py-1.5 rounded-full bg-rose-500 hover:bg-rose-400 text-white text-xs font-extrabold cursor-pointer"
                  >
                    Exit Bus Safely
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Phase 13I: Online Multiplayer Coming Soon (by default) OR Live MP Panel when feature flag enabled */}
      {showMpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3">
          {!mpEnabled ? (
            <div className="w-full max-w-md rounded-3xl border border-sky-400/40 bg-[#071422] p-6 text-white shadow-2xl text-center space-y-4">
              <div className="flex justify-end -mt-2 -mr-2">
                <button type="button" onClick={() => setShowMpModal(false)} className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="mx-auto w-14 h-14 rounded-2xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center">
                <Users className="w-7 h-7 text-sky-300" />
              </div>
              <div className="space-y-1.5">
                <div className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-amber-300">
                  Coming Soon
                </div>
                <h2 className="text-xl font-extrabold tracking-tight text-white">
                  ONLINE MULTIPLAYER
                </h2>
                <p className="text-xs text-white/75 leading-relaxed">
                  Explore Chennai with friends. Shared adventures, city bus journeys and multiplayer activities are coming soon.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMpModal(false)}
                className="px-6 py-2 rounded-full bg-sky-500 hover:bg-sky-400 text-black text-xs font-extrabold cursor-pointer"
              >
                Continue Solo Adventure
              </button>
            </div>
          ) : (
            <div className="w-full max-w-md rounded-3xl border border-emerald-400/40 bg-[#071422] p-5 text-white shadow-2xl space-y-3.5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-emerald-300">Online Multiplayer</h2>
                <p className="text-[11px] text-white/70">Status: <span className="font-mono uppercase text-white">{mpState}</span></p>
              </div>
              <button type="button" onClick={() => setShowMpModal(false)} className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {mpNotice && (
              <div className="rounded-xl bg-white/10 px-3 py-2 text-[11px] text-sky-100">{mpNotice}</div>
            )}

            {mpState !== "in_room" ? (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const ok = mpClientRef.current?.connect(localPlayerIdRef.current, "Rex");
                    if (ok) {
                      setTimeout(() => mpClientRef.current?.createRoom(), 350);
                    }
                  }}
                  className="w-full py-2 rounded-full bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-extrabold cursor-pointer"
                >
                  Connect & Create Room
                </button>
                <div className="flex gap-2">
                  <input
                    value={mpJoinInput}
                    onChange={(e) => setMpJoinInput(e.target.value.toUpperCase())}
                    placeholder="Room Code (MP-XXXXXX)"
                    className="flex-1 rounded-full bg-white/10 border border-white/20 px-3 py-1.5 text-xs font-mono text-white placeholder:text-white/40"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const ok = mpClientRef.current?.connect(localPlayerIdRef.current, "Rex");
                      if (ok && mpJoinInput.trim()) {
                        setTimeout(() => mpClientRef.current?.joinRoom(mpJoinInput), 350);
                      }
                    }}
                    className="px-4 py-1.5 rounded-full bg-sky-500 hover:bg-sky-400 text-black text-xs font-extrabold cursor-pointer"
                  >
                    Join
                  </button>
                </div>
                <p className="text-[10px] text-white/55">
                  Requires <code>NEXT_PUBLIC_GAME_SERVER_URL</code> (ws/wss). When offline, Chennai runs cleanly in Solo mode.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-2xl bg-white/5 p-3 text-xs flex items-center justify-between gap-2">
                  <span>Room Code</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-emerald-300">{mpRoomCode}</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (mpRoomCode && typeof navigator !== "undefined" && navigator.clipboard) {
                          navigator.clipboard.writeText(mpRoomCode).catch(() => {});
                          setMpNotice(`Copied room code ${mpRoomCode}!`);
                        }
                      }}
                      className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-bold cursor-pointer"
                    >
                      Copy
                    </button>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-[10px] uppercase font-bold text-white/60">Players in City ({mpPlayers.length + 1})</div>
                  <div className="rounded-xl bg-white/5 px-3 py-1.5 text-xs font-bold text-amber-200">Rex (You)</div>
                  {mpPlayers.map((p) => (
                    <div key={p.playerId} className="rounded-xl bg-white/5 px-3 py-1.5 text-xs flex justify-between">
                      <span>{p.displayName}</span>
                      <span className="font-mono text-[10px] text-white/60">
                        {p.position.x.toFixed(0)}, {p.position.z.toFixed(0)}
                      </span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => mpClientRef.current?.leaveRoom()}
                  className="w-full py-2 rounded-full bg-rose-500 hover:bg-rose-400 text-white text-xs font-extrabold cursor-pointer"
                >
                  Leave Room (Return to Solo)
                </button>
              </div>
            )}
            </div>
          )}
        </div>
      )}

      {/* Phase 13I: Centered Chennai Exploration Journal (Chapters, Discoveries, NPCs, Achievements) */}
      {showJournal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3">
          <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl border border-violet-400/40 bg-[#0b0f22] p-4 sm:p-5 text-white shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-violet-300">Chennai Exploration Journal</h2>
                <p className="text-[11px] text-white/70">
                  {journal.discoveredIds.length}/{CHENNAI_DISCOVERIES.length} Landmarks • {journal.visitedDistricts.length} Districts • {journal.totalDiscoveryXp} Exploration XP
                </p>
              </div>
              <button type="button" onClick={() => setShowJournal(false)} className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {([["chapters", "Story Chapters"], ["discoveries", "Discoveries"], ["npcs", "NPCs & LOSH"], ["badges", "Achievements"]] as const).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setJournalTab(id)}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-bold whitespace-nowrap cursor-pointer ${journalTab === id ? "bg-violet-400 text-black" : "bg-white/10 text-white/80 hover:bg-white/20"}`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            {journalTab === "chapters" && (
              <div className="space-y-3">
                {CHENNAI_STORY_CHAPTERS.map((ch) => (
                  <div key={ch.id} className="rounded-2xl border border-white/10 bg-white/5 p-3 space-y-2">
                    <div>
                      <div className="text-xs font-extrabold text-amber-300">Chapter {ch.number} — {ch.title}</div>
                      <div className="text-[10px] text-white/65">{ch.subtitle}</div>
                    </div>
                    <div className="space-y-1.5">
                      {CHENNAI_CAMPAIGN_MISSIONS.filter((m) => m.chapter === ch.number).map((m) => {
                        const st = getMissionStatus(m, journal.completedMissionIds);
                        return (
                          <div key={m.id} className="rounded-xl bg-black/30 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                            <div>
                              <div className="font-bold flex items-center gap-1.5">
                                <span>{m.title}</span>
                                {m.optional && <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-white/70">Optional</span>}
                              </div>
                              <div className="text-[10px] text-white/65">{m.objectiveText}</div>
                            </div>
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase shrink-0 ${st === "completed" ? "bg-emerald-500/25 text-emerald-300" : st === "available" ? "bg-sky-500/25 text-sky-300" : "bg-white/10 text-white/45"}`}>
                              {st}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {journalTab === "discoveries" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CHENNAI_DISCOVERIES.map((d) => {
                  const found = journal.discoveredIds.includes(d.id);
                  return (
                    <div key={d.id} className={`rounded-2xl border p-3 ${found ? "border-emerald-400/40 bg-emerald-500/10" : "border-white/10 bg-white/5 opacity-75"}`}>
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>{found ? d.name : "Undiscovered Landmark"}</span>
                        <span className="text-[10px] text-amber-300">+{d.rewardXp} XP</span>
                      </div>
                      <div className="text-[10px] text-white/70 mt-1">
                        {found ? d.description : `Explore the ${d.districtId.toUpperCase()} district to discover.`}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {journalTab === "npcs" && (
              <div className="space-y-2">
                {CHENNAI_NPC_DIALOGUES.filter((d) => !d.requiresLoshMet || schoolFlags.loshFirstMeetingCompleted).map((d) => (
                  <div key={d.id} className="rounded-2xl border border-white/10 bg-white/5 p-3 space-y-1.5 text-xs">
                    <div className="font-bold text-sky-300">{d.npcName} <span className="text-[10px] text-white/55 font-normal">• {d.role}</span></div>
                    <div className="text-white/85">&ldquo;{d.line}&rdquo;</div>
                    {npcReplyId === d.id ? (
                      <div className="text-amber-200 bg-amber-500/10 rounded-xl px-2.5 py-1.5 text-[11px]">{d.followUp}</div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setNpcReplyId(d.id);
                          setJournal((p) => ({
                            ...p,
                            talkedDialogueIds: Array.from(new Set([...p.talkedDialogueIds, d.id])),
                          }));
                        }}
                        className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-bold cursor-pointer"
                      >
                        {d.replyChoice}
                      </button>
                    )}
                  </div>
                ))}
                {!schoolFlags.loshFirstMeetingCompleted && (
                  <div className="rounded-2xl border border-pink-400/30 bg-pink-500/10 p-3 text-[11px] text-pink-200">
                    LOSH&apos;s follow-up conversations unlock after meeting her at City School Library.
                  </div>
                )}
              </div>
            )}

            {journalTab === "badges" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CHENNAI_ACHIEVEMENTS.map((a) => {
                  const unlocked = journal.unlockedAchievementIds.includes(a.id);
                  const prog = getAchievementProgress(a.id, {
                    discoveredIds: journal.discoveredIds,
                    visitedDistricts: journal.visitedDistricts,
                    completedOrdersCount: cityActivities.completedOrderIds.length,
                    busTripsCompleted: cityActivities.busTripsCompleted,
                    exploredInRain: journal.exploredInRain,
                    exploredAtNight: journal.exploredAtNight,
                    loshMet: schoolFlags.loshFirstMeetingCompleted,
                  });
                  const pct = Math.min(100, Math.round((prog.current / Math.max(1, prog.target)) * 100));
                  return (
                    <div key={a.id} className={`rounded-2xl border p-3 space-y-1.5 ${unlocked ? "border-amber-400/50 bg-amber-500/15" : "border-white/10 bg-white/5 opacity-75"}`}>
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>{a.title}</span>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded uppercase ${unlocked ? "bg-amber-400 text-black" : "bg-white/10 text-white/60"}`}>
                          {unlocked ? "Unlocked" : `${prog.current}/${prog.target}`}
                        </span>
                      </div>
                      <div className="text-[10px] text-white/70">{a.description}</div>
                      <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                        <div className={`h-full transition-all ${unlocked ? "bg-amber-400" : "bg-sky-400/70"}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Phase 19: Living World Events & Campaign-Aware Character Check-ins */}
      {showLivingWorldModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3">
          <div
            data-testid="living-world-modal"
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl border border-teal-400/45 bg-[#070e1d] p-4 sm:p-5 text-white shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-teal-300">Living World & Character Bonds</h2>
                <p className="text-[11px] text-white/70 font-mono">
                  EVENTS COMPLETED: {livingWorld.completedEventIds.length} / {DYNAMIC_WORLD_EVENTS_19.filter((e) => e.world === "earth").length} • TRUST — LOSH {livingWorld.loshTrust} • MITU {livingWorld.mituTrust} • GAUTHAM {livingWorld.gauthamTrust}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close living world modal"
                onClick={() => setShowLivingWorldModal(false)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                {
                  label: "Check in with LOSH",
                  color: "border-pink-400/40 bg-pink-500/15 text-pink-200",
                  onClick: () => {
                    const resp = getLoshContextualDialogue({
                      loshMet: schoolFlags.loshFirstMeetingCompleted,
                      collected: totalCollected500,
                      deposited: sumCounts(expedition.deposited) + sumCounts(expedition.consumed),
                      assembledStages: expedition.completedAssemblyStages.length,
                      districtId: resolveFuturisticDistrict(pos.x, pos.z).id,
                      insideBuilding: insideBuilding?.id ?? null,
                      hour: simClock.hour,
                    });
                    setDialogue({ speaker: resp.speaker, title: resp.activityHint, text: resp.line, stepNum: step, mood: "normal" });
                  },
                },
                {
                  label: "Briefing: Dr. Mitu",
                  color: "border-sky-400/40 bg-sky-500/15 text-sky-200",
                  onClick: () => {
                    const resp = getMituContextualBriefing({
                      loshMet: schoolFlags.loshFirstMeetingCompleted,
                      collected: totalCollected500,
                      deposited: sumCounts(expedition.deposited) + sumCounts(expedition.consumed),
                      assembledStages: expedition.completedAssemblyStages.length,
                      districtId: resolveFuturisticDistrict(pos.x, pos.z).id,
                      insideBuilding: insideBuilding?.id ?? null,
                      hour: simClock.hour,
                    });
                    setDialogue({ speaker: resp.speaker, title: resp.activityHint, text: resp.line, stepNum: step, mood: "normal" });
                  },
                },
                {
                  label: "Logistics: Gautham",
                  color: "border-amber-400/40 bg-amber-500/15 text-amber-200",
                  onClick: () => {
                    const resp = getGauthamLogisticsUpdate({
                      loshMet: schoolFlags.loshFirstMeetingCompleted,
                      collected: totalCollected500,
                      deposited: sumCounts(expedition.deposited) + sumCounts(expedition.consumed),
                      assembledStages: expedition.completedAssemblyStages.length,
                      districtId: resolveFuturisticDistrict(pos.x, pos.z).id,
                      insideBuilding: insideBuilding?.id ?? null,
                      hour: simClock.hour,
                    });
                    setDialogue({ speaker: resp.speaker, title: resp.activityHint, text: resp.line, stepNum: step, mood: "normal" });
                  },
                },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => {
                    playSfx("click");
                    btn.onClick();
                  }}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer hover:brightness-110 transition ${btn.color}`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-teal-300">
                Optional Earth Dynamic Events (500-Component Campaign Safe)
              </div>
              {DYNAMIC_WORLD_EVENTS_19.filter((e) => e.world === "earth").map((evt) => {
                const done = livingWorld.completedEventIds.includes(evt.id);
                const active = livingWorld.activeEventId === evt.id;
                const avail = isDynamicEventAvailable(evt, simClock.hour, livingWorld.completedEventIds);
                return (
                  <div
                    key={evt.id}
                    data-testid={`living-event-${evt.id}`}
                    className="rounded-xl border border-white/15 bg-white/5 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-2">
                        <span>{evt.title}</span>
                        <span className="text-[10px] font-mono text-teal-300">{evt.districtOrSector}</span>
                      </div>
                      <div className="text-[11px] text-white/70 mt-0.5">{evt.description}</div>
                      <div className="text-[10px] font-mono text-amber-300 mt-1">
                        +{evt.rewardCoins} Coins • +{evt.rewardXp} XP • +{evt.trustGain} Trust
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {done ? (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-500/25 border border-emerald-400/50 text-[10px] font-bold text-emerald-200">
                          Completed
                        </span>
                      ) : active ? (
                        <button
                          type="button"
                          onClick={() => {
                            const res = completeLivingWorldEvent(livingWorld, evt.id);
                            setLivingWorld(res.next);
                            playSfx("collect");
                            EARTH_VOICE_ENGINE.dispatchCommand("earth.event_complete", {
                              eventName: evt.title,
                              language: voiceLang,
                            });
                          }}
                          className="px-3 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-[#050811] text-[10px] font-extrabold uppercase cursor-pointer"
                        >
                          Complete Event
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setLivingWorld((prev) => startLivingWorldEvent(prev, evt.id));
                            playSfx("click");
                          }}
                          className={`px-3 py-1.5 rounded-full text-[10px] font-extrabold uppercase cursor-pointer ${
                            avail
                              ? "bg-teal-400 hover:bg-teal-300 text-[#050811]"
                              : "bg-white/15 hover:bg-white/25 text-white"
                          }`}
                        >
                          {avail ? "Start Event" : "Track Event"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Phase 13N: 36-Region Indian Expedition, 500-Component Manifest, Dr. Mitu HQ & 3D Assembly Hangar */}
      {showExpedition && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl border border-amber-400/45 bg-[#070e1d] p-4 sm:p-5 text-white shadow-2xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-amber-300">Wildarion Spacecraft Project — 500 Components</h2>
                <p className="text-[11px] text-white/70 font-mono">
                  COLLECTED: {totalCollected500} / {TOTAL_REQUIRED_COMPONENTS} • REGIONS: {expedition.completedRegionIds.length} / 36 • ASSEMBLY: {expedition.completedAssemblyStages.length} / 7
                </p>
              </div>
              <button
                type="button"
                aria-label="Close expedition drawer"
                onClick={() => setShowExpedition(false)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {([["manifest", "500 Manifest"], ["regions", "36 Regions & Scanner"], ["hq", "Dr. Mitu HQ"], ["gautham", "Gautham (PA)"], ["hangar", "3D Assembly Hangar"]] as const).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => { setExpTab(id); setExpNotice(null); }}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-bold whitespace-nowrap cursor-pointer ${expTab === id ? "bg-amber-400 text-black" : "bg-white/10 text-white/80 hover:bg-white/20"}`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            {expNotice && (
              <div className="rounded-xl bg-sky-500/20 border border-sky-400/35 px-3 py-2 text-xs text-sky-100">{expNotice}</div>
            )}

            {expTab === "manifest" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SPACECRAFT_COMPONENTS_12.map((cat) => {
                  const have = (expedition.carried[cat.id] ?? 0) + (expedition.deposited[cat.id] ?? 0) + (expedition.consumed[cat.id] ?? 0);
                  const pct = Math.min(100, Math.round((have / cat.requiredQty) * 100));
                  return (
                    <div key={cat.id} className="rounded-2xl border border-white/10 bg-white/5 p-3 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>{cat.name}</span>
                        <span className="font-mono text-amber-300">{have}/{cat.requiredQty}</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full transition-all" style={{ width: `${pct}%`, backgroundColor: cat.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {expTab === "regions" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[55vh] overflow-y-auto pr-1">
                {REGIONAL_EXPEDITIONS_36.map((exp) => {
                  const done = expedition.completedRegionIds.includes(exp.regionId);
                  const worldCfg = REGIONAL_WORLD_CATALOG_36[exp.regionId];
                  return (
                    <div key={exp.missionId} className={`rounded-2xl border p-3 space-y-2 ${done ? "border-emerald-400/45 bg-emerald-500/10" : "border-white/10 bg-white/5"}`}>
                      <div className="flex items-center justify-between gap-2 text-xs font-bold">
                        <span className="truncate">{exp.title}</span>
                        <span className="font-mono text-[10px] text-amber-300 shrink-0">{exp.totalQuota} u</span>
                      </div>
                      <div className="text-[10px] text-white/65">
                        {exp.npcName} ({worldCfg?.npcProfile.role ?? exp.npcRole}) • {exp.biomeLabel}
                      </div>
                      {worldCfg && (
                        <div className="text-[9px] text-sky-200/80 bg-sky-500/10 border border-sky-400/20 rounded-lg px-2 py-1 space-y-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate"><strong>Landmark:</strong> {worldCfg.landmarkTitle} • <span className="capitalize">{worldCfg.roadStyle.replace("_", " ")}</span></span>
                            <button
                              type="button"
                              onClick={() => setExpandedRegionInfo(expandedRegionInfo === exp.regionId ? null : exp.regionId)}
                              className="text-[9px] font-bold text-amber-300 underline shrink-0 cursor-pointer"
                            >
                              {expandedRegionInfo === exp.regionId ? "Hide" : "Facility"}
                            </button>
                          </div>
                          <div className="text-white/70 truncate">&ldquo;{getFieldOfficerDialogue(exp.regionId, expedition).line}&rdquo;</div>
                          <div className="text-white/60 truncate">Destinations: {worldCfg.destinations.map((d) => d.name).join(" • ")}</div>
                          {expandedRegionInfo === exp.regionId && (() => {
                            const fac = REGIONAL_FACILITIES_36[exp.regionId];
                            const dlg = getFieldOfficerDialogue(exp.regionId, expedition);
                            return fac ? (
                              <div className="mt-1 pt-1 border-t border-sky-400/20 space-y-0.5 text-white/80">
                                <div className="font-bold text-emerald-300">{fac.name} ({fac.tier === "flagship_detailed" ? "Flagship" : "Configured"})</div>
                                <div>{fac.researchReport}</div>
                                <div className="text-amber-200/90">⚠ {fac.environmentalWarning}</div>
                                <div className="text-sky-200/90 italic">{dlg.guidance}</div>
                              </div>
                            ) : null;
                          })()}
                        </div>
                      )}
                      <div className="space-y-1">
                        {exp.sites.map((site) => {
                          const st = getResourceSiteStatus(expedition, site.id);
                          const rem = getSiteRemainingQuantity(expedition, site.id);
                          const collected = st === "completed";
                          const isAtSite =
                            !collected &&
                            canInteractWithResourceSite(
                              site,
                              activeRegionId,
                              pos,
                              EXTRACTION_INTERACTION_RADIUS_M
                            ).ok;
                          return (
                            <div key={site.id} className="bg-black/30 rounded-xl px-2.5 py-1.5 text-[10px] space-y-0.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate font-semibold">
                                  {site.name} ({rem}/{site.quantity}× {site.componentId})
                                </span>
                                {collected ? (
                                  <span className="text-emerald-300 font-bold shrink-0">Collected ✓</span>
                                ) : isAtSite ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setShowExpedition(false);
                                      openResourceExtraction(site);
                                    }}
                                    className="px-2.5 py-0.5 rounded-full bg-amber-400 hover:bg-amber-300 text-black font-extrabold shrink-0 cursor-pointer"
                                  >
                                    {st === "partial" ? "Finish Extraction" : "Extract Here"}
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const reg = INDIA_REGIONS_36.find((r) => r.id === exp.regionId);
                                      if (reg && activeRegionId !== exp.regionId) {
                                        setSelectedRegion(reg);
                                        setActiveRegionId(reg.id);
                                      }
                                      setLocalWaypoint({ pos: [site.x, 0, site.z], label: site.name });
                                      setShowExpedition(false);
                                      setDialogue({
                                        speaker: "GAUTHAM",
                                        title: "Site Locked on Radar",
                                        text: `Navigate to the gold beacon at ${site.name} in ${exp.title} to collect ${site.quantity} units.`,
                                        stepNum: step,
                                        mood: "normal",
                                      });
                                    }}
                                    className="px-2.5 py-0.5 rounded-full bg-sky-400/25 hover:bg-sky-400/40 text-sky-200 font-extrabold shrink-0 cursor-pointer"
                                  >
                                    Track &amp; Go →
                                  </button>
                                )}
                              </div>
                              <div className="text-[9px] text-white/55 truncate">{COLLECTION_METHODS_12[site.componentId]}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {expTab === "hq" && (
              <div className="space-y-3">
                <div className="rounded-2xl bg-white/5 border border-sky-400/25 p-4 space-y-2">
                  <div className="text-xs font-extrabold text-sky-300">Dr. Mitu — Rex&apos;s Sister &amp; Spacecraft Programme Director (Wildarion Space HQ, fictional)</div>
                  <p className="text-xs text-white/85 leading-relaxed">
                    &ldquo;{expedition.spacecraftCompleted ? CHARACTER_CANON_13O.drMitu.lines.handoverReady : CHARACTER_CANON_13O.drMitu.lines.intro}&rdquo;
                  </p>
                  <p className="text-[11px] text-sky-200/80 italic">
                    &ldquo;{CHARACTER_CANON_13O.drMitu.lines.encouragement}&rdquo;
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
                  <div className="rounded-2xl bg-white/5 p-3"><div className="text-amber-300 text-lg font-extrabold">{sumCounts(expedition.carried)}</div><div className="text-[10px] text-white/65">Carried by Rex</div></div>
                  <div className="rounded-2xl bg-white/5 p-3"><div className="text-sky-300 text-lg font-extrabold">{sumCounts(expedition.deposited)}</div><div className="text-[10px] text-white/65">At HQ Storage</div></div>
                  <div className="rounded-2xl bg-white/5 p-3"><div className="text-emerald-300 text-lg font-extrabold">{sumCounts(expedition.consumed)}</div><div className="text-[10px] text-white/65">Assembled</div></div>
                </div>
                {!hqProximity.ok && (
                  <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 p-2.5 flex items-center justify-between gap-2 text-[11px] text-amber-200">
                    <span>{hqProximity.error}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const tnReg = INDIA_REGIONS_36.find((r) => r.id === HQ_REGION_ID);
                        if (tnReg && activeRegionId !== HQ_REGION_ID) {
                          setSelectedRegion(tnReg);
                          setActiveRegionId(HQ_REGION_ID);
                        }
                        setLocalWaypoint({
                          pos: [HQ_INTERACTION_POS.x, 0, HQ_INTERACTION_POS.z],
                          label: "Wildarion Spaceport HQ",
                        });
                        setShowExpedition(false);
                      }}
                      className="px-2.5 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-black text-[10px] font-extrabold shrink-0 cursor-pointer"
                    >
                      Track HQ →
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  disabled={!hqProximity.ok || sumCounts(expedition.carried) === 0}
                  title={!hqProximity.ok ? hqProximity.error : undefined}
                  onClick={() => {
                    const res = depositCarriedAtHQ(expedition, {
                      regionId: activeRegionId,
                      playerPos: pos,
                      radiusM: HQ_INTERACTION_RADIUS_M,
                    });
                    if (res.error) {
                      setExpNotice(res.error);
                      return;
                    }
                    if (res.depositedCount > 0) {
                      expeditionRef.current = res.next;
                      setExpedition(res.next);
                      playSfx("success");
                      EARTH_VOICE_ENGINE.dispatchCommand("expedition.deposit_components", {
                        deposited: sumCounts(res.next.deposited) + sumCounts(res.next.consumed),
                        language: voiceLang,
                      });
                      setExpNotice(`Deposited ${res.depositedCount} components to Dr. Mitu at Wildarion HQ!`);
                      setDialogue({
                        speaker: "DR. MITU",
                        title: "Components Received at HQ",
                        text: `Thank you Rex! Received ${res.depositedCount} spacecraft components into our assembly bay.`,
                        stepNum: step,
                        mood: "excited",
                      });
                    }
                  }}
                  className="w-full py-2.5 rounded-full bg-emerald-400 hover:bg-emerald-300 disabled:opacity-40 text-black text-xs font-extrabold cursor-pointer"
                >
                  Hand Over Carried Components to Dr. Mitu ({sumCounts(expedition.carried)})
                </button>
              </div>
            )}

            {expTab === "gautham" && (
              <div className="space-y-3">
                <div className="rounded-2xl bg-white/5 border border-amber-400/30 p-4 space-y-1.5">
                  <div className="text-xs font-extrabold text-amber-300">
                    {CHARACTER_CANON_13O.gautham.name} — {CHARACTER_CANON_13O.gautham.designation}
                  </div>
                  <p className="text-xs text-white/90">&ldquo;{gauthamBriefing.headline}&rdquo;</p>
                  <p className="text-[11px] text-sky-200/85">{gauthamBriefing.drMituStatus}</p>
                  <div className="text-[10px] text-emerald-200/90 bg-emerald-500/10 border border-emerald-400/25 rounded-xl px-2.5 py-1.5">
                    <strong>Current Routine ({gauthamSchedule.location}):</strong> {gauthamSchedule.activity}
                  </div>
                  <div className="rounded-xl bg-black/35 border border-white/10 p-2.5 space-y-1">
                    <div className="text-[9px] font-bold text-amber-300 uppercase tracking-wider">HQ Conversation — Dr. Mitu &amp; Gautham</div>
                    {activeMituGauthamDialogue.lines.map((ln, idx) => (
                      <div key={idx} className="text-[10px] text-white/85">
                        <span className={`font-bold ${ln.speaker === "DR. MITU" ? "text-sky-300" : "text-amber-200"}`}>{ln.speaker}:</span> &ldquo;{ln.text}&rdquo;
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 font-mono text-[10px]">
                    <div className="rounded-xl bg-black/35 p-2 text-center"><div className="text-amber-300 font-bold text-sm">{gauthamBriefing.remainingToCollect}</div><div>Remaining</div></div>
                    <div className="rounded-xl bg-black/35 p-2 text-center"><div className="text-sky-300 font-bold text-sm">{gauthamBriefing.carriedCount}</div><div>Carried</div></div>
                    <div className="rounded-xl bg-black/35 p-2 text-center"><div className="text-indigo-300 font-bold text-sm">{gauthamBriefing.depositedCount}</div><div>At HQ</div></div>
                    <div className="rounded-xl bg-black/35 p-2 text-center"><div className="text-emerald-300 font-bold text-sm">{gauthamBriefing.consumedCount}</div><div>Assembled</div></div>
                  </div>
                  {(gauthamBriefing.nextRegionName || gauthamBriefing.nextAssemblyTitle) && (
                    <div className="text-[10px] text-white/75 pt-1">
                      {gauthamBriefing.nextRegionName && <span>Next Region: <strong className="text-amber-200">{gauthamBriefing.nextRegionName}</strong></span>}
                      {gauthamBriefing.nextRegionName && gauthamBriefing.nextAssemblyTitle && <span> • </span>}
                      {gauthamBriefing.nextAssemblyTitle && <span>Next Stage: <strong className="text-sky-200">{gauthamBriefing.nextAssemblyTitle}</strong></span>}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl bg-white/5 border border-white/10 p-3 space-y-2">
                  <div className="text-[11px] font-extrabold text-sky-300 uppercase tracking-wider">7-Chapter Story Arc — Rex, Dr. Mitu &amp; Gautham</div>
                  <div className="space-y-1.5 max-h-[200px] overflow-y-auto pr-1">
                    {PHASE13O_STORY_CHAPTERS.map((ch) => (
                      <div key={ch.id} className="rounded-xl bg-black/30 p-2.5 text-[10px] space-y-0.5">
                        <div className="flex items-center justify-between font-bold text-amber-200">
                          <span>Chapter {ch.number}: {ch.title}</span>
                          <span className="text-[9px] text-sky-300">{ch.speaker}</span>
                        </div>
                        <div className="text-white/70">{ch.summary}</div>
                        <div className="text-white/90 italic">&ldquo;{ch.dialogue}&rdquo;</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="rounded-2xl bg-white/5 border border-white/10 p-3 space-y-1.5">
                    <div className="text-[10px] font-extrabold text-emerald-300 uppercase tracking-wider">Wildarion HQ Wings ({WILDARION_HQ_ROOMS.length})</div>
                    <div className="flex flex-wrap gap-1">
                      {WILDARION_HQ_ROOMS.map((room) => (
                        <span key={room} className="px-2 py-0.5 rounded-full bg-white/10 text-[9px] text-white/80">{room}</span>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white/5 border border-white/10 p-3 space-y-1.5">
                    <div className="text-[10px] font-extrabold text-amber-300 uppercase tracking-wider">Optional Field Activities ({INDIA_OPTIONAL_ACTIVITIES.length})</div>
                    <div className="space-y-1">
                      {INDIA_OPTIONAL_ACTIVITIES.map((act) => (
                        <div key={act.id} className="text-[9px] text-white/80 flex justify-between gap-2">
                          <span className="truncate">{act.title}</span>
                          <span className="font-mono text-amber-300 shrink-0">+{act.rewardXp} XP</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {expTab === "hangar" && (
              <div className="space-y-3">
                <SpacecraftAssemblyView completedStages={expedition.completedAssemblyStages} />
                <div className="space-y-1.5">
                  {SPACECRAFT_ASSEMBLY_STAGES.map((st) => {
                    const done = expedition.completedAssemblyStages.includes(st.stage);
                    const check = canRunAssemblyStage(expedition, st.stage);
                    return (
                      <div key={st.id} className={`rounded-2xl border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs ${done ? "border-emerald-400/45 bg-emerald-500/10" : "border-white/10 bg-white/5"}`}>
                        <div>
                          <div className="font-bold">Stage {st.stage}: {st.title}</div>
                          <div className="text-[10px] text-white/70">{done ? st.drMituLine : st.description}</div>
                        </div>
                        {done ? (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-400/25 text-emerald-300 text-[10px] font-extrabold shrink-0">Built ✓</span>
                        ) : (
                          <button
                            type="button"
                            disabled={!hqProximity.ok || !check.ok}
                            title={!hqProximity.ok ? hqProximity.error : check.error}
                            onClick={() => {
                              const res = completeAssemblyStage(expedition, st.stage, {
                                regionId: activeRegionId,
                                playerPos: pos,
                                radiusM: HQ_INTERACTION_RADIUS_M,
                              });
                              if (res.ok) {
                                expeditionRef.current = res.next;
                                setExpedition(res.next);
                                playSfx("success");
                                setExpNotice(`Stage ${st.stage} Complete: ${st.drMituLine}`);
                                EARTH_VOICE_ENGINE.dispatchCommand("expedition.complete_assembly", {
                                  assembledStages: res.next.completedAssemblyStages.length,
                                  language: voiceLang,
                                });
                                if (res.next.spacecraftCompleted) {
                                  setShowExpedition(false);
                                  setShowAssemblyCinematic(true);
                                }
                              } else {
                                setExpNotice(res.error ?? "Requirements missing.");
                              }
                            }}
                            className="px-3 py-1 rounded-full bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-black text-[10px] font-extrabold shrink-0 cursor-pointer"
                          >
                            {st.miniTaskLabel}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
                {expedition.spacecraftCompleted && (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      type="button"
                      data-testid="open-assembly-film-btn"
                      onClick={() => {
                        setShowExpedition(false);
                        setShowAssemblyCinematic(true);
                      }}
                      className="flex-1 text-center py-2.5 px-4 rounded-full bg-amber-400 hover:bg-amber-300 text-black text-xs font-extrabold cursor-pointer"
                    >
                      🎬 Watch 3D Spacecraft Assembly Film
                    </button>
                    <Link
                      href="/campaign"
                      className="flex-1 text-center py-2.5 px-4 rounded-full bg-sky-400 hover:bg-sky-300 text-black text-xs font-extrabold"
                    >
                      Proceed to Launch (/campaign) →
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3D Spacecraft Assembly Cinematic (500 Components -> Dr. Mitu & Gautham -> /campaign) */}
      {showAssemblyCinematic && (
        <SpacecraftAssemblyCinematic
          onProceedToCampaign={() => {
            setAssemblyFilmWatched(true);
            setShowAssemblyCinematic(false);
            router.push("/campaign");
          }}
          onClose={() => {
            setAssemblyFilmWatched(true);
            setShowAssemblyCinematic(false);
          }}
        />
      )}

      {/* Phase 13Q/16: Interactive Resource Extraction Minigame Modal */}
      {activeExtractSite && (
        <ExtractionMinigameModal
          site={activeExtractSite}
          collectedCount={getSiteCollectedCount(expedition, activeExtractSite.id)}
          onPartialCollect={(units) => {
            if (extractionLockRef.current) return;
            const res = completePartialResourceExtraction(
              expeditionRef.current,
              activeExtractSite.id,
              units,
              true,
              { regionId: activeRegionId, playerPos: pos, radiusM: EXTRACTION_INTERACTION_RADIUS_M }
            );
            if (res.ok && res.collectedNow > 0) {
              expeditionRef.current = res.next;
              setExpedition(res.next);
              playSfx("collect");
              setExpNotice(
                `Partial recovery: +${res.collectedNow} at ${activeExtractSite.name} (${getSiteRemainingQuantity(res.next, activeExtractSite.id)} left).`
              );
            }
          }}
          onComplete={(passed) => {
            if (extractionLockRef.current) return;
            extractionLockRef.current = true;
            const res = completeResourceExtraction(
              expeditionRef.current,
              activeExtractSite.id,
              passed,
              { regionId: activeRegionId, playerPos: pos, radiusM: EXTRACTION_INTERACTION_RADIUS_M }
            );
            if (res.ok && res.awarded) {
              expeditionRef.current = res.next;
              setExpedition(res.next);
              setNearResourceSite(null);
              playSfx("collect");
              PHASE13Z_AUDIO.playCue("collect");
              const siteTotal = activeExtractSite.quantity;
              const msg = `Recovered ${siteTotal} ${res.awarded.componentId.replace(/_/g, " ")} at ${activeExtractSite.name}! Total: ${getTotalAccountedComponents(res.next)} of ${TOTAL_REQUIRED_COMPONENTS}.`;
              setExpNotice(msg);
              setDialogue({
                speaker: "DR. MITU",
                title: "Component Batch Recovered",
                text: msg,
                stepNum: step,
                mood: "excited",
              });
            } else if (!passed) {
              extractionLockRef.current = false;
              const failMsg = res.error ?? "Extraction calibration missed — try again.";
              setExpNotice(failMsg);
              setDialogue({
                speaker: "GAUTHAM",
                title: "Retry Calibration",
                text: failMsg,
                stepNum: step,
                mood: "warning",
              });
            }
          }}
          onClose={() => {
            extractionLockRef.current = false;
            setActiveExtractSite(null);
          }}
        />
      )}

      {/* Unified Moon-Parity Earth Settings Modal (Controls, Camera, Graphics, Audio) */}
      <EarthSettingsModal
        open={showSettingsModal}
        initialTab={settingsTab}
        hudSettings={hudSettings}
        cameraPrefs={cameraPrefs}
        audioPrefs={audioPrefs}
        onSaveHudSettings={(next) => {
          setHudSettings(next);
          saveEarthHudSettings(next);
          setSimWeather((w) =>
            setWeatherTarget({ ...w, quality: next.graphicsQuality }, next.weatherMode, false)
          );
          if (next.timeMode !== "auto") {
            const hourMap = { morning: 7.5, noon: 12.5, evening: 17.5, night: 21.5 };
            setSimClock((c) => ({ ...c, hour: hourMap[next.timeMode as keyof typeof hourMap] }));
          }
        }}
        onChangeCameraPrefs={setCameraPrefs}
        onResetCamera={() => setCameraResetTick((t) => t + 1)}
        onChangeAudioPrefs={(next) => {
          setAudioPrefs(next);
          cityAmbience.unlock();
          cityAmbience.setPreferences(next);
          PHASE13Z_AUDIO.unlock();
          PHASE13Z_AUDIO.setMuted(next.muted);
        }}
        onClose={() => setShowSettingsModal(false)}
      />

      {/* Phases 001–005: Chennai Smart Transit Hub (Autonomous EV Taxis, City Bus, Elevated Metro) */}
      <EarthTransitModal
        open={showTransitModal}
        playerPos={pos}
        taxiState={taxiState}
        busState={soloBus}
        trafficLabel={trafficTelemetry.congestionLabel}
        onHailTaxi={(destId) => {
          const res = hailAutonomousTaxi(pos.x, pos.z, destId);
          if (res.ok && res.state) {
            setActiveRegionId("tn");
            setTaxiState(res.state);
          }
        }}
        onRideMetro={(stationId) => {
          const st = CHENNAI_METRO_STATIONS.find((s) => s.id === stationId);
          if (!st) return;
          setActiveRegionId("tn");
          setTeleportTarget((t) => ({ pos: [st.pos[0] + 6, st.pos[2]], seq: (t?.seq ?? 0) + 1 }));
          setDiscoveryToast(`Chennai Metro arrived at ${st.name}`);
          window.setTimeout(() => setDiscoveryToast(null), 3200);
        }}
        onOpenBusModal={() => { setShowBusModal(true); setBusNotice(null); }}
        onClose={() => setShowTransitModal(false)}
      />

      {/* Phases 006–010: Chennai City Operations (Airport, Port, Smart Buildings, Robots) */}
      <EarthCityOpsModal
        open={showCityOpsModal}
        airportState={airportState}
        portState={portState}
        smartBuildings={smartBuildings}
        onBoardFlight={(flightId) => {
          const res = checkInAirportFlight(airportState, flightId);
          if (!res.ok || !res.route) return;
          setAirportState(res.next);
          const reg = INDIA_REGIONS_36.find((r) => r.id === res.route!.regionId);
          if (reg) {
            setSelectedRegion(reg);
            setActiveRegionId(reg.id);
            setDiscoveryToast(`Flight ${res.route.flightCode} landed in ${res.route.destinationCity}!`);
            window.setTimeout(() => setDiscoveryToast(null), 3500);
          }
        }}
        onDispatchCargo={(cargoId) => {
          const res = dispatchPortCargo(portState, cargoId);
          if (!res.ok || !res.cargo) return;
          setPortState(res.next);
          setDiscoveryToast(`Port Crane ${res.cargo.craneId}: Dispatched ${res.cargo.cargoTitle} (+₹${res.cargo.rewardCredits})`);
          window.setTimeout(() => setDiscoveryToast(null), 3500);
        }}
        onUpdateBuilding={(bId, patch) => {
          setSmartBuildings((prev) => updateSmartBuilding(prev, bId, patch));
        }}
        onClose={() => setShowCityOpsModal(false)}
      />

      {/* Phases 011–015: Hospital, Research Labs, Underground Vault B3, Smart Mall & Monsoon */}
      <EarthScienceMallModal
        open={showScienceModal}
        scienceState={scienceState}
        currentWeather={simWeather.target}
        onCompleteHospital={(id) => {
          const res = completeHospitalMission(scienceState, id);
          if (!res.ok || !res.mission) return;
          setScienceState(res.next);
          setDiscoveryToast(`Hospital Mission: ${res.mission.title} (+${res.mission.rewardXp} XP)`);
          window.setTimeout(() => setDiscoveryToast(null), 3200);
        }}
        onCompleteLab={(id) => {
          const res = completeLabExperiment(scienceState, id);
          if (!res.ok || !res.exp) return;
          setScienceState(res.next);
          setDiscoveryToast(`Tech Unlocked: ${res.exp.techUnlock}`);
          window.setTimeout(() => setDiscoveryToast(null), 3200);
        }}
        onSolveVault={(id, code) => {
          const res = solveUndergroundPuzzle(scienceState, id, code);
          if (!res.ok) return res.error ?? "Incorrect code.";
          setScienceState(res.next);
          setDiscoveryToast("Sub-Level B3 Vault Unlocked!");
          window.setTimeout(() => setDiscoveryToast(null), 3200);
          return null;
        }}
        onPurchaseMall={(id) => {
          const res = purchaseMallItem(scienceState, id);
          if (!res.ok || !res.item) return;
          setScienceState(res.next);
          setDiscoveryToast(`Purchased ${res.item.itemName}`);
          window.setTimeout(() => setDiscoveryToast(null), 3200);
        }}
        onCompleteWeather={(id) => {
          const res = completeWeatherMission(scienceState, id, simWeather.target);
          if (!res.ok) return res.error ?? "Weather condition not met.";
          setScienceState(res.next);
          setDiscoveryToast(`Weather Mission Synced: ${res.mission?.title}`);
          window.setTimeout(() => setDiscoveryToast(null), 3200);
          return null;
        }}
        onClose={() => setShowScienceModal(false)}
      />

      {/* Phases 016–020: Flood Drainage, Day/Night Grid, Smart Home & Vertical Farms */}
      <EarthInfraHomeModal
        open={showInfraModal}
        infraState={infraState}
        rainIntensity={simWeather.rainIntensity}
        simHour={simClock.hour}
        onClearDrain={(id) => {
          const res = clearStormDrain(infraState, id);
          if (res.ok) setInfraState(res.next);
        }}
        onRepairSubstation={(id) => {
          const res = repairSubstationOutage(infraState, id);
          if (res.ok) {
            setInfraState(res.next);
            setDiscoveryToast("Substation Repaired & Online!");
            window.setTimeout(() => setDiscoveryToast(null), 3000);
          }
        }}
        onToggleAppliance={(id) => setInfraState((prev) => toggleSmartHomeAppliance(prev, id))}
        onHarvestFarm={(id) => {
          const res = irrigateAndHarvestFarm(infraState, id);
          if (res.ok) {
            setInfraState(res.next);
            setDiscoveryToast(`Harvested ${res.harvested} hydro-crop units!`);
            window.setTimeout(() => setDiscoveryToast(null), 3000);
          }
        }}
        onClose={() => setShowInfraModal(false)}
      />

      {/* Phases 021–025: Futuristic Schools, Emergency Response, Construction, Tunnels & Festivals */}
      <EarthCivicFestivalsModal
        open={showCivicModal}
        civicState={civicState}
        onCompleteSchool={(id) => {
          const res = completeSchoolActivity(civicState, id);
          if (res.ok && res.activity) {
            setCivicState(res.next);
            setDiscoveryToast(`School STEM: ${res.activity.title} (+${res.activity.rewardXp} XP)`);
            window.setTimeout(() => setDiscoveryToast(null), 3000);
          }
        }}
        onDispatchEmergency={(id) => {
          const res = dispatchEmergencyUnit(civicState, id);
          if (res.ok && res.mission) {
            setCivicState(res.next);
            setDiscoveryToast(`Emergency Unit Dispatched: ${res.mission.title}`);
            window.setTimeout(() => setDiscoveryToast(null), 3000);
          }
        }}
        onAdvanceConstruction={(siteId) => {
          const res = advanceConstructionSite(civicState, siteId);
          if (res.ok) {
            setCivicState(res.next);
            setDiscoveryToast(`Construction Advanced to Stage ${res.newStage}/3!`);
            window.setTimeout(() => setDiscoveryToast(null), 3000);
          }
        }}
        onTraverseTunnel={(portalId) => {
          const res = traverseUndergroundTunnel(civicState, portalId);
          if (res.ok && res.destination) {
            setCivicState(res.next);
            setActiveRegionId("tn");
            setTeleportTarget((t) => ({ pos: [res.destination!.pos[0], res.destination!.pos[2]], seq: (t?.seq ?? 0) + 1 }));
            setDiscoveryToast(`Tunnel Transit → ${res.destination.name}`);
            window.setTimeout(() => setDiscoveryToast(null), 3000);
          }
        }}
        onAttendFestival={(id) => {
          const res = attendFestivalMarket(civicState, id);
          if (res.ok && res.festival) {
            setCivicState(res.next);
            setDiscoveryToast(`Festival Celebrated: ${res.festival.name}`);
            window.setTimeout(() => setDiscoveryToast(null), 3000);
          }
        }}
        onClose={() => setShowCivicModal(false)}
      />

      {/* Unified Moon-Parity Earth Pause Menu */}
      <EarthPauseModal
        open={showPauseModal}
        regionName={activeRegion.name}
        totalCollected500={totalCollected500}
        totalRequired500={TOTAL_REQUIRED_COMPONENTS}
        onResume={() => setShowPauseModal(false)}
        onOpenMap={() => setShowIndiaMap(true)}
        onOpenSettings={() => { setSettingsTab("controls"); setShowSettingsModal(true); }}
        onOpenExpedition={() => { setShowExpedition(true); setExpNotice(null); }}
        onOpenJournal={() => setShowJournal(true)}
        onOpenFood={() => { setShowFoodModal(true); setFoodNotice(null); }}
        onOpenBus={() => { setShowBusModal(true); setBusNotice(null); }}
      />

      {/* Phase 13J: Restrained Mission & Achievement Celebration Toast */}
      {celebrationToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[min(92vw,380px)] rounded-2xl border border-amber-400/60 bg-[#0b1022]/95 px-4 py-3 text-white shadow-2xl backdrop-blur-md flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Award className={`w-6 h-6 shrink-0 ${celebrationToast.kind === "achievement" ? "text-amber-400" : "text-emerald-400"}`} />
            <div>
              <div className="text-xs font-extrabold text-amber-200">{celebrationToast.title}</div>
              <div className="text-[10px] text-white/75">{celebrationToast.detail}</div>
            </div>
          </div>
          <button type="button" onClick={() => setCelebrationToast(null)} className="p-1 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
      <AssetStreamHud label="Earth" />
    </div>
  );
}
