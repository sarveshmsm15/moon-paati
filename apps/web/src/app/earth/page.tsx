"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { EARTH_STORY_OBJECTIVES, type EarthBuildingDef } from "@/components/earth/EarthWorldScene";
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
  CHENNAI_NPC_DIALOGUES,
  CHENNAI_STORY_CHAPTERS,
  CHENNAI_WEATHER_PRESETS,
  CITY_ACTIVITY_STORAGE_KEY,
  CITY_MENU_ITEMS,
  CITY_SIM_STORAGE_KEY,
  CITY_VENDORS,
  COLLECTION_METHODS_12,
  DEFAULT_AUDIO_PREFERENCES,
  DEFAULT_EXTENDED_CAMERA_PREFS,
  DR_MITU_GAUTHAM_DIALOGUES,
  DYNAMIC_CITY_MISSIONS,
  EXPEDITION_STORAGE_KEY,
  FOOD_COURT_SEATS,
  INDIA_BORDER_PROVENANCE,
  INDIA_FESTIVALS,
  INDIA_NE10M_CENTROIDS,
  INDIA_OPTIONAL_ACTIVITIES,
  INDIA_REGIONS_36,
  INDIA_STATE_BORDER_PATHS,
  INITIAL_CHENNAI_JOURNAL,
  INITIAL_CITY_ACTIVITIES,
  INITIAL_EXPEDITION_STATE,
  INITIAL_SCHOOL_STORY_FLAGS,
  INITIAL_WEATHER_STATE,
  INITIAL_WORLD_CLOCK,
  JOURNAL_STORAGE_KEY,
  LOSH_STAGE_LABELS,
  MISSION_TARGET_COORDS,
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
  assertExpeditionInvariant,
  boardCityBus,
  buildGauthamBriefing,
  canRunAssemblyStage,
  canStartLaunch,
  checkProximityDiscoveries,
  claimSeat,
  collectCityFoodOrder,
  completeAssemblyStage,
  completeResourceExtraction,
  computeCompassBearing,
  createCityFoodOrder,
  createInitialSyncedBus,
  depositCarriedAtHQ,
  detectQualityProfile,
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
  getLoshRelationshipStage,
  getMissionStatus,
  getTotalAccountedComponents,
  getTrafficDensityMultiplier,
  isMultiplayerEnabled,
  migrateExtendedCameraPrefs,
  migratePersistedCityActivities,
  migratePersistedCitySim,
  migratePersistedExpedition,
  migratePersistedJournal,
  processMissionEvent,
  releasePlayerSeats,
  resolveAmbienceZone,
  setCityBusDestination,
  setWeatherTarget,
  stepBusRoute,
  stepWeatherState,
  stepWorldClock,
  sumCounts,
  type AudioPreferences,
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
import { cityAmbience } from "@/lib/cityAmbience";
import { CityMultiplayerClient, type MpConnectionState } from "@/lib/cityMultiplayerClient";
import type { CitySyncSnapshot } from "@moon-paati/game-core";
import type { RemotePlayerState } from "@moon-paati/shared-types";
import { Award, ArrowRight, BookOpen, Bus, Camera, Coffee, Globe2, Heart, MapPin, Rocket, Sparkles, Users, Volume2, VolumeX, Wifi, WifiOff, X } from "lucide-react";

const EarthWorldScene = dynamic(() => import("@/components/earth/EarthWorldScene"), {
  ssr: false,
});
const SpacecraftAssemblyView = dynamic(() => import("@/components/earth/SpacecraftAssemblyView"), {
  ssr: false,
});
const ExtractionMinigameModal = dynamic(() => import("@/components/earth/ExtractionMinigameModal"), {
  ssr: false,
});

export default function EarthStoryPage() {
  const router = useRouter();
  const [loadingPct, setLoadingPct] = useState(0);
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(1);
  const [certEarned, setCertEarned] = useState(false);
  const [pos, setPos] = useState({ x: 16, z: 108 });
  const [touchMove, setTouchMove] = useState({ x: 0, z: 0 });
  const [touchJump, setTouchJump] = useState(false);
  const [crawlActive, setCrawlActive] = useState(false);
  const [rideActive, setRideActive] = useState(false);
  const [climbTrigger, setClimbTrigger] = useState(0);
  const [nearBuilding, setNearBuilding] = useState<EarthBuildingDef | null>(null);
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

  // Phase 13N/13O: 36-Region Indian Expedition, 500-Component Manifest, Gautham PA & 7-Stage Spacecraft Assembly
  const [showExpedition, setShowExpedition] = useState(false);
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

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(EXPEDITION_STORAGE_KEY) ?? "null");
      setExpedition(migratePersistedExpedition(raw));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(EXPEDITION_STORAGE_KEY, JSON.stringify(expedition));
    } catch {
      // ignore
    }
  }, [expedition]);

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(CAMERA_PREFS_STORAGE_KEY) ?? "null");
      setCameraPrefs(migrateExtendedCameraPrefs(raw));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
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
  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(JOURNAL_STORAGE_KEY) ?? "null");
      setJournal(migratePersistedJournal(raw));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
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

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(CITY_ACTIVITY_STORAGE_KEY) ?? "null");
      setCityActivities(migratePersistedCityActivities(raw));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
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
  const [selectedRegion, setSelectedRegion] = useState<IndiaRegionDef>(
    INDIA_REGIONS_36.find((r) => r.id === "tn") ?? INDIA_REGIONS_36[0]
  );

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
  } | null>({
    speaker: "REX",
    title: "Chapter 1 • A New Morning in Chennai",
    text: "I'm Rex. Check my phone & eat breakfast at home, then head out to City School to meet LOSH!",
    stepNum: 0,
  });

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
    const timer = setInterval(() => {
      setLoadingPct((p) => {
        if (p >= 100) {
          clearInterval(timer);
          return 100;
        }
        return Math.min(100, p + 14);
      });
    }, 80);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
      window.removeEventListener("keydown", onDebugKey);
      cityAmbience.dispose();
    };
  }, []);

  // Keyboard shortcuts for Crawl (C), Ride Auto-Rickshaw (V), and Collider Debug (B)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "c") setCrawlActive((c) => !c);
      if (k === "v") setRideActive((r) => !r);
      if (k === "b") setDebugColliders((d) => !d);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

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
      router.push("/campaign");
      return;
    }
    const t = setTimeout(() => setLauncherCountdown((c) => (c !== null ? c - 1 : null)), 1000);
    return () => clearTimeout(t);
  }, [launcherCountdown, launchGate.ok, launchGate.reason, router]);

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

  // Opening Cinematic Title Card
  if (!ready) {
    return (
      <div className="fixed inset-0 bg-[#040714] text-white flex flex-col items-center justify-center p-6 overflow-hidden">
        <div
          className="absolute inset-0 opacity-65"
          style={{
            background:
              "radial-gradient(circle at 50% 42%, rgba(56,189,248,0.38), rgba(236,72,153,0.22) 38%, rgba(4,7,20,1) 75%)",
          }}
        />
        <div className="relative z-10 max-w-xl text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-500/20 border border-sky-400/50 text-[10px] font-bold uppercase tracking-[0.22em] text-sky-200">
            <Heart className="w-3 h-3 fill-pink-400 text-pink-400" /> Chapter 1 • India (Chennai) • Gravity 1.0G
          </div>
          <h1 className="text-4xl sm:text-6xl font-black italic uppercase tracking-tight leading-none">
            MOON <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-amber-300 to-pink-400">PAATI</span>
          </h1>
          <p className="text-sm sm:text-base font-medium text-white/85">
            Play as <strong>Rex</strong> alongside <strong>LOSH</strong> — India Open World, Chennai City &amp; the Journey to the Moon.
          </p>

          <div className="max-w-xs mx-auto space-y-2 pt-2">
            <div className="h-2 rounded-full bg-white/10 overflow-hidden border border-white/15">
              <div
                className="h-full bg-gradient-to-r from-sky-400 via-amber-400 to-pink-500 transition-all duration-150"
                style={{ width: `${Math.min(100, loadingPct)}%` }}
              />
            </div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-white/60">
              {loadingPct < 100 ? `Loading Chennai & India Atlas... ${Math.min(100, loadingPct)}%` : "World Ready • 60 FPS"}
            </div>
          </div>

          <button
            type="button"
            disabled={loadingPct < 100}
            onClick={() => setReady(true)}
            className="px-8 py-3.5 rounded-full bg-gradient-to-r from-sky-500 to-pink-500 disabled:opacity-40 text-white font-extrabold uppercase tracking-widest text-xs sm:text-sm shadow-[0_0_40px_rgba(56,189,248,0.45)] cursor-pointer hover:brightness-110 transition"
          >
            Start Earth Story →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-[#38bdf8] overflow-hidden select-none">
      <EarthWorldScene
        touchMove={touchMove}
        touchJump={touchJump}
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
        activeBeacon={!insideBuilding && activeRegionId === "tn" ? activeBeacon : null}
        cameraPrefs={cameraPrefs}
        cameraResetTick={cameraResetTick}
        initialPos={savedOutdoorPos}
        insideBuilding={insideBuilding}
        onExitInterior={() => setInsideBuilding(null)}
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
        onPosUpdate={(x, z) => setPos({ x, z })}
        onNearBuilding={setNearBuilding}
        onStreamUpdate={(d) => setStreamedCount(d.length)}
        onReachObjective={handleReach}
      />

      {/* Minimal Edge-to-Edge Top HUD + Google Maps-style Chennai Radar */}
      <div className="fixed top-3 left-3 right-3 z-20 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
        <div className="flex items-start gap-2.5">
          <button
            type="button"
            onClick={() => setShowIndiaMap(true)}
            title="Open Full-Screen India World Map (28 States & 8 UTs)"
            className="pointer-events-auto relative w-[124px] h-[124px] sm:w-[148px] sm:h-[148px] rounded-2xl overflow-hidden border-2 border-sky-400/75 bg-[#e6efe3] shadow-xl shrink-0 cursor-pointer group"
          >
            <svg viewBox="-260 -470 520 620" className="w-full h-full block">
              <rect x="-260" y="-470" width="520" height="620" fill="#dbe6d5" />
              <rect x="205" y="-340" width="60" height="500" fill="#7dd3fc" />
              <rect x="-150" y="-95" width="75" height="60" rx="8" fill="#b7dfb0" />
              <rect x="95" y="-225" width="90" height="90" rx="8" fill="#b7dfb0" />
              <rect x="-8" y="-460" width="16" height="600" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
              <rect x="-250" y="68" width="500" height="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
              <rect x="-250" y="-67" width="500" height="14" fill="#fef08a" stroke="#eab308" strokeWidth="1.5" />
              <rect x="-250" y="-187" width="500" height="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
              <rect x="-180" y="-327" width="360" height="14" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
              <text x="12" y="20" fontSize="15" fontWeight="800" fill="#334155">ANNA SALAI</text>
              <text x="-175" y="-40" fontSize="14" fontWeight="700" fill="#1e293b">SCHOOL</text>
              <text x="95" y="-40" fontSize="14" fontWeight="700" fill="#1e293b">T.NAGAR</text>
              <text x="195" y="10" fontSize="13" fontWeight="700" fill="#0369a1">MARINA</text>
              <circle cx="-112" cy="-54" r="10" fill={step >= 3 ? "#94a3b8" : "#ec4899"} />
              <circle cx="0" cy="-320" r="11" fill="#0ea5e9" />
              <circle cx={currentObj.pos[0]} cy={currentObj.pos[2]} r="16" fill="none" stroke="#eab308" strokeWidth="4" />
              <circle cx={currentObj.pos[0]} cy={currentObj.pos[2]} r="6" fill="#eab308" />
              <circle cx={pos.x} cy={pos.z} r="11" fill="#2563eb" stroke="#ffffff" strokeWidth="3" />
            </svg>
            <div className="absolute bottom-0 inset-x-0 bg-slate-900/90 text-[8px] font-bold uppercase tracking-wider text-center text-sky-200 py-0.5 truncate px-1">
              {district} • India Map
            </div>
          </button>

          <div className="pointer-events-auto rounded-2xl bg-[#070b14]/90 border border-white/15 shadow-xl px-3 py-2 backdrop-blur-md text-white max-w-[228px] sm:max-w-[290px]">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[9px] font-extrabold uppercase tracking-widest text-sky-300 truncate">
                {activeRegionId === "tn"
                  ? `REX • CHENNAI (${step}/${EARTH_STORY_OBJECTIVES.length}) • 1G`
                  : `REX • ${activeRegion.name.toUpperCase()} (${activeRegion.capital}) • 1G`}
              </div>
              <button
                type="button"
                onClick={() => setShowMobileHudChips((v) => !v)}
                className="sm:hidden shrink-0 px-2 py-0.5 rounded-full bg-white/10 border border-white/20 text-[9px] font-bold text-sky-200 cursor-pointer"
              >
                {showMobileHudChips ? "Hide" : "Tools"}
              </button>
            </div>
            <div className="text-xs font-bold mt-0.5">
              {activeRegionId === "tn" ? currentObj.title : activeRegion.biome}
            </div>
            {activeRegionId !== "tn" && (
              <button
                type="button"
                onClick={() => setActiveRegionId("tn")}
                className="mt-1.5 px-2.5 py-1 rounded-full bg-emerald-500/25 hover:bg-emerald-500/40 text-[9px] font-bold text-emerald-200 cursor-pointer"
              >
                ← Return to Chennai Story
              </button>
            )}
            <div className="text-[10px] text-white/75 font-mono">
              {dist}m ahead • {streamedCount}/8 Districts • Drag 360° • WASD
            </div>
            {/* Phase 13E Live Clock, Weather, Open Shops & Mute Control */}
            <div className={`${showMobileHudChips ? "flex" : "hidden sm:flex"} flex-wrap items-center gap-1.5 mt-1.5 text-[9px] font-bold`}>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/30">
                D{simClock.day} • {formatWorldTime(simClock.hour)}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-200 border border-sky-400/30">
                {CHENNAI_WEATHER_PRESETS[simWeather.target].label}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                {openBusinessesCount}/{CHENNAI_BUSINESSES.length} Shops
              </span>
              <button
                type="button"
                aria-label="Toggle Ambience Audio"
                onClick={() => {
                  const next = { ...audioPrefs, muted: !audioPrefs.muted };
                  setAudioPrefs(next);
                  cityAmbience.unlock();
                  cityAmbience.setPreferences(next);
                }}
                className="p-1 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                {audioPrefs.muted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
              </button>
              <button
                type="button"
                onClick={() => { setShowFoodModal(true); setFoodNotice(null); }}
                className="px-2 py-0.5 rounded-full bg-orange-500/25 hover:bg-orange-500/40 text-orange-200 border border-orange-400/35 flex items-center gap-1 cursor-pointer"
              >
                <Coffee className="w-3 h-3" /> Chai & Food
              </button>
              <button
                type="button"
                onClick={() => { setShowBusModal(true); setBusNotice(null); }}
                className="px-2 py-0.5 rounded-full bg-cyan-500/25 hover:bg-cyan-500/40 text-cyan-200 border border-cyan-400/35 flex items-center gap-1 cursor-pointer"
              >
                <Bus className="w-3 h-3" /> City Bus
              </button>
              <button
                type="button"
                onClick={() => { setShowExpedition(true); setExpNotice(null); }}
                className="px-2 py-0.5 rounded-full bg-amber-500/25 hover:bg-amber-500/40 text-amber-200 border border-amber-400/40 flex items-center gap-1 cursor-pointer"
              >
                <Rocket className="w-3 h-3" /> 500 Parts ({totalCollected500}/{TOTAL_REQUIRED_COMPONENTS})
              </button>
              <button
                type="button"
                onClick={() => setShowJournal(true)}
                className="px-2 py-0.5 rounded-full bg-violet-500/25 hover:bg-violet-500/40 text-violet-200 border border-violet-400/35 flex items-center gap-1 cursor-pointer"
              >
                <BookOpen className="w-3 h-3" /> Journal ({journal.discoveredIds.length}/{CHENNAI_DISCOVERIES.length})
              </button>
              <button
                type="button"
                onClick={() => setShowCameraDrawer((s) => !s)}
                aria-label="Open Camera Settings"
                className="px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 flex items-center gap-1 cursor-pointer"
              >
                <Camera className="w-3 h-3" /> Cam
              </button>
              <button
                type="button"
                onClick={() => setShowMpModal(true)}
                className={`px-2 py-0.5 rounded-full border flex items-center gap-1 cursor-pointer ${mpEnabled && mpState === "in_room" ? "bg-emerald-500/25 text-emerald-200 border-emerald-400/40" : "bg-white/10 text-white/80 border-white/20 hover:bg-white/20"}`}
              >
                {mpEnabled && mpState === "in_room" ? <Wifi className="w-3 h-3" /> : <Users className="w-3 h-3" />}
                {mpEnabled && mpState === "in_room" ? `Online (${mpPlayers.length + 1})` : "Multiplayer"}
              </button>
            </div>
            {discoveryToast && (
              <div className="mt-1.5 px-2.5 py-1 rounded-full bg-violet-500/90 text-white text-[9px] font-bold shadow-lg">
                {discoveryToast}
              </div>
            )}
            {activeStoryMission && compassInfo && activeRegionId === "tn" && (
              <div className="mt-1.5 rounded-xl bg-black/45 border border-sky-400/25 px-2.5 py-1 flex items-center justify-between gap-2 text-[9px]">
                <span className="font-bold text-sky-200 truncate">
                  {activeStoryMission.title}
                </span>
                <span className="font-mono text-amber-300 shrink-0">
                  {compassInfo.cardinal} • {formatDistanceLabel(compassInfo.distanceM)}
                </span>
              </div>
            )}
            {eligibleMissions.length > 0 && activeRegionId === "tn" && (
              <div className="mt-1 text-[9px] text-amber-200/90 truncate">
                Optional: {eligibleMissions[0].title}
              </div>
            )}
            {/* Morning Routine Checklist at Home */}
            {step === 1 && (!morningDone.phone || !morningDone.breakfast) && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {!morningDone.phone && (
                  <button
                    type="button"
                    onClick={() => setMorningDone((m) => ({ ...m, phone: true }))}
                    className="px-2.5 py-1 rounded-full bg-sky-500/25 hover:bg-sky-500/40 text-[9px] font-bold text-sky-200 cursor-pointer"
                  >
                    📱 Check Phone
                  </button>
                )}
                {!morningDone.breakfast && (
                  <button
                    type="button"
                    onClick={() => setMorningDone((m) => ({ ...m, breakfast: true }))}
                    className="px-2.5 py-1 rounded-full bg-amber-500/25 hover:bg-amber-500/40 text-[9px] font-bold text-amber-200 cursor-pointer"
                  >
                    🍽️ Eat Breakfast
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowIndiaMap(true)}
            className="px-3 py-2 rounded-full bg-[#070b14]/85 hover:bg-sky-500/30 border border-sky-400/50 text-sky-200 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
          >
            <Globe2 className="w-3.5 h-3.5" /> India Map (36)
          </button>
          {schoolFlags.loshFirstMeetingCompleted && (
            <button
              type="button"
              onClick={() => setShowLoshMenu((s) => !s)}
              className="px-3 py-2 rounded-full bg-pink-500/25 hover:bg-pink-500/40 border border-pink-400/60 text-pink-200 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" /> LOSH ({relationship.trust}♥)
            </button>
          )}
          {launchGate.ok ? (
            <Link
              href="/campaign"
              className="px-3.5 py-2 rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 text-black text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 shadow-xl"
            >
              <Award className="w-3.5 h-3.5" /> Wildarion Launch <ArrowRight className="w-3 h-3" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setShowExpedition(true)}
              title={launchGate.reason}
              className="px-3 py-2 rounded-full bg-[#070b14]/90 hover:bg-amber-950/90 border border-amber-400/60 text-amber-200 text-[10px] font-bold font-mono flex items-center gap-1.5 cursor-pointer shadow-lg"
            >
              <span>{campaignStage.label}</span>
              <span className="hidden sm:inline text-white/60">• {expeditionInvariant.carried}c/{expeditionInvariant.deposited}d/{expeditionInvariant.consumed}a</span>
            </button>
          )}
          <Link
            href="/play?mode=solo"
            className="px-3 py-2 rounded-full bg-[#070b14]/85 border border-white/25 text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"
          >
            <Rocket className="w-3 h-3" /> Moon World
          </Link>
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

      {/* Center-Screen Video-Game Story & Challenge Modal with OK Button */}
      {dialogue && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border-2 border-sky-400/75 bg-[#070b14]/95 p-6 text-white shadow-[0_24px_80px_rgba(56,189,248,0.38)] space-y-3.5 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/50 text-[10px] font-extrabold uppercase tracking-widest text-sky-200">
              {dialogue.speaker} {dialogue.stepNum > 0 ? `• Chapter ${dialogue.stepNum}/8` : "• Chennai Opening"}
            </div>
            <h2 className="text-lg sm:text-2xl font-black uppercase tracking-tight">{dialogue.title}</h2>
            <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
              &ldquo;{dialogue.text}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => setDialogue(null)}
              className="mt-1 px-10 py-2.5 rounded-full bg-gradient-to-r from-sky-500 to-pink-500 text-white text-xs font-extrabold uppercase tracking-widest cursor-pointer hover:brightness-110 transition"
            >
              OK
            </button>
          </div>
        </div>
      )}

      {/* Walkable 3D Building Interior HUD Overlay (Keeps 3D Room Visible!) */}
      {insideBuilding && (
        <div className="fixed top-20 right-3 z-30 w-72 rounded-2xl bg-[#070b14]/90 border border-amber-400/60 p-4 text-white space-y-2.5 shadow-2xl">
          <div className="text-[10px] font-extrabold uppercase tracking-widest text-amber-300">
            Walkable Interior • {step >= 3 && loshFollowing ? "Rex & LOSH" : "Rex Solo"}
          </div>
          <div className="text-sm font-black uppercase">{insideBuilding.name}</div>
          <p className="text-[11px] text-white/75">Walk to the green doorway mat or press Exit to return outside.</p>
          <div className="grid grid-cols-1 gap-1.5">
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

      {/* Full-Screen India World Map Modal (All 28 States + 8 Union Territories) */}
      {showIndiaMap && (
        <div className="fixed inset-0 z-50 bg-[#040814]/95 backdrop-blur-xl text-white flex flex-col overflow-hidden">
          <div className="px-5 py-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-sky-300">
                BHARAT / INDIA NATIONAL ATLAS • 28 STATES &amp; 8 UNION TERRITORIES
              </div>
              <h2 className="text-lg sm:text-2xl font-black uppercase">
                India Open-World Regions &amp; Travel
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowIndiaMap(false)}
              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer"
            >
              <X className="w-4 h-4" /> Close Map
            </button>
          </div>

          <div className="px-5 py-2 border-b border-white/10 flex gap-1.5 overflow-x-auto bg-black/35">
            {(["All", "South", "North", "West", "East", "Central", "Northeast", "Islands"] as const).map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => setZoneFilter(z)}
                className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase cursor-pointer whitespace-nowrap ${zoneFilter === z ? "bg-sky-500 text-black" : "bg-white/5 text-white/75"
                  }`}
              >
                {z} {z === "All" ? `(${INDIA_REGIONS_36.length})` : ""}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Geographic Proportionate India Map Pinboard with Authentic Outline Silhouette */}
            <div className="lg:col-span-6 relative min-h-[380px] rounded-3xl border border-sky-500/30 bg-gradient-to-b from-[#071326] to-[#040a16] overflow-hidden p-4">
              <div className="text-[10px] uppercase font-bold tracking-widest text-sky-300 mb-2 relative z-10 flex items-center justify-between gap-2">
                <span>Click Any State or UT Pin ({filteredRegions.length} shown)</span>
                <span className="text-[9px] text-white/55 font-normal normal-case">
                  Borders: {INDIA_BORDER_PROVENANCE.dataset} ({INDIA_BORDER_PROVENANCE.license})
                </span>
              </div>
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                {/* Verified Natural Earth 10m Admin-1 State & UT border paths (36 regions) */}
                {INDIA_REGIONS_36.map((reg) => {
                  const d = INDIA_STATE_BORDER_PATHS[reg.id];
                  if (!d) return null;
                  const isSel = selectedRegion.id === reg.id;
                  return (
                    <path
                      key={`brd_${reg.id}`}
                      d={d}
                      fill={
                        reg.playableFlagship
                          ? "rgba(52,211,153,0.34)"
                          : isSel
                            ? "rgba(250,204,21,0.38)"
                            : "rgba(14,165,233,0.16)"
                      }
                      stroke={isSel ? "#facc15" : "#38bdf8"}
                      strokeWidth={isSel ? "0.65" : "0.3"}
                    />
                  );
                })}
                {/* Major National Highway & Rail Spine Lines */}
                <line x1="38" y1="28" x2="44" y2="84" stroke="#facc15" strokeWidth="0.35" strokeDasharray="1.2 1.2" />
                <line x1="20" y1="47" x2="68" y2="45" stroke="#94a3b8" strokeWidth="0.35" strokeDasharray="1.2 1.2" />
                <line x1="32" y1="59" x2="49" y2="68" stroke="#94a3b8" strokeWidth="0.35" strokeDasharray="1.2 1.2" />
              </svg>
              {filteredRegions.map((reg) => {
                const isSelected = selectedRegion.id === reg.id;
                const pt = INDIA_NE10M_CENTROIDS[reg.id];
                const pinLeft = pt ? pt[0] : reg.mapX;
                const pinTop = pt ? pt[1] : reg.mapY;
                return (
                  <button
                    key={reg.id}
                    type="button"
                    onClick={() => setSelectedRegion(reg)}
                    style={{ left: `${pinLeft}%`, top: `${pinTop}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded-full text-[9px] font-bold transition cursor-pointer ${reg.playableFlagship
                      ? "bg-emerald-400 text-black ring-4 ring-emerald-400/35 z-20"
                      : isSelected
                        ? "bg-amber-400 text-black ring-4 ring-amber-400/30 z-10"
                        : reg.kind === "ut"
                          ? "bg-pink-500/80 text-white hover:scale-110"
                          : "bg-sky-500/75 text-white hover:scale-110"
                      }`}
                    title={`${reg.name} (${reg.capital})`}
                  >
                    {reg.id.toUpperCase()}
                  </button>
                );
              })}
            </div>

            {/* Region Telemetry, Chennai Districts & Festivals */}
            <div className="lg:col-span-6 space-y-4">
              <div className="rounded-2xl border border-white/15 bg-white/5 p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                    {selectedRegion.kind === "ut" ? "Union Territory" : "State"} • {selectedRegion.zone} India
                  </span>
                  {selectedRegion.playableFlagship ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 text-[10px] font-bold uppercase">
                      Flagship Playable
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-white/70 text-[10px] font-bold uppercase">
                      Catalogued • Rail/Air Route
                    </span>
                  )}
                </div>
                <h3 className="text-2xl font-black">{selectedRegion.name}</h3>
                <div className="text-xs text-white/80 space-y-1">
                  <div><strong>Capital:</strong> {selectedRegion.capital}</div>
                  <div><strong>Biome:</strong> {selectedRegion.biome}</div>
                  <div><strong>Highways &amp; Rail:</strong> {selectedRegion.highwaysAndRail}</div>
                  <div><strong>Rivers &amp; Landmarks:</strong> {selectedRegion.riversAndLandmarks}</div>
                  <div><strong>Major Cities:</strong> {selectedRegion.majorCities.join(", ")}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveRegionId(selectedRegion.id);
                    setShowIndiaMap(false);
                    setDialogue({
                      speaker: "REX",
                      title: `Arrived in ${selectedRegion.name}`,
                      text:
                        selectedRegion.id === "tn"
                          ? "Back in Chennai! Continue your story across Anna Salai, City School, and Marina Beach."
                          : `Exploring ${selectedRegion.capital}, ${selectedRegion.name} (${selectedRegion.biome}). Open India Map anytime to travel across all 36 states & UTs!`,
                      stepNum: step,
                    });
                  }}
                  className="mt-2 w-full py-2.5 rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 text-black text-xs font-extrabold uppercase tracking-wider cursor-pointer hover:brightness-110 transition"
                >
                  {selectedRegion.id === activeRegionId
                    ? `Currently Exploring ${selectedRegion.capital} ✓`
                    : `🚆 Travel to ${selectedRegion.capital}, ${selectedRegion.name} →`}
                </button>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/5 p-4 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-widest text-sky-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> Chennai Flagship Districts ({CHENNAI_DISTRICTS_12.length})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-40 overflow-y-auto">
                  {CHENNAI_DISTRICTS_12.map((d) => (
                    <div key={d.id} className="px-2.5 py-1.5 rounded-lg bg-black/35 text-[10px]">
                      <div className="font-bold text-white">{d.name}</div>
                      <div className="text-white/60">{d.highlight}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/5 p-4 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-widest text-pink-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Indian Cultural Festivals
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {INDIA_FESTIVALS.map((f) => (
                    <div key={f.id} className="px-2.5 py-1.5 rounded-lg bg-black/35 text-[10px]">
                      <div className="font-bold text-amber-200">{f.name} ({f.region})</div>
                      <div className="text-white/60">{f.highlight}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Compact Touch D-Pad + Jump for Mobile */}
      <div className="fixed bottom-3 left-3 z-20 flex sm:hidden items-center gap-2 pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]">
        <button type="button" onPointerDown={() => setTouchMove({ x: -1, z: 0 })} onPointerUp={() => setTouchMove({ x: 0, z: 0 })} className="w-10 h-10 rounded-full bg-black/60 text-white font-bold">◀</button>
        <div className="flex flex-col gap-1.5">
          <button type="button" onPointerDown={() => setTouchMove({ x: 0, z: -1 })} onPointerUp={() => setTouchMove({ x: 0, z: 0 })} className="w-10 h-10 rounded-full bg-black/60 text-white font-bold">▲</button>
          <button type="button" onPointerDown={() => setTouchMove({ x: 0, z: 1 })} onPointerUp={() => setTouchMove({ x: 0, z: 0 })} className="w-10 h-10 rounded-full bg-black/60 text-white font-bold">▼</button>
        </div>
        <button type="button" onPointerDown={() => setTouchMove({ x: 1, z: 0 })} onPointerUp={() => setTouchMove({ x: 0, z: 0 })} className="w-10 h-10 rounded-full bg-black/60 text-white font-bold">▶</button>
      </div>
      {/* Action Controls Bar (Crawl, Ride Auto-Rickshaw, Climb Shop & Enter Building) */}
      <div className="fixed bottom-4 right-4 z-20 flex flex-wrap items-center justify-end gap-2 pb-[env(safe-area-inset-bottom)] pr-[env(safe-area-inset-right)]">
        {nearBuilding && !insideBuilding && (
          <>
            <button
              type="button"
              onClick={() => {
                setSavedOutdoorPos([pos.x, pos.z]);
                setInsideBuilding(nearBuilding);
              }}
              className="px-3.5 py-2 rounded-full bg-amber-400 text-black text-[10px] font-extrabold uppercase shadow-xl cursor-pointer"
            >
              Enter {nearBuilding.name}
            </button>
            <button
              type="button"
              onClick={() => setClimbTrigger((c) => c + 1)}
              className="px-3.5 py-2 rounded-full bg-emerald-500 text-black text-[10px] font-extrabold uppercase shadow-xl cursor-pointer"
            >
              Climb Roof (E)
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => setDebugColliders((d) => !d)}
          className={`px-3 py-2 rounded-full text-[10px] font-extrabold uppercase shadow-xl cursor-pointer border ${debugColliders ? "bg-cyan-400 text-black border-cyan-300" : "bg-black/70 text-white border-white/25"
            }`}
        >
          Colliders (B)
        </button>
        <button
          type="button"
          onClick={() => setCrawlActive((c) => !c)}
          className={`px-3 py-2 rounded-full text-[10px] font-extrabold uppercase shadow-xl cursor-pointer border ${crawlActive ? "bg-amber-400 text-black border-amber-300" : "bg-black/70 text-white border-white/25"
            }`}
        >
          {crawlActive ? "Crawling (C)" : "Crawl (C)"}
        </button>
        <button
          type="button"
          onClick={() => setRideActive((r) => !r)}
          className={`px-3 py-2 rounded-full text-[10px] font-extrabold uppercase shadow-xl cursor-pointer border ${rideActive ? "bg-emerald-400 text-black border-emerald-300" : "bg-black/70 text-white border-white/25"
            }`}
        >
          {rideActive ? "Riding Auto (V)" : "Ride Auto (V)"}
        </button>
        <button
          type="button"
          onPointerDown={() => setTouchJump(true)}
          onPointerUp={() => setTouchJump(false)}
          className="sm:hidden px-4 py-2 rounded-full bg-sky-500 text-white text-[10px] font-extrabold uppercase shadow-xl"
        >
          Jump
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
            <div className="flex items-center justify-between pt-1">
              <span className="text-[10px] text-white/60">Completed Bus Trips: {cityActivities.busTripsCompleted}</span>
              {soloBus.passengers.some((p) => p.playerId === SOLO_PLAYER_ID) && (
                <button
                  type="button"
                  onClick={() => {
                    const copy: SyncedBusState = { ...soloBus, passengers: soloBus.passengers.map((p) => ({ ...p })) };
                    const res = exitCityBus(copy, SOLO_PLAYER_ID);
                    setSoloBus(copy);
                    setPos({ x: res.exitPos[0], z: res.exitPos[1] });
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

      {/* Phase 13N: 36-Region Indian Expedition, 500-Component Manifest, Dr. Mitu HQ & 3D Assembly Hangar */}
      {showExpedition && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 backdrop-blur-sm p-3">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl border border-amber-400/45 bg-[#070e1d] p-4 sm:p-5 text-white shadow-2xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-amber-300">Wildarion Spacecraft Project — 500 Components</h2>
                <p className="text-[11px] text-white/70 font-mono">
                  COLLECTED: {totalCollected500} / {TOTAL_REQUIRED_COMPONENTS} • REGIONS: {expedition.completedRegionIds.length} / 36 • ASSEMBLY: {expedition.completedAssemblyStages.length} / 7
                </p>
              </div>
              <button type="button" onClick={() => setShowExpedition(false)} className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer">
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
                          const collected = expedition.collectedSiteIds.includes(site.id);
                          return (
                            <div key={site.id} className="bg-black/30 rounded-xl px-2.5 py-1.5 text-[10px] space-y-0.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate font-semibold">{site.name} ({site.quantity}× {site.componentId})</span>
                                {collected ? (
                                  <span className="text-emerald-300 font-bold shrink-0">Scanned ✓</span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setActiveExtractSite(site)}
                                    className="px-2.5 py-0.5 rounded-full bg-amber-400 hover:bg-amber-300 text-black font-extrabold shrink-0 cursor-pointer"
                                  >
                                    Extract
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
                <button
                  type="button"
                  disabled={sumCounts(expedition.carried) === 0}
                  onClick={() => {
                    const res = depositCarriedAtHQ(expedition);
                    if (res.depositedCount > 0) {
                      setExpedition(res.next);
                      playSfx("success");
                      setExpNotice(`Deposited ${res.depositedCount} components to Dr. Mitu at Wildarion HQ!`);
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
                            disabled={!check.ok}
                            title={check.error}
                            onClick={() => {
                              const res = completeAssemblyStage(expedition, st.stage);
                              if (res.ok) {
                                setExpedition(res.next);
                                playSfx("success");
                                setExpNotice(`Stage ${st.stage} Complete: ${st.drMituLine}`);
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
                  <Link href="/campaign" className="block w-full text-center py-2.5 rounded-full bg-sky-400 hover:bg-sky-300 text-black text-xs font-extrabold">
                    Spacecraft Complete! Proceed to Wildarion Launch (/campaign) →
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Phase 13Q: Interactive Resource Extraction Minigame Modal */}
      {activeExtractSite && (
        <ExtractionMinigameModal
          site={activeExtractSite}
          onComplete={(passed) => {
            const res = completeResourceExtraction(expedition, activeExtractSite.id, passed);
            if (res.ok && res.awarded) {
              setExpedition(res.next);
              playSfx("collect");
              PHASE13Z_AUDIO.playCue("collect");
              setExpNotice(`Extracted ${res.awarded.quantity}× ${res.awarded.componentId} from ${activeExtractSite.name}!`);
            } else if (!passed) {
              setExpNotice(res.error ?? "Extraction failed — zero components awarded.");
            }
          }}
          onClose={() => setActiveExtractSite(null)}
        />
      )}

      {/* Phase 13L: Premium Camera Settings Drawer (live preview, persisted to moonpaati_camera_prefs_v1) */}
      {showCameraDrawer && (
        <div className="fixed inset-x-0 bottom-0 sm:inset-x-auto sm:right-4 sm:top-20 sm:bottom-auto z-50 w-full sm:w-[300px] rounded-t-3xl sm:rounded-3xl border border-sky-400/40 bg-[#071120]/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-white shadow-2xl backdrop-blur-md space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-sky-300 flex items-center gap-1.5">
              <Camera className="w-4 h-4" /> Camera Settings
            </h2>
            <button type="button" onClick={() => setShowCameraDrawer(false)} className="p-1 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          <label className="block space-y-1 text-[11px]">
            <div className="flex justify-between"><span>Sensitivity</span><span className="font-mono">{cameraPrefs.sensitivity.toFixed(1)}×</span></div>
            <input type="range" min={0.4} max={2.0} step={0.1} value={cameraPrefs.sensitivity} onChange={(e) => setCameraPrefs((p) => ({ ...p, sensitivity: Number(e.target.value) }))} className="w-full accent-sky-400" />
          </label>
          <label className="block space-y-1 text-[11px]">
            <div className="flex justify-between"><span>Distance</span><span className="font-mono">{cameraPrefs.distance.toFixed(1)}m</span></div>
            <input type="range" min={5.5} max={14.0} step={0.5} value={cameraPrefs.distance} onChange={(e) => setCameraPrefs((p) => ({ ...p, distance: Number(e.target.value) }))} className="w-full accent-sky-400" />
          </label>
          <label className="block space-y-1 text-[11px]">
            <div className="flex justify-between"><span>Height</span><span className="font-mono">{cameraPrefs.height.toFixed(1)}m</span></div>
            <input type="range" min={2.4} max={6.5} step={0.2} value={cameraPrefs.height} onChange={(e) => setCameraPrefs((p) => ({ ...p, height: Number(e.target.value) }))} className="w-full accent-sky-400" />
          </label>
          <div className="flex items-center justify-between text-[11px]">
            <span>Smoothing</span>
            <div className="flex gap-1">
              {(["low", "normal", "high"] as CameraSmoothingPreset[]).map((s) => (
                <button key={s} type="button" onClick={() => setCameraPrefs((p) => ({ ...p, smoothing: s }))} className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase cursor-pointer ${cameraPrefs.smoothing === s ? "bg-sky-400 text-black" : "bg-white/10"}`}>{s}</button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span>Follow Mode</span>
            <div className="flex gap-1">
              {(["standard", "soft"] as CameraFollowMode[]).map((m) => (
                <button key={m} type="button" onClick={() => setCameraPrefs((p) => ({ ...p, followMode: m }))} className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase cursor-pointer ${cameraPrefs.followMode === m ? "bg-sky-400 text-black" : "bg-white/10"}`}>{m}</button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-[10px]">
            <button type="button" onClick={() => setCameraPrefs((p) => ({ ...p, invertY: !p.invertY }))} className={`px-2.5 py-1 rounded-full font-bold cursor-pointer ${cameraPrefs.invertY ? "bg-amber-400 text-black" : "bg-white/10"}`}>Invert Y</button>
            <button type="button" onClick={() => setCameraPrefs((p) => ({ ...p, invertX: !p.invertX }))} className={`px-2.5 py-1 rounded-full font-bold cursor-pointer ${cameraPrefs.invertX ? "bg-amber-400 text-black" : "bg-white/10"}`}>Invert X</button>
            <button type="button" onClick={() => setCameraPrefs((p) => ({ ...p, collisionEnabled: !p.collisionEnabled }))} className={`px-2.5 py-1 rounded-full font-bold cursor-pointer ${cameraPrefs.collisionEnabled ? "bg-emerald-400 text-black" : "bg-white/10"}`}>Collision {cameraPrefs.collisionEnabled ? "ON" : "OFF"}</button>
          </div>
          <button
            type="button"
            onClick={() => { setCameraPrefs(DEFAULT_EXTENDED_CAMERA_PREFS); setCameraResetTick((t) => t + 1); }}
            className="w-full py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-bold cursor-pointer"
          >
            Reset Camera Defaults
          </button>
        </div>
      )}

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
