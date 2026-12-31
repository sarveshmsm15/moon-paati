"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getAssetPath } from "@/lib/assetPath";
import { EARTH_VOICE_ENGINE } from "@/lib/earthVoiceSystem";
import {
  ACHIEVEMENTS,
  CHARACTER_ABILITIES,
  DEFAULT_CUSTOMIZATION,
  EXPEDITION_STORAGE_KEY,
  INGREDIENT_CATALOG,
  LIVING_NPCS,
  LUNAR_EVENTS,
  MISSIONS,
  RECIPES,
  THUNGLISH_DIALOGUE,
  calculateLevelFromXp,
  canCookRecipe,
  alignAlienStructure,
  createInitialAliens,
  createInitialMoonBatch6State,
  createInitialMoonBatch7State,
  equipRadiationShielding,
  exploreLunarCave,
  generateExpeditionSites,
  generateInfiniteMission,
  getSectorAtWorldPos,
  INITIAL_HUNT_PROGRESS,
  LUNAR_100_CHALLENGES,
  recoverStationLog,
  refillOxygenTank,
  stepOxygenAndRadiation,
  surveyGiantCrater,
  surveyLavaTube,
  createInitialMoonBatch8State,
  runMiningOperation,
  collectRareCrystal,
  extractWaterIce,
  recoverMeteorImpact,
  createInitialMoonBatch9State,
  mapObservatoryTarget,
  runLabExperiment,
  salvageAbandonedSpacecraft,
  triangulateAlienSignal,
  alignCommTower,
  createInitialMoonBatch10State,
  studyLunarOrganism,
  solveGravityChamber,
  exploreAlienCityDistrict,
  launchSurvivalExpedition,
  upgradePolarFacility,
  createInitialMoonBatch11State,
  catalogAlienSpecies,
  contestAlienTerritory,
  advanceBossEncounter,
  completeStealthMission,
  scanAlienTrack,
  createInitialMoonBatch12State,
  neutralizePatrolSquad,
  revealCamouflagedAlien,
  reinforceBaseDefense,
  rescueResearcher,
  repelInvasionWave,
  createInitialMoonBatch13State,
  investigateAlienNest,
  studyPeacefulAlien,
  decodeAlienGlyph,
  collectAlienTech,
  setEnemyAwareness,
  createInitialMoonBatch14State,
  setTacticalStance,
  triggerEnvironmentalHazard,
  engageZeroGEncounter,
  advanceDefenceStage,
  strikeLegendaryBoss,
  createInitialMoonBatch15State,
  captureOrganismNonLethal,
  discoverEnemyWeakness,
  completeOxygenMission,
  archiveCivilisationRecord,
  setEcosystemBalance,
  createInitialMoonBatch16State,
  makeStoryDecision,
  completeCharacterCampaign,
  completeTrainingModule,
  completeMituProject,
  completeGauthamOpsTask,
  createInitialMoonBatch17State,
  advanceLoshChapter,
  recordCharacterMemory,
  unlockHiddenChapter,
  advanceInvestigation,
  discoverMysteryClue,
  createInitialMoonBatch18State,
  decryptSecretFile,
  recoverLostAstronaut,
  synthesizeAlienArc,
  completeTimedChallenge,
  completeMultiRegionCampaign,
  createInitialMoonBatch19State,
  advanceExpeditionCampaign,
  setMissionDifficulty,
  completeLegendaryMission,
  resolveMissionOutcome,
  boostCharacterTrust,
  createInitialMoonBatch20State,
  playCinematicScene,
  selectLoadoutItem,
  replayArchivedMission,
  unlockSecretEnding,
  advancePostCampaign,
  VOICE_IDENTITY_PROFILES,
  createInitialMoonBatch21State,
  triggerVoiceCue,
  toggleVoiceMute,
  createInitialMoonBatch22State,
  triggerContextualReaction,
  createInitialMoonBatch23State,
  triggerCombatVoice,
  tuneMituRadio,
  broadcastEmergencyAlert,
  ENV_VOICE_REACTIONS,
  createInitialMoonBatch24State,
  completeFriendshipMission,
  createInitialMoonBatch25State,
  queryOptionalAiNpc,
  resolveDialoguePlayback,
  createInitialMoonBatch26State,
  selectGroundVehicle,
  runSportsTimeTrial,
  bookAutonomousTaxi,
  boardTransitBus,
  createInitialMoonBatch27State,
  deployEmergencyFleetUnit,
  operateHeavyMiner,
  setHoverAltitude,
  createInitialMoonBatch28State,
  deployAerialDrone,
  loadCargoSpacecraft,
  calibrateInterplanetarySystem,
  inspectInteriorRoom,
  createInitialMoonBatch29State,
  toggleCockpitSwitch,
  advanceFlightSequence,
  refuelAndRecharge,
  repairVehicleHull,
  createInitialMoonBatch30State,
  installGarageUpgrade,
  completeRacingEvent,
  completeSpaceRescueOp,
  createInitialMoonBatch31State,
  expandHqModule,
  upgradeResearchLab,
  placeQuartersItem,
  setQuartersTheme,
  processRawMaterial,
  assembleWorkshopProject,
  createInitialMoonBatch32State,
  toggleExtractorActive,
  harvestExtractor,
  maintainExtractor,
  craftAdvancedItem,
  refineRareMineral,
  unlockTechNode,
  executeBatch32LabExperiment,
  createInitialMoonBatch33State,
  manufactureGear,
  equipSuitMod,
  setSuitTrimHex,
  equipStorageSlot,
  constructHabitatModule,
  maintainHabitatModule,
  runOxygenDistribution,
  createInitialMoonBatch34State,
  cleanSolarArray,
  harvestSolarPower,
  purifyLunarWater,
  harvestGreenhouseCrop,
  assignRobotRole,
  analyzeResearchDataset,
  createInitialMoonBatch35State,
  installEngineUpgrade,
  installNavUpgrade,
  activateSecuritySystem,
  runPerimeterDrill,
  curateExhibitionDisplay,
  unlockMuseumMilestone,
  createInitialMoonBatch36State,
  launchSoloSimulatedExpedition,
  setBossSquadSize,
  engageScaledBoss,
  contributeToChallenge,
  claimGlobalMilestone,
  completeScienceEvent,
  createInitialMoonBatch37State,
  recordRoverLap,
  completeFlightChallenge,
  updateCameraSettings,
  captureExpeditionPhoto,
  toggleFavoritePhoto,
  deleteGalleryPhoto,
  pinDiscoveryEvidence,
  createInitialMoonBatch38State,
  contributeResearchProject,
  buildCoopBaseStage,
  completeTeamRescue,
  recordSpeedrunAttempt,
  createInitialMoonBatch39State,
  completeWeeklyChallenge,
  replaySeasonalEvent,
  updatePlayerProfileCard,
  unlockAchievementBadge,
  recordExpeditionStat,
  createInitialMoonBatch40State,
  setComparisonPrivacy,
  setSpectatorCamera,
  submitMissionSuggestion,
  solveCoopPuzzle,
  toggleCalendarReminder,
  createInitialMoonBatch41State,
  setWeatherPreset,
  setRainQuality,
  toggleVolumetricFog,
  setLightingRigQuality,
  setDaylightPhase,
  createInitialMoonBatch42State,
  TOTAL_REQUIRED_COMPONENTS,
  getTotalAccountedComponents,
  migratePersistedExpedition,
  setSuspensionProfile,
  toggleFootprintsEnabled,
  recordFootprintStep,
  setTerrainSlopeAngle,
  setSpatialAudioEnv,
  triggerWaterRipple,
  setWaterQuality,
  createInitialMoonBatch43State,
  setVegetationWind,
  setVegetationLod,
  setCrowdMode,
  fractureWorldProp,
  applyObjectImpulse,
  setShadowTier,
  createInitialMoonBatch44State,
  inspectArtifact,
  setVisorCoating,
  toggleVisorFx,
  wipeVisorClean,
  repairSpacesuit,
  setInstrumentMode,
  createInitialMoonBatch45State,
  setActiveHoloScreen,
  discoverStoryClue,
  generateControlledMission,
  updateVrReadinessConfig,
  emitImmersionEvent,
  createInitialMoonBatch46State,
  completeJourneyMonth,
  advanceMasteryRank,
  collectRegionalDiscovery,
  collectLegendaryItem,
  unlockAlienTechItem,
  createInitialMoonBatch47State,
  decodeArchiveRecord,
  completeMasteryResearch,
  advanceLegendaryCraftStage,
  launchPostExpedition,
  startNewGamePlusRun,
  createInitialMoonBatch48State,
  toggleSurvivalExpeditionMode,
  togglePermadeathOptIn,
  claimRotatingChallenge,
  unlockMonthlyChapter,
  activateQuarterlyExpansion,
  createInitialMoonBatch49State,
  joinSeasonalWorldEvent,
  investigateMysteryStage,
  catalogRareAlien,
  recordJournalEntry,
  curateMuseumHall,
  createInitialMoonBatch50State,
  completeVehicleMastery,
  levelUpSkillTrack,
  advanceSecretChain,
  launchInterplanetaryExpedition,
  registerUniverseExpansion,
  createInitialMoonBatch51State,
  selectHostingEnvironment,
  invalidateCdnBundles,
  validateApiRequestCount,
  setAccountPrivacyMode,
  resolveSaveConflictSafe,
  createInitialMoonBatch52State,
  applyDbMigration,
  runMpSecurityAudit,
  verifyCiGate,
  executeRestoreDrill,
  publishLiveAnnouncement,
  type HuntProgressState,
  type MoonExplorationBatch6State,
  type MoonSurvivalBatch7State,
  type MoonBatch8State,
  type MoonBatch9State,
  type MoonBatch10State,
  type MoonBatch11State,
  type MoonBatch12State,
  type MoonBatch13State,
  type MoonBatch14State,
  type MoonBatch15State,
  type MoonBatch16State,
  type MoonBatch17State,
  type MoonBatch18State,
  type MoonBatch19State,
  type MoonBatch20State,
  type MoonBatch21State,
  type MoonBatch22State,
  type MoonBatch23State,
  type MoonBatch24State,
  type MoonBatch25State,
  type MoonBatch26State,
  type MoonBatch27State,
  type MoonBatch28State,
  type MoonBatch29State,
  type MoonBatch30State,
  type MoonBatch31State,
  type MoonBatch32State,
  type MoonBatch33State,
  type MoonBatch34State,
  type MoonBatch35State,
  type MoonBatch36State,
  type MoonBatch37State,
  type MoonBatch38State,
  type MoonBatch39State,
  type MoonBatch40State,
  type MoonBatch41State,
  type MoonBatch42State,
  type MoonBatch43State,
  type MoonBatch44State,
  type MoonBatch45State,
  type MoonBatch46State,
  type MoonBatch47State,
  type MoonBatch48State,
  type MoonBatch49State,
  type MoonBatch50State,
  type MoonBatch51State,
  type MoonBatch52State,
  PET_CATALOG,
  type BusinessState,
  type CharacterAbility,
  type GeneratedMission,
  type LunarEventDef,
  type OwnedPet,
  type PlacedFurniture,
} from "@moon-paati/game-core";
import { CookingChallengeModal } from "@/components/game/CookingChallengeModal";
import { PartyMinigamesModal } from "@/components/game/PartyMinigamesModal";
import { GreenhouseModal, type HydroSlot } from "@/components/game/GreenhouseModal";
import { CircuitRepairModal } from "@/components/game/CircuitRepairModal";
import { FoodDeliveryModal, type DeliveryContract } from "@/components/game/FoodDeliveryModal";
import { Phase7HubModal, type HubTab } from "@/components/game/Phase7HubModal";
import { Phase8HubModal } from "@/components/game/Phase8HubModal";
import { SportsStudioModal } from "@/components/game/SportsStudioModal";
import { EnvironmentPanelModal, type VehicleStyle } from "@/components/game/EnvironmentPanelModal";
import { Phase9LifeModal } from "@/components/game/Phase9LifeModal";
import { BotVipeAndPlanetsModal } from "@/components/game/BotVipeAndPlanetsModal";
import { IngredientHuntModal } from "@/components/game/IngredientHuntModal";
import { World100kModal } from "@/components/game/World100kModal";
import { CraftAndSocialModal } from "@/components/game/CraftAndSocialModal";
import { MoonExplorationModal } from "@/components/game/MoonExplorationModal";
import { MoonSurvivalModal } from "@/components/game/MoonSurvivalModal";
import { MoonMiningRoverModal } from "@/components/game/MoonMiningRoverModal";
import { MoonObservatoryCommsModal } from "@/components/game/MoonObservatoryCommsModal";
import { MoonPolarBaseModal } from "@/components/game/MoonPolarBaseModal";
import { MoonAlienCombatModal } from "@/components/game/MoonAlienCombatModal";
import { MoonDefenseRescueModal } from "@/components/game/MoonDefenseRescueModal";
import { MoonXenobiologyModal } from "@/components/game/MoonXenobiologyModal";
import { MoonTacticalOpsModal } from "@/components/game/MoonTacticalOpsModal";
import { MoonResearchSurvivalModal } from "@/components/game/MoonResearchSurvivalModal";
import { MoonStoryCampaignModal } from "@/components/game/MoonStoryCampaignModal";
import { MoonMysteryNarrativeModal } from "@/components/game/MoonMysteryNarrativeModal";
import { MoonOperationsArcModal } from "@/components/game/MoonOperationsArcModal";
import { MoonExpeditionTrustModal } from "@/components/game/MoonExpeditionTrustModal";
import { MoonEndgameArchiveModal } from "@/components/game/MoonEndgameArchiveModal";
import { MoonVoiceCommsModal } from "@/components/game/MoonVoiceCommsModal";
import { MoonLocalizationAudioModal } from "@/components/game/MoonLocalizationAudioModal";
import { MoonRadioRoutinesModal } from "@/components/game/MoonRadioRoutinesModal";
import { MoonCompanionBondModal } from "@/components/game/MoonCompanionBondModal";
import { MoonAiAssistantModal } from "@/components/game/MoonAiAssistantModal";
import { MoonVehiclesTransitModal } from "@/components/game/MoonVehiclesTransitModal";
import { MoonSpecialVehiclesModal } from "@/components/game/MoonSpecialVehiclesModal";
import { MoonSpacecraftModal } from "@/components/game/MoonSpacecraftModal";
import { MoonCockpitFlightModal } from "@/components/game/MoonCockpitFlightModal";
import { MoonGarageRacingModal } from "@/components/game/MoonGarageRacingModal";
import { MoonBaseHqModal } from "@/components/game/MoonBaseHqModal";
import { MoonCraftingTechModal } from "@/components/game/MoonCraftingTechModal";
import { MoonHabitatSuitModal } from "@/components/game/MoonHabitatSuitModal";
import { MoonUtilityColonyModal } from "@/components/game/MoonUtilityColonyModal";
import { MoonMuseumSecurityModal } from "@/components/game/MoonMuseumSecurityModal";
import { MoonCommunityEventsModal } from "@/components/game/MoonCommunityEventsModal";
import { MoonRacingPhotoModal } from "@/components/game/MoonRacingPhotoModal";
import { MoonCoopSpeedrunModal } from "@/components/game/MoonCoopSpeedrunModal";
import { MoonProfileStatsModal } from "@/components/game/MoonProfileStatsModal";
import { MoonSocialCalendarModal } from "@/components/game/MoonSocialCalendarModal";
import { MoonAtmosphereTechModal } from "@/components/game/MoonAtmosphereTechModal";
import { MoonPhysicsAudioModal } from "@/components/game/MoonPhysicsAudioModal";
import { MoonEnvPhysicsModal } from "@/components/game/MoonEnvPhysicsModal";
import { MoonVisorCockpitModal } from "@/components/game/MoonVisorCockpitModal";
import { MoonHoloImmersionModal } from "@/components/game/MoonHoloImmersionModal";
import { MoonEndgame36Modal } from "@/components/game/MoonEndgame36Modal";
import { MoonArchiveFlagshipModal } from "@/components/game/MoonArchiveFlagshipModal";
import { MoonSurvivalExpansionsModal } from "@/components/game/MoonSurvivalExpansionsModal";
import { MoonJournalMuseumModal } from "@/components/game/MoonJournalMuseumModal";
import { MoonMasteryUniverseModal } from "@/components/game/MoonMasteryUniverseModal";
import { MoonHostingOpsModal } from "@/components/game/MoonHostingOpsModal";
import { MoonLiveOpsModal } from "@/components/game/MoonLiveOpsModal";
import type { QualityTier, TimeOfDayMode, WeatherMode } from "@/components/game/AtmosphereAndSkyline3D";
import type {
  AlienEnemyState,
  AnimationState,
  RemotePlayerState,
  ServerToClientMessage,
  SharedWorldState,
  Vector3Tuple,
} from "@moon-paati/shared-types";
import {
  WORLD_INTERACTABLES,
  type InteractableTarget,
} from "@/components/game/LunarSettlementScene";
import { LUNAR_SHOPS } from "@/components/game/LunarShops3D";
import { MALLY_MARKET_WORLD_POS, SUPERMARKET_ITEMS } from "@/components/game/VipMoonCity3D";
import { Minimap } from "@/components/game/Minimap";
import AssetStreamHud from "@/components/game/AssetStreamHud";
import { PHASE13Z_AUDIO } from "@/components/graphics/phase13zAudio";
import { VirtualJoystick } from "@/components/game/VirtualJoystick";
import { ButtonDnd } from "@/components/ui/ButtonDnd";
import { PurpleWarpCanvas } from "@/components/PurpleWarpCanvas";
import { playSfx } from "@/lib/audio";
import {
  Users,
  MessageSquare,
  LogOut,
  Flame,
  CheckCircle2,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Zap,
  Heart,
  Hand,
  Settings,
  X,
} from "lucide-react";

interface HudSettings {
  joystickSide: "left" | "right";
  controlScale: "compact" | "standard" | "large";
  graphicsMode: "smooth" | "high";
  touchControlsMode: "auto" | "on" | "off";
  astronautSpeed: number;
  botSpeed: number;
  buttonScalePct: number;
}

const DEFAULT_HUD_SETTINGS: HudSettings = {
  joystickSide: "left",
  controlScale: "standard",
  graphicsMode: "smooth",
  touchControlsMode: "auto",
  astronautSpeed: 1.0,
  botSpeed: 1.0,
  buttonScalePct: 100,
};

const PlayCanvasWrapper = dynamic(() => import("@/components/game/PlayCanvasWrapper"), {
  ssr: false,
});

export default function PlayPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: meData, isLoading: meLoading } = useQuery({
    queryKey: ["auth-me"],
    queryFn: async () => {
      const res = await fetch("/api/auth/me");
      if (!res.ok) return { user: null };
      return res.json();
    },
  });

  const user = meData?.user;
  const customization = user?.customization ?? DEFAULT_CUSTOMIZATION;
  const [heroChoice, setHeroChoice] = useState<CharacterAbility["id"]>("rex");
  const activeAbility = useMemo(
    () => CHARACTER_ABILITIES.find((a) => a.id === heroChoice) ?? CHARACTER_ABILITIES[0],
    [heroChoice]
  );
  const displayName = user?.displayName ?? `Astronaut ${activeAbility.name}`;
  const effectiveDisplayName = displayName;

  // Game Mode & Lobby State
  const [gameStarted, setGameStarted] = useState(false);
  const [mode, setMode] = useState<"solo" | "duo">("solo");
  const [roomCodeInput, setRoomCodeInput] = useState("");
  const [activeRoomCode, setActiveRoomCode] = useState<string | null>(null);
  const [remotePlayers, setRemotePlayers] = useState<RemotePlayerState[]>([]);
  const [worldState, setWorldState] = useState<SharedWorldState | null>(null);
  const [chatMessages, setChatMessages] = useState<{ id: string; senderName: string; text: string }[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [wsError, setWsError] = useState("");
  const wsRef = useRef<WebSocket | null>(null);

  // Player Combat, Position & World State
  const [playerHp, setPlayerHp] = useState(100);
  const [playerEnergy, setPlayerEnergy] = useState(100);
  const [playerPos, setPlayerPos] = useState<Vector3Tuple>({ x: 0, y: 0, z: 2 });
  const [floatAltitude, setFloatAltitude] = useState(0);
  const [playerRotY, setPlayerRotY] = useState(Math.PI);
  const [aliens, setAliens] = useState<AlienEnemyState[]>(() => createInitialAliens());
  const [stunSeq, setStunSeq] = useState(0);
  const [guestInventory, setGuestInventory] = useState<Record<string, number>>({ health_kit: 1 });
  const [collectedNodeIds, setCollectedNodeIds] = useState<string[]>([]);
  const [collectedCoinIds, setCollectedCoinIds] = useState<string[]>([]);
  const [pantryOpen, setPantryOpen] = useState(false);
  const [eliminations, setEliminations] = useState(0);
  const [combo, setCombo] = useState(0);
  const [earnedCoins, setEarnedCoins] = useState(0);
  const [hitMarker, setHitMarker] = useState<"none" | "hit" | "crit">("none");
  const [damageFlash, setDamageFlash] = useState(false);
  const [starGatesCleared, setStarGatesCleared] = useState(0);
  const [activeVehicle, setActiveVehicle] = useState<"none" | "bike" | "car" | "scooter" | "drone">("none");
  const [botMode, setBotMode] = useState<"patrol" | "follow">("follow");
  const [showWorldHub, setShowWorldHub] = useState(false);
  const [showPhase8Hub, setShowPhase8Hub] = useState(false);
  const [showStudioModal, setShowStudioModal] = useState(false);
  const [showAtmosModal, setShowAtmosModal] = useState(false);
  const [showLifeModal, setShowLifeModal] = useState(false);
  const [showBotModal, setShowBotModal] = useState(false);
  const [showHuntModal, setShowHuntModal] = useState(false);
  const [showWorld100kModal, setShowWorld100kModal] = useState(false);
  const [showCraftModal, setShowCraftModal] = useState(false);
  const [showDeepMoonModal, setShowDeepMoonModal] = useState(false);
  const [showSurvivalModal, setShowSurvivalModal] = useState(false);
  const [showMiningRoverModal, setShowMiningRoverModal] = useState(false);
  const [showObservatoryModal, setShowObservatoryModal] = useState(false);
  const [showPolarBaseModal, setShowPolarBaseModal] = useState(false);
  const [showAlienCombatModal, setShowAlienCombatModal] = useState(false);
  const [showDefenseModal, setShowDefenseModal] = useState(false);
  const [showXenoModal, setShowXenoModal] = useState(false);
  const [showTacticalModal, setShowTacticalModal] = useState(false);
  const [showResearchSurvivalModal, setShowResearchSurvivalModal] = useState(false);
  const [showStoryCampaignModal, setShowStoryCampaignModal] = useState(false);
  const [showMysteryModal, setShowMysteryModal] = useState(false);
  const [showOpsArcModal, setShowOpsArcModal] = useState(false);
  const [showExpTrustModal, setShowExpTrustModal] = useState(false);
  const [showEndgameModal, setShowEndgameModal] = useState(false);
  const [showVoiceCommsModal, setShowVoiceCommsModal] = useState(false);
  const [showLocalizationModal, setShowLocalizationModal] = useState(false);
  const [showRadioRoutinesModal, setShowRadioRoutinesModal] = useState(false);
  const [showCompanionBondModal, setShowCompanionBondModal] = useState(false);
  const [showAiAssistantModal, setShowAiAssistantModal] = useState(false);
  const [showVehiclesTransitModal, setShowVehiclesTransitModal] = useState(false);
  const [showSpecialVehiclesModal, setShowSpecialVehiclesModal] = useState(false);
  const [showSpacecraftModal, setShowSpacecraftModal] = useState(false);
  const [showCockpitFlightModal, setShowCockpitFlightModal] = useState(false);
  const [showGarageModal, setShowGarageModal] = useState(false);
  const [showHqModal, setShowHqModal] = useState(false);
  const [showCraftingTechModal, setShowCraftingTechModal] = useState(false);
  const [showHabitatSuitModal, setShowHabitatSuitModal] = useState(false);
  const [showUtilityColonyModal, setShowUtilityColonyModal] = useState(false);
  const [showMuseumSecurityModal, setShowMuseumSecurityModal] = useState(false);
  const [showCommunityEventsModal, setShowCommunityEventsModal] = useState(false);
  const [showRacingPhotoModal, setShowRacingPhotoModal] = useState(false);
  const [showCoopSpeedrunModal, setShowCoopSpeedrunModal] = useState(false);
  const [showProfileStatsModal, setShowProfileStatsModal] = useState(false);
  const [showSocialCalendarModal, setShowSocialCalendarModal] = useState(false);
  const [showAtmosphereTechModal, setShowAtmosphereTechModal] = useState(false);
  const [showPhysicsAudioModal, setShowPhysicsAudioModal] = useState(false);
  const [showEnvPhysicsModal, setShowEnvPhysicsModal] = useState(false);
  const [showVisorCockpitModal, setShowVisorCockpitModal] = useState(false);
  const [showHoloImmersionModal, setShowHoloImmersionModal] = useState(false);
  const [showEndgame36Modal, setShowEndgame36Modal] = useState(false);
  const [showArchiveFlagshipModal, setShowArchiveFlagshipModal] = useState(false);
  const [showSurvivalExpansionsModal, setShowSurvivalExpansionsModal] = useState(false);
  const [showJournalMuseumModal, setShowJournalMuseumModal] = useState(false);
  const [showMasteryUniverseModal, setShowMasteryUniverseModal] = useState(false);
  const [showHostingOpsModal, setShowHostingOpsModal] = useState(false);
  const [showLiveOpsModal, setShowLiveOpsModal] = useState(false);
  const [moonBatch6, setMoonBatch6] = useState<MoonExplorationBatch6State>(() => createInitialMoonBatch6State());
  const [moonBatch7, setMoonBatch7] = useState<MoonSurvivalBatch7State>(() => createInitialMoonBatch7State());
  const [moonBatch8, setMoonBatch8] = useState<MoonBatch8State>(() => createInitialMoonBatch8State());
  const [moonBatch9, setMoonBatch9] = useState<MoonBatch9State>(() => createInitialMoonBatch9State());
  const [moonBatch10, setMoonBatch10] = useState<MoonBatch10State>(() => createInitialMoonBatch10State());
  const [moonBatch11, setMoonBatch11] = useState<MoonBatch11State>(() => createInitialMoonBatch11State());
  const [moonBatch12, setMoonBatch12] = useState<MoonBatch12State>(() => createInitialMoonBatch12State());
  const [moonBatch13, setMoonBatch13] = useState<MoonBatch13State>(() => createInitialMoonBatch13State());
  const [moonBatch14, setMoonBatch14] = useState<MoonBatch14State>(() => createInitialMoonBatch14State());
  const [moonBatch15, setMoonBatch15] = useState<MoonBatch15State>(() => createInitialMoonBatch15State());
  const [moonBatch16, setMoonBatch16] = useState<MoonBatch16State>(() => createInitialMoonBatch16State());
  const [moonBatch17, setMoonBatch17] = useState<MoonBatch17State>(() => createInitialMoonBatch17State());
  const [moonBatch18, setMoonBatch18] = useState<MoonBatch18State>(() => createInitialMoonBatch18State());
  const [moonBatch19, setMoonBatch19] = useState<MoonBatch19State>(() => createInitialMoonBatch19State());
  const [moonBatch20, setMoonBatch20] = useState<MoonBatch20State>(() => createInitialMoonBatch20State());
  const [moonBatch21, setMoonBatch21] = useState<MoonBatch21State>(() => createInitialMoonBatch21State());
  const [moonBatch22, setMoonBatch22] = useState<MoonBatch22State>(() => createInitialMoonBatch22State());
  const [moonBatch23, setMoonBatch23] = useState<MoonBatch23State>(() => createInitialMoonBatch23State());
  const [moonBatch24, setMoonBatch24] = useState<MoonBatch24State>(() => createInitialMoonBatch24State());
  const [moonBatch25, setMoonBatch25] = useState<MoonBatch25State>(() => createInitialMoonBatch25State());
  const [moonBatch26, setMoonBatch26] = useState<MoonBatch26State>(() => createInitialMoonBatch26State());
  const [moonBatch27, setMoonBatch27] = useState<MoonBatch27State>(() => createInitialMoonBatch27State());
  const [moonBatch28, setMoonBatch28] = useState<MoonBatch28State>(() => createInitialMoonBatch28State());
  const [moonBatch29, setMoonBatch29] = useState<MoonBatch29State>(() => createInitialMoonBatch29State());
  const [moonBatch30, setMoonBatch30] = useState<MoonBatch30State>(() => createInitialMoonBatch30State());
  const [moonBatch31, setMoonBatch31] = useState<MoonBatch31State>(() => createInitialMoonBatch31State());
  const [moonBatch32, setMoonBatch32] = useState<MoonBatch32State>(() => createInitialMoonBatch32State());
  const [moonBatch33, setMoonBatch33] = useState<MoonBatch33State>(() => createInitialMoonBatch33State());
  const [moonBatch34, setMoonBatch34] = useState<MoonBatch34State>(() => createInitialMoonBatch34State());
  const [moonBatch35, setMoonBatch35] = useState<MoonBatch35State>(() => createInitialMoonBatch35State());
  const [moonBatch36, setMoonBatch36] = useState<MoonBatch36State>(() => createInitialMoonBatch36State());
  const [moonBatch37, setMoonBatch37] = useState<MoonBatch37State>(() => createInitialMoonBatch37State());
  const [moonBatch38, setMoonBatch38] = useState<MoonBatch38State>(() => createInitialMoonBatch38State());
  const [moonBatch39, setMoonBatch39] = useState<MoonBatch39State>(() => createInitialMoonBatch39State());
  const [moonBatch40, setMoonBatch40] = useState<MoonBatch40State>(() => createInitialMoonBatch40State());
  const [moonBatch41, setMoonBatch41] = useState<MoonBatch41State>(() => createInitialMoonBatch41State());
  const [moonBatch42, setMoonBatch42] = useState<MoonBatch42State>(() => createInitialMoonBatch42State());
  const [moonBatch43, setMoonBatch43] = useState<MoonBatch43State>(() => createInitialMoonBatch43State());
  const [moonBatch44, setMoonBatch44] = useState<MoonBatch44State>(() => createInitialMoonBatch44State());
  const [moonBatch45, setMoonBatch45] = useState<MoonBatch45State>(() => createInitialMoonBatch45State());
  const [moonBatch46, setMoonBatch46] = useState<MoonBatch46State>(() => createInitialMoonBatch46State());
  const [moonBatch47, setMoonBatch47] = useState<MoonBatch47State>(() => createInitialMoonBatch47State());
  const [moonBatch48, setMoonBatch48] = useState<MoonBatch48State>(() => createInitialMoonBatch48State());
  const [moonBatch49, setMoonBatch49] = useState<MoonBatch49State>(() => createInitialMoonBatch49State());
  const [moonBatch50, setMoonBatch50] = useState<MoonBatch50State>(() => createInitialMoonBatch50State());
  const [moonBatch51, setMoonBatch51] = useState<MoonBatch51State>(() => createInitialMoonBatch51State());
  const [moonBatch52, setMoonBatch52] = useState<MoonBatch52State>(() => createInitialMoonBatch52State());
  const [showHudMenu, setShowHudMenu] = useState(false);
  const [earthExpSummary, setEarthExpSummary] = useState({
    collected: 0,
    stages: 0,
    complete: false,
  });

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(EXPEDITION_STORAGE_KEY) ?? "null");
      const st = migratePersistedExpedition(raw);
      setEarthExpSummary({
        collected: getTotalAccountedComponents(st),
        stages: st.completedAssemblyStages.length,
        complete: st.spacecraftCompleted,
      });
    } catch {
      // ignore storage issues
    }
  }, []);
  const [claimedExpAchievements, setClaimedExpAchievements] = useState<string[]>([]);
  const [bestLapSec, setBestLapSec] = useState<number | null>(null);
  const [discoveredSectors, setDiscoveredSectors] = useState<string[]>(["S55"]);
  const [teleportTarget, setTeleportTarget] = useState<{ pos: [number, number, number]; seq: number } | null>(null);
  const [challenge100Idx, setChallenge100Idx] = useState<number>(0);
  const [builtBaseModules, setBuiltBaseModules] = useState<Record<string, number>>({
    bm_habitat: 1,
    bm_solar: 1,
  });

  useEffect(() => {
    try {
      const rawExp = localStorage.getItem("moonpaati_space_exp_v1");
      if (rawExp) {
        const parsed = JSON.parse(rawExp) as { builtBaseModules?: Record<string, number> };
        if (parsed.builtBaseModules) setBuiltBaseModules(parsed.builtBaseModules);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem("moonpaati_c100_v1") ?? "0");
      if (Number.isFinite(saved) && saved >= 0 && saved < LUNAR_100_CHALLENGES.length) {
        setChallenge100Idx(Math.floor(saved));
      }
    } catch {
      // ignore
    }
  }, []);

  const activeChallenge100 =
    challenge100Idx < LUNAR_100_CHALLENGES.length ? LUNAR_100_CHALLENGES[challenge100Idx] : null;

  // Auto-complete active #N/100 Moon map challenge when astronaut reaches its golden beacon (< 8.5m)
  useEffect(() => {
    if (!activeChallenge100) return;
    const dist = Math.hypot(
      playerPos.x - activeChallenge100.pos[0],
      playerPos.z - activeChallenge100.pos[2]
    );
    if (dist < 8.5) {
      const nextIdx = Math.min(LUNAR_100_CHALLENGES.length, challenge100Idx + 1);
      setChallenge100Idx(nextIdx);
      setEarnedCoins((c) => c + activeChallenge100.rewardCoins);
      setSessionXp((x) => x + activeChallenge100.rewardXp);
      try {
        localStorage.setItem("moonpaati_c100_v1", String(nextIdx));
      } catch {
        // ignore
      }
      const nextCh = LUNAR_100_CHALLENGES[nextIdx];
      showToast(
        nextCh
          ? `Challenge #${activeChallenge100.number}/100 Clear! +${activeChallenge100.rewardCoins}🪙 → Next: #${nextCh.number} ${nextCh.title}`
          : `All 100 Lunar Challenges Complete!`
      );
    }
  }, [playerPos.x, playerPos.z, activeChallenge100, challenge100Idx]);
  const currentSector = useMemo(
    () => getSectorAtWorldPos(playerPos.x, playerPos.z),
    [playerPos.x, playerPos.z]
  );

  useEffect(() => {
    setDiscoveredSectors((prev) => {
      if (prev.includes(currentSector.id)) return prev;
      const next = [...prev, currentSector.id];
      try {
        localStorage.setItem("moonpaati_world100k_v1", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, [currentSector.id]);
  const [huntProgress, setHuntProgress] = useState<HuntProgressState>(INITIAL_HUNT_PROGRESS);
  const [botUpgrades, setBotUpgrades] = useState<string[]>([]);
  const [exploredPlanets, setExploredPlanets] = useState<string[]>([]);
  const [photoIds, setPhotoIds] = useState<string[]>([]);
  const [completedChapters, setCompletedChapters] = useState<string[]>([]);
  const [businesses, setBusinesses] = useState<Record<string, BusinessState>>({
    biz_kitchen: { level: 1, staff: 0 },
  });
  const [quality, setQuality] = useState<QualityTier>("high");
  const [timeMode, setTimeMode] = useState<TimeOfDayMode>("auto");
  const [weather, setWeather] = useState<WeatherMode>("aurora");
  const [vehicleStyle, setVehicleStyle] = useState<VehicleStyle>({ underglow: "#38BDF8", boostTier: 1 });
  const [savedPainting, setSavedPainting] = useState<string | null>(null);
  const [playerEmote, setPlayerEmote] = useState<string | null>(null);
  const [parkTickets, setParkTickets] = useState(20);
  const [pets, setPets] = useState<OwnedPet[]>([
    { uid: "pet_starter_dog", speciesId: "pet_dog", name: "Luna", happiness: 88, energy: 92, level: 1 },
  ]);
  const [activePetUid, setActivePetUid] = useState<string | null>("pet_starter_dog");
  const [homeStyleId, setHomeStyleId] = useState("pod");
  const [ownedHomeStyles, setOwnedHomeStyles] = useState<string[]>(["pod"]);
  const [wallColor, setWallColor] = useState("#E2E8F0");
  const [furniture, setFurniture] = useState<PlacedFurniture[]>([
    { uid: "starter_bed", itemId: "bed", gx: 1, gz: 1, rot: 0 },
    { uid: "starter_plant", itemId: "plant", gx: 3, gz: 1, rot: 0 },
  ]);
  const [openedChestIds, setOpenedChestIds] = useState<string[]>([]);
  const expeditions = useMemo(() => generateExpeditionSites(2026), []);
  const activePet = useMemo(
    () => pets.find((p) => p.uid === activePetUid) ?? null,
    [pets, activePetUid]
  );
  const [worldHubTab, setWorldHubTab] = useState<HubTab>("missions");
  const [missionSeed, setMissionSeed] = useState(10);
  const [activeInfMission, setActiveInfMission] = useState<GeneratedMission | null>(null);
  const [reputation, setReputation] = useState(25);
  const [ownedUpgrades, setOwnedUpgrades] = useState<string[]>([]);
  const [activeEvent, setActiveEvent] = useState<{ def: LunarEventDef; endsAt: number } | null>(null);
  const [eventTimeLeft, setEventTimeLeft] = useState(0);
  const [npcTalkToast, setNpcTalkToast] = useState<{ name: string; role: string; text: string; color: string } | null>(null);
  const infMissions = useMemo(
    () => [0, 1, 2, 3].map((i) => generateInfiniteMission(missionSeed + i * 7)),
    [missionSeed]
  );
  const [cameraZoom, setCameraZoom] = useState(7.6);
  const handleCameraZoomChange = useCallback((nextZoom: number) => {
    setCameraZoom(nextZoom);
  }, []);
  const [isMobilePortrait, setIsMobilePortrait] = useState(false);

  useEffect(() => {
    const checkOrientation = () => {
      const mobilePortrait = window.innerWidth < 900 && window.innerHeight > window.innerWidth;
      setIsMobilePortrait(mobilePortrait);
    };
    checkOrientation();
    window.addEventListener("resize", checkOrientation);
    window.addEventListener("orientationchange", checkOrientation);
    return () => {
      window.removeEventListener("resize", checkOrientation);
      window.removeEventListener("orientationchange", checkOrientation);
    };
  }, []);

  const enterLandscapeMode = useCallback(async () => {
    try {
      await document.documentElement.requestFullscreen?.();
      await (screen.orientation as unknown as { lock?: (o: string) => Promise<void> })?.lock?.("landscape");
    } catch {
      // Fallback: user can manually rotate their phone
    }
  }, []);

  // HUD Controls & Modals
  const [mapExpanded, setMapExpanded] = useState(false);
  const [trackerCollapsed, setTrackerCollapsed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [customWaypoint, setCustomWaypoint] = useState<[number, number, number] | null>(null);
  const [customWaypointLabel, setCustomWaypointLabel] = useState<string>("");
  const [nearTarget, setNearTarget] = useState<InteractableTarget | null>(null);
  const [dialogueIdx, setDialogueIdx] = useState<number | null>(null);
  const [showCookingModal, setShowCookingModal] = useState(false);
  const [showPartyModal, setShowPartyModal] = useState(false);
  const [showGreenhouseModal, setShowGreenhouseModal] = useState(false);
  const [showCircuitModal, setShowCircuitModal] = useState(false);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [activeDelivery, setActiveDelivery] = useState<{ contract: DeliveryContract; deadline: number } | null>(null);
  const [deliveryTimeLeft, setDeliveryTimeLeft] = useState(0);
  const [hydroSlots, setHydroSlots] = useState<HydroSlot[]>(() =>
    Array.from({ length: 6 }, (_, i) => ({
      id: i + 1,
      cropId: i === 0 ? "curry" : null,
      plantedAt: i === 0 ? Date.now() - 4000 : 0,
      growMs: i === 0 ? 8000 : 0,
      watered: false,
    }))
  );
  const [sessionXp, setSessionXp] = useState(0);
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);
  const [toast, setToast] = useState("");
  const [irrigationDone, setIrrigationDone] = useState(false);
  const [repairedLocal, setRepairedLocal] = useState(false);
  const [missionCooked, setMissionCooked] = useState(false);
  const [touchMove, setTouchMove] = useState({ x: 0, z: 0 });
  const [touchJump, setTouchJump] = useState(false);
  const [touchSprint, setTouchSprint] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [hudSettings, setHudSettings] = useState<HudSettings>(DEFAULT_HUD_SETTINGS);

  useEffect(() => {
    const onUnlock = () => {
      PHASE13Z_AUDIO.unlock();
      PHASE13Z_AUDIO.startAmbience("lunar");
    };
    window.addEventListener("pointerdown", onUnlock, { once: true });
    window.addEventListener("keydown", onUnlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", onUnlock);
      window.removeEventListener("keydown", onUnlock);
      PHASE13Z_AUDIO.startAmbience("silent");
    };
  }, []);
  const [draftSettings, setDraftSettings] = useState<HudSettings>(DEFAULT_HUD_SETTINGS);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    const checkTouch = () => {
      const coarse =
        (typeof window.matchMedia === "function" &&
          window.matchMedia("(pointer: coarse)").matches) ||
        navigator.maxTouchPoints > 0 ||
        window.innerWidth < 1024;
      setIsTouchDevice(coarse);
    };
    checkTouch();
    window.addEventListener("resize", checkTouch);
    return () => window.removeEventListener("resize", checkTouch);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("moonpaati_hud_settings_v1");
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<HudSettings>;
        const merged: HudSettings = {
          joystickSide: parsed.joystickSide === "right" ? "right" : "left",
          controlScale:
            parsed.controlScale === "compact" || parsed.controlScale === "large"
              ? parsed.controlScale
              : "standard",
          graphicsMode: parsed.graphicsMode === "high" ? "high" : "smooth",
          touchControlsMode:
            parsed.touchControlsMode === "on" || parsed.touchControlsMode === "off"
              ? parsed.touchControlsMode
              : "auto",
          astronautSpeed:
            typeof parsed.astronautSpeed === "number" ? Math.min(5, Math.max(0.5, parsed.astronautSpeed)) : 1.0,
          botSpeed:
            typeof parsed.botSpeed === "number" ? Math.min(5, Math.max(0.5, parsed.botSpeed)) : 1.0,
          buttonScalePct:
            typeof parsed.buttonScalePct === "number" ? Math.min(140, Math.max(70, parsed.buttonScalePct)) : 100,
        };
        setHudSettings(merged);
        setDraftSettings(merged);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const showTouchControls =
    hudSettings.touchControlsMode === "on" ||
    (hudSettings.touchControlsMode === "auto" && isTouchDevice);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? "" : prev)), 3800);
  }, []);

  // Load & persist guest progression (XP, coins, achievements) across sessions
  useEffect(() => {
    try {
      const raw = localStorage.getItem("moonpaati_progress_v1");
      if (raw) {
        const p = JSON.parse(raw) as { xp?: number; coins?: number; achievements?: string[] };
        if (typeof p.xp === "number") setSessionXp(p.xp);
        if (typeof p.coins === "number") setEarnedCoins(p.coins);
        if (Array.isArray(p.achievements)) setUnlockedAchievements(p.achievements);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "moonpaati_progress_v1",
        JSON.stringify({ xp: sessionXp, coins: earnedCoins, achievements: unlockedAchievements })
      );
    } catch {
      // ignore storage errors
    }
  }, [sessionXp, earnedCoins, unlockedAchievements]);

  const grantAchievement = useCallback(
    (achId: string) => {
      if (unlockedAchievements.includes(achId)) return;
      const def = ACHIEVEMENTS.find((a) => a.id === achId);
      if (!def) return;
      setUnlockedAchievements((prev) => (prev.includes(achId) ? prev : [...prev, achId]));
      setSessionXp((x) => x + def.rewardXp);
      setEarnedCoins((c) => c + def.rewardCoins);
      playSfx("success");
      showToast(`${def.emoji} Achievement: ${def.title}! +${def.rewardXp} XP / +${def.rewardCoins} 🪙`);
    },
    [unlockedAchievements, showToast]
  );

  // Trigger milestone achievements naturally during play
  useEffect(() => {
    if (eliminations >= 1) grantAchievement("first_stun");
  }, [eliminations, grantAchievement]);
  useEffect(() => {
    if (earnedCoins >= 150) grantAchievement("coin_hunter");
  }, [earnedCoins, grantAchievement]);
  useEffect(() => {
    if (starGatesCleared >= 3) grantAchievement("gate_racer");
  }, [starGatesCleared, grantAchievement]);
  useEffect(() => {
    if (collectedNodeIds.length >= 8) grantAchievement("collector_pro");
  }, [collectedNodeIds.length, grantAchievement]);

  useEffect(() => {
    try {
      const mRaw = localStorage.getItem("moonpaati_m79_v1");
      if (mRaw) {
        const parsed = JSON.parse(mRaw) as { claimed?: string[]; bestLapSec?: number | null };
        if (Array.isArray(parsed.claimed)) setClaimedExpAchievements(parsed.claimed);
        if (typeof parsed.bestLapSec === "number") setBestLapSec(parsed.bestLapSec);
      }
      const wRaw = localStorage.getItem("moonpaati_world100k_v1");
      if (wRaw) {
        const parsed = JSON.parse(wRaw) as string[];
        if (Array.isArray(parsed) && parsed.length > 0) setDiscoveredSectors(parsed);
      }
      const hRaw = localStorage.getItem("moonpaati_hunt_v1");
      if (hRaw) {
        const parsed = JSON.parse(hRaw) as HuntProgressState;
        if (parsed && Array.isArray(parsed.completedChapterIds)) {
          setHuntProgress({ ...INITIAL_HUNT_PROGRESS, ...parsed });
        }
      }
      const bRaw = localStorage.getItem("moonpaati_phase10_v1");
      if (bRaw) {
        const b = JSON.parse(bRaw) as { botUpgrades?: string[]; exploredPlanets?: string[] };
        if (Array.isArray(b.botUpgrades)) setBotUpgrades(b.botUpgrades);
        if (Array.isArray(b.exploredPlanets)) setExploredPlanets(b.exploredPlanets);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "moonpaati_phase10_v1",
        JSON.stringify({ botUpgrades, exploredPlanets })
      );
    } catch {
      // ignore
    }
  }, [botUpgrades, exploredPlanets]);

  useEffect(() => {
    try {
      const lifeRaw = localStorage.getItem("moonpaati_phase9_life_v1");
      if (lifeRaw) {
        const l = JSON.parse(lifeRaw) as {
          photoIds?: string[];
          completedChapters?: string[];
          businesses?: Record<string, BusinessState>;
        };
        if (Array.isArray(l.photoIds)) setPhotoIds(l.photoIds);
        if (Array.isArray(l.completedChapters)) setCompletedChapters(l.completedChapters);
        if (l.businesses) setBusinesses(l.businesses);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "moonpaati_phase9_life_v1",
        JSON.stringify({ photoIds, completedChapters, businesses })
      );
    } catch {
      // ignore
    }
  }, [photoIds, completedChapters, businesses]);

  useEffect(() => {
    try {
      const p = localStorage.getItem("moonpaati_painting_v1");
      if (p) setSavedPainting(p);
      const env = localStorage.getItem("moonpaati_phase9_v1");
      if (env) {
        const parsed = JSON.parse(env) as {
          quality?: QualityTier;
          timeMode?: TimeOfDayMode;
          weather?: WeatherMode;
          vehicleStyle?: VehicleStyle;
        };
        if (parsed.quality) setQuality(parsed.quality);
        if (parsed.timeMode) setTimeMode(parsed.timeMode);
        if (parsed.weather) setWeather(parsed.weather);
        if (parsed.vehicleStyle) setVehicleStyle(parsed.vehicleStyle);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "moonpaati_phase9_v1",
        JSON.stringify({ quality, timeMode, weather, vehicleStyle })
      );
    } catch {
      // ignore
    }
  }, [quality, timeMode, weather, vehicleStyle]);

  // Persist Phase 7 progression (reputation, restaurant upgrades, bot mode)
  useEffect(() => {
    try {
      const raw = localStorage.getItem("moonpaati_phase8_v1");
      if (raw) {
        const p = JSON.parse(raw) as {
          parkTickets?: number;
          pets?: OwnedPet[];
          activePetUid?: string | null;
          homeStyleId?: string;
          ownedHomeStyles?: string[];
          wallColor?: string;
          furniture?: PlacedFurniture[];
          openedChestIds?: string[];
        };
        if (typeof p.parkTickets === "number") setParkTickets(p.parkTickets);
        if (Array.isArray(p.pets)) setPets(p.pets);
        if (p.activePetUid !== undefined) setActivePetUid(p.activePetUid);
        if (typeof p.homeStyleId === "string") setHomeStyleId(p.homeStyleId);
        if (Array.isArray(p.ownedHomeStyles)) setOwnedHomeStyles(p.ownedHomeStyles);
        if (typeof p.wallColor === "string") setWallColor(p.wallColor);
        if (Array.isArray(p.furniture)) setFurniture(p.furniture);
        if (Array.isArray(p.openedChestIds)) setOpenedChestIds(p.openedChestIds);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "moonpaati_phase8_v1",
        JSON.stringify({
          parkTickets,
          pets,
          activePetUid,
          homeStyleId,
          ownedHomeStyles,
          wallColor,
          furniture,
          openedChestIds,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [parkTickets, pets, activePetUid, homeStyleId, ownedHomeStyles, wallColor, furniture, openedChestIds]);

  // Auto-discover hidden caves & open Treasure Chests (zero duplicate claims!)
  useEffect(() => {
    for (const site of expeditions) {
      if (openedChestIds.includes(site.id)) continue;
      const d = Math.hypot(playerPos.x - site.pos[0], playerPos.z - site.pos[2]);
      if (d <= 16) {
        setOpenedChestIds((prev) => (prev.includes(site.id) ? prev : [...prev, site.id]));
        setEarnedCoins((c) => c + site.rewardCoins);
        setParkTickets((t) => t + site.rewardTickets);
        setSessionXp((x) => x + site.rewardXp);
        playSfx("success");
        if (site.grantsPetSpeciesId) {
          const spec = PET_CATALOG.find((s) => s.id === site.grantsPetSpeciesId);
          if (spec) {
            setPets((prev) => {
              if (prev.some((p) => p.speciesId === spec.id)) return prev;
              return [
                ...prev,
                {
                  uid: `pet_cave_${spec.id}`,
                  speciesId: spec.id,
                  name: spec.species.split(" ")[1] || spec.species,
                  happiness: 95,
                  energy: 100,
                  level: 1,
                },
              ];
            });
            showToast(`🎉 FOUND ${site.name}! Unlocked ${spec.emoji} ${spec.species}! +${site.rewardCoins} 🪙`);
            return;
          }
        }
        showToast(`💎 Treasure Found: ${site.artefact}! +${site.rewardCoins} 🪙 • +${site.rewardTickets} 🎟️`);
      }
    }
  }, [expeditions, openedChestIds, playerPos.x, playerPos.z, showToast]);

  useEffect(() => {
    try {
      const mRaw = localStorage.getItem("moonpaati_m79_v1");
      if (mRaw) {
        const parsed = JSON.parse(mRaw) as { claimed?: string[]; bestLapSec?: number | null };
        if (Array.isArray(parsed.claimed)) setClaimedExpAchievements(parsed.claimed);
        if (typeof parsed.bestLapSec === "number") setBestLapSec(parsed.bestLapSec);
      }
      const wRaw = localStorage.getItem("moonpaati_world100k_v1");
      if (wRaw) {
        const parsed = JSON.parse(wRaw) as string[];
        if (Array.isArray(parsed) && parsed.length > 0) setDiscoveredSectors(parsed);
      }
      const hRaw = localStorage.getItem("moonpaati_hunt_v1");
      if (hRaw) {
        const parsed = JSON.parse(hRaw) as HuntProgressState;
        if (parsed && Array.isArray(parsed.completedChapterIds)) {
          setHuntProgress({ ...INITIAL_HUNT_PROGRESS, ...parsed });
        }
      }
      const bRaw = localStorage.getItem("moonpaati_phase10_v1");
      if (bRaw) {
        const b = JSON.parse(bRaw) as { botUpgrades?: string[]; exploredPlanets?: string[] };
        if (Array.isArray(b.botUpgrades)) setBotUpgrades(b.botUpgrades);
        if (Array.isArray(b.exploredPlanets)) setExploredPlanets(b.exploredPlanets);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "moonpaati_phase10_v1",
        JSON.stringify({ botUpgrades, exploredPlanets })
      );
    } catch {
      // ignore
    }
  }, [botUpgrades, exploredPlanets]);

  useEffect(() => {
    try {
      const lifeRaw = localStorage.getItem("moonpaati_phase9_life_v1");
      if (lifeRaw) {
        const l = JSON.parse(lifeRaw) as {
          photoIds?: string[];
          completedChapters?: string[];
          businesses?: Record<string, BusinessState>;
        };
        if (Array.isArray(l.photoIds)) setPhotoIds(l.photoIds);
        if (Array.isArray(l.completedChapters)) setCompletedChapters(l.completedChapters);
        if (l.businesses) setBusinesses(l.businesses);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "moonpaati_phase9_life_v1",
        JSON.stringify({ photoIds, completedChapters, businesses })
      );
    } catch {
      // ignore
    }
  }, [photoIds, completedChapters, businesses]);

  useEffect(() => {
    try {
      const p = localStorage.getItem("moonpaati_painting_v1");
      if (p) setSavedPainting(p);
      const env = localStorage.getItem("moonpaati_phase9_v1");
      if (env) {
        const parsed = JSON.parse(env) as {
          quality?: QualityTier;
          timeMode?: TimeOfDayMode;
          weather?: WeatherMode;
          vehicleStyle?: VehicleStyle;
        };
        if (parsed.quality) setQuality(parsed.quality);
        if (parsed.timeMode) setTimeMode(parsed.timeMode);
        if (parsed.weather) setWeather(parsed.weather);
        if (parsed.vehicleStyle) setVehicleStyle(parsed.vehicleStyle);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "moonpaati_phase9_v1",
        JSON.stringify({ quality, timeMode, weather, vehicleStyle })
      );
    } catch {
      // ignore
    }
  }, [quality, timeMode, weather, vehicleStyle]);

  // Persist Phase 7 progression (reputation, restaurant upgrades, bot mode)
  useEffect(() => {
    try {
      const raw = localStorage.getItem("moonpaati_phase7_v1");
      if (raw) {
        const p = JSON.parse(raw) as { reputation?: number; ownedUpgrades?: string[]; botMode?: "patrol" | "follow" };
        if (typeof p.reputation === "number") setReputation(p.reputation);
        if (Array.isArray(p.ownedUpgrades)) setOwnedUpgrades(p.ownedUpgrades);
        if (p.botMode === "patrol" || p.botMode === "follow") setBotMode(p.botMode);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "moonpaati_phase7_v1",
        JSON.stringify({ reputation, ownedUpgrades, botMode })
      );
    } catch {
      // ignore
    }
  }, [reputation, ownedUpgrades, botMode]);

  // Dynamic Lunar Events Director countdown + auto-completion on reaching event waypoint
  useEffect(() => {
    if (!activeEvent) return;
    const id = window.setInterval(() => {
      const rem = Math.max(0, Math.ceil((activeEvent.endsAt - Date.now()) / 1000));
      setEventTimeLeft(rem);
      if (rem <= 0) {
        showToast(`Event ended: ${activeEvent.def.title}`);
        setActiveEvent(null);
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [activeEvent, showToast]);

  useEffect(() => {
    if (!activeEvent) return;
    const d = Math.hypot(playerPos.x - activeEvent.def.waypoint[0], playerPos.z - activeEvent.def.waypoint[2]);
    if (d <= 22) {
      playSfx("success");
      setSessionXp((x) => x + activeEvent.def.rewardXp);
      setEarnedCoins((c) => c + activeEvent.def.rewardCoins);
      setReputation((r) => r + 15);
      showToast(`${activeEvent.def.emoji} Event Completed: ${activeEvent.def.title}! +${activeEvent.def.rewardCoins} 🪙`);
      setActiveEvent(null);
    }
  }, [activeEvent, playerPos.x, playerPos.z, showToast]);

  // Infinite Mission arrival auto-completion (visit / deliver)
  useEffect(() => {
    if (!activeInfMission) return;
    if (activeInfMission.objectiveType === "visit" || activeInfMission.objectiveType === "deliver") {
      const d = Math.hypot(playerPos.x - activeInfMission.destination[0], playerPos.z - activeInfMission.destination[2]);
      if (d <= 48) {
        playSfx("success");
        setSessionXp((x) => x + activeInfMission.rewardXp);
        setEarnedCoins((c) => c + activeInfMission.rewardCoins);
        setReputation((r) => r + 10);
        showToast(`✅ Quest Complete: ${activeInfMission.title}! +${activeInfMission.rewardXp} XP • +${activeInfMission.rewardCoins} 🪙`);
        setActiveInfMission(null);
        setCustomWaypoint(null);
        setCustomWaypointLabel("");
      }
    }
  }, [activeInfMission, playerPos.x, playerPos.z, showToast]);

  // Active timed food delivery countdown & arrival auto-complete
  useEffect(() => {
    if (!activeDelivery) return;
    const id = window.setInterval(() => {
      const rem = Math.max(0, Math.ceil((activeDelivery.deadline - Date.now()) / 1000));
      setDeliveryTimeLeft(rem);
      if (rem <= 0) {
        playSfx("error");
        showToast(`⏰ Delivery expired for ${activeDelivery.contract.district}! Try again!`);
        setActiveDelivery(null);
        setCustomWaypoint(null);
        setCustomWaypointLabel("");
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [activeDelivery, showToast]);

  useEffect(() => {
    if (!activeDelivery) return;
    const d = Math.hypot(
      playerPos.x - activeDelivery.contract.destination[0],
      playerPos.z - activeDelivery.contract.destination[2]
    );
    if (d <= 48) {
      const bonus = deliveryTimeLeft > 30 ? 1.25 : 1.0;
      const xp = Math.round(activeDelivery.contract.rewardXp * bonus * activeAbility.cookRewardMult);
      const coins = Math.round(activeDelivery.contract.rewardCoins * bonus * activeAbility.coinBonusMult);
      playSfx("success");
      setSessionXp((x) => x + xp);
      setEarnedCoins((c) => c + coins);
      showToast(
        `🎉 Delivered HOT to ${activeDelivery.contract.customer}! +${xp} XP • +${coins} 🪙`
      );
      setActiveDelivery(null);
      setCustomWaypoint(null);
      setCustomWaypointLabel("");
    }
  }, [activeDelivery, playerPos.x, playerPos.z, deliveryTimeLeft, activeAbility, showToast]);

  // Build unified inventory map (DB if logged in, local state if guest/static)
  const invMap: Record<string, number> = { ...guestInventory };
  if (user?.inventory) {
    for (const item of user.inventory) {
      invMap[item.itemId] = Math.max(invMap[item.itemId] ?? 0, item.quantity);
    }
  }

  // Compute current active mission objective & 3D waypoint
  const hasRice = (invMap["starlight_rice"] ?? 0) >= 1;
  const hasCurry = (invMap["moon_curry_leaves"] ?? 0) >= 1;
  const hasOnion = (invMap["crater_onion"] ?? 0) >= 1;
  const allCollected = hasRice && hasCurry && hasOnion;

  const activeWaypoint = useMemo<[number, number, number] | null>(() => {
    if (!hasRice) return WORLD_INTERACTABLES.find((t) => t.itemId === "starlight_rice")!.position;
    if (!hasCurry) return WORLD_INTERACTABLES.find((t) => t.itemId === "moon_curry_leaves")!.position;
    if (!hasOnion) return WORLD_INTERACTABLES.find((t) => t.itemId === "crater_onion")!.position;
    if (!missionCooked) return [1.8, 0, -7.2];
    return [0, 0, -6.5];
  }, [hasRice, hasCurry, hasOnion, missionCooked]);

  // Keyboard shortcuts: M (map), Q (inventory slot), Esc (pause)
  useEffect(() => {
    if (!gameStarted) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();
      if (k === "m") setMapExpanded((v) => !v);
      if (k === "q") setPantryOpen((o) => !o);
      if (k === "v") setActiveVehicle("none");
      // R / PageUp = Float Up, G / PageDown = Float Down (keeps F 100% dedicated to shooting/stun!)
      if (k === "r" || e.key === "PageUp") {
        setFloatAltitude((a) => Math.min(120, Number((a + 6).toFixed(1))));
      }
      if (k === "g" || e.key === "PageDown") {
        setFloatAltitude((a) => Math.max(0, Number((a - 6).toFixed(1))));
      }
      if (e.key === "Escape") setPaused((p) => !p);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gameStarted]);

  // Connect to authoritative game server for Duo Co-op
  const connectWs = useCallback(
    (action: "create" | "join", code?: string) => {
      setWsError("");
      const url = process.env.NEXT_PUBLIC_GAME_SERVER_URL || "ws://localhost:4001";
      const ws = new WebSocket(url);
      wsRef.current = ws;
      const playerId = user?.id || `guest_${Math.random().toString(36).slice(2, 8)}`;

      ws.onopen = () => {
        if (action === "create") {
          ws.send(JSON.stringify({ type: "create_room", playerId, displayName, customization }));
        } else {
          ws.send(
            JSON.stringify({
              type: "join_room",
              roomCode: code || roomCodeInput,
              playerId,
              displayName,
              customization,
            })
          );
        }
      };

      ws.onmessage = (ev) => {
        const msg = JSON.parse(ev.data) as ServerToClientMessage;
        if (msg.type === "room_joined") {
          setActiveRoomCode(msg.roomCode);
          setWorldState(msg.world);
          setRemotePlayers(msg.players.filter((p) => p.playerId !== playerId));
          setMode("duo");
          setGameStarted(true);
          showToast(`Joined Duo Room ${msg.roomCode}!`);
        } else if (msg.type === "player_joined") {
          setRemotePlayers((prev) => [...prev.filter((p) => p.playerId !== msg.player.playerId), msg.player]);
          showToast(`${msg.player.displayName} landed in Sector 7!`);
        } else if (msg.type === "player_left") {
          setRemotePlayers((prev) => prev.filter((p) => p.playerId !== msg.playerId));
        } else if (msg.type === "player_state") {
          setRemotePlayers((prev) => {
            const idx = prev.findIndex((p) => p.playerId === msg.player.playerId);
            if (idx === -1) return [...prev, msg.player];
            const next = [...prev];
            next[idx] = msg.player;
            return next;
          });
        } else if (msg.type === "world_state") {
          setWorldState(msg.world);
          if (msg.eventText) showToast(msg.eventText);
        } else if (msg.type === "chat_broadcast") {
          setChatMessages((prev) => [...prev.slice(-18), { id: msg.id, senderName: msg.senderName, text: msg.text }]);
        } else if (msg.type === "duo_mission_result") {
          playSfx(msg.success ? "success" : "error");
          showToast(msg.message);
        } else if (msg.type === "error") {
          setWsError(msg.message);
          showToast(msg.message);
        }
      };

      ws.onerror = () => {
        setWsError("Could not reach multiplayer server (ws://localhost:4001). Start it with `npm run dev:server`.");
      };
    },
    [customization, displayName, roomCodeInput, showToast, user]
  );

  useEffect(() => {
    return () => {
      wsRef.current?.close();
    };
  }, []);

  const lastPosRef = useRef<Vector3Tuple>({ x: 0, y: 0, z: 2 });
  const lastRotRef = useRef(Math.PI);
  const handlePlayerMoveSync = useCallback(
    (position: Vector3Tuple, rotationY: number, animation: AnimationState) => {
      const moved =
        Math.abs(position.x - lastPosRef.current.x) > 0.12 ||
        Math.abs(position.y - lastPosRef.current.y) > 0.12 ||
        Math.abs(position.z - lastPosRef.current.z) > 0.12;
      const turned = Math.abs(rotationY - lastRotRef.current) > 0.06;
      if (moved) {
        lastPosRef.current = position;
        setPlayerPos(position);
      }
      if (turned) {
        lastRotRef.current = rotationY;
        setPlayerRotY(rotationY);
      }
      if (wsRef.current?.readyState === WebSocket.OPEN && activeRoomCode) {
        wsRef.current.send(JSON.stringify({ type: "player_update", position, rotationY, animation }));
      }
    },
    [activeRoomCode]
  );

  const handlePlayerDamage = useCallback(
    (amount: number) => {
      playSfx("error");
      setDamageFlash(true);
      setTimeout(() => setDamageFlash(false), 260);
      setCombo(0);
      setPlayerHp((hp) => {
        const next = Math.max(0, hp - amount);
        if (next === 0) {
          showToast("Suit shield depleted! Paati revived you with hot Rasam!");
          return 100;
        }
        return next;
      });
    },
    [showToast]
  );

  const handleCombatHit = useCallback((damage: number, crit: boolean) => {
    setHitMarker(crit ? "crit" : "hit");
    setCombo((c) => c + 1);
    setEarnedCoins((c) => c + (crit ? 8 : 4));
    setTimeout(() => setHitMarker("none"), 220);
  }, []);

  const handleCoinCollected = useCallback(
    (coinId: string) => {
      playSfx("collect");
      setCollectedCoinIds((prev) => (prev.includes(coinId) ? prev : [...prev, coinId]));
      setEarnedCoins((c) => c + 10);
      showToast("🪙 +10 Lunar Coins!");
    },
    [showToast]
  );

  const handleStarGatePassed = useCallback(
    (_gateId: number, totalPassed: number) => {
      playSfx("success");
      setStarGatesCleared(totalPassed);
      if (totalPassed === 4) {
        setEarnedCoins((c) => c + 115);
        showToast("★ ALL 4 STAR GATES CLEARED! +115 BONUS COINS & TURBO BOOST!");
      } else {
        setEarnedCoins((c) => c + 15);
        showToast(`★ Star Gate ${totalPassed}/4 Cleared! +15 Coins & Turbo Boost!`);
      }
    },
    [showToast]
  );

  const handleEnemyDefeated = useCallback(
    (alien: AlienEnemyState) => {
      playSfx("success");
      setEliminations((e) => e + 1);
      setEarnedCoins((c) => c + 25);
      setPlayerHp((h) => Math.min(100, h + 15));
      showToast(`Eliminated ${alien.name}! +25 Coins • +15 HP • +30 XP`);
      if (alien.dropsItemId) {
        setGuestInventory((prev) => ({
          ...prev,
          [alien.dropsItemId!]: (prev[alien.dropsItemId!] ?? 0) + 1,
        }));
      }
    },
    [showToast]
  );

  const triggerStun = useCallback(() => {
    if (playerEnergy < 15) {
      showToast("Recharging Stun Blaster...");
      return;
    }
    playSfx("jump");
    setPlayerEnergy((e) => Math.max(0, e - 15));
    setStunSeq((s) => s + 1);
  }, [playerEnergy, showToast]);

  useEffect(() => {
    const id = setInterval(() => {
      setPlayerEnergy((e) => Math.min(100, e + 5));
    }, 600);
    return () => clearInterval(id);
  }, []);

  const handleInteract = useCallback(
    async (target: InteractableTarget) => {
      if (target.kind === "paati") {
        playSfx("click");
        if (allCollected && !missionCooked) {
          showToast("Paati: 'Dei, ellaa ingredients-um kondu vandhutiya? Ippo dosa super-a varanum!'");
        }
        setDialogueIdx((prev) => (prev === null ? 0 : (prev + 1) % THUNGLISH_DIALOGUE.length));
        return;
      }
      if (target.kind === "stove") {
        playSfx("click");
        setShowCookingModal(true);
        return;
      }
      if (target.kind === "irrigation") {
        playSfx("click");
        setShowGreenhouseModal(true);
        return;
      }
      if (target.kind === "oxygen") {
        playSfx("click");
        setShowCircuitModal(true);
        return;
      }
      if (target.kind === "vehicle_bike") {
        if (starGatesCleared >= 1 || eliminations >= 1) {
          playSfx("success");
          setActiveVehicle("bike");
          showToast("Hover Space Bike Engaged! Press V to dismount.");
        } else {
          playSfx("error");
          showToast("Unlock Challenge: Clear 1 Star Gate OR stun 1 Alien to ride the Hover Bike!");
        }
        return;
      }
      if (target.kind === "vehicle_car") {
        if (starGatesCleared >= 2 || missionCooked || Object.values(invMap).reduce((s, n) => s + n, 0) >= 4) {
          playSfx("success");
          setActiveVehicle("car");
          showToast("Lunar Rover Car Engaged! Press V to exit.");
        } else {
          playSfx("error");
          showToast("Unlock Challenge: Clear 2 Star Gates OR cook with Paati (or collect 4 items)!");
        }
        return;
      }
      if (target.kind === "vehicle_scooter") {
        playSfx("success");
        setActiveVehicle("scooter");
        showToast("🛵 Express Delivery Scooter Engaged! Press V to dismount.");
        return;
      }
      if (target.kind === "npc" && target.npcId) {
        const npc = LIVING_NPCS.find((n) => n.id === target.npcId);
        if (npc) {
          playSfx("collect");
          const hasReq = npc.requestItemId && (guestInventory[npc.requestItemId] ?? 0) >= 1;
          if (hasReq && npc.requestItemId) {
            setGuestInventory((prev) => ({
              ...prev,
              [npc.requestItemId!]: Math.max(0, (prev[npc.requestItemId!] ?? 1) - 1),
            }));
            setEarnedCoins((c) => c + npc.rewardCoins);
            setSessionXp((x) => x + npc.rewardXp);
            setReputation((r) => r + 8);
            showToast(`${npc.emoji} ${npc.name}: Thank you! +${npc.rewardCoins} 🪙 • +${npc.rewardXp} XP`);
            setNpcTalkToast({ name: npc.name, role: npc.roleLabel, text: "Delicious! You just made my lunar shift 10× better!", color: npc.color });
          } else {
            setNpcTalkToast({
              name: npc.name,
              role: npc.roleLabel,
              text: npc.requestItemId
                ? `${npc.greeting} (Bring 1× ${npc.requestItemId.replace(/_/g, " ")} for +${npc.rewardCoins} 🪙!)`
                : npc.greeting,
              color: npc.color,
            });
          }
          setTimeout(() => setNpcTalkToast(null), 5000);
        }
        return;
      }
      if (target.kind === "shop") {
        playSfx("success");
        if (target.id === "shop_moonbrew") {
          setPlayerEnergy((e) => Math.min(100, e + 35));
          showToast("MoonBrew: Fresh Lunar Filter Coffee! +35 Stun Energy!");
        } else if (target.id === "shop_orbittech") {
          setPlayerEnergy(100);
          showToast("OrbitTech: Blaster Core Overcharged! 100% Energy!");
        } else if (target.id === "shop_lunarpharma") {
          setPlayerHp((h) => Math.min(100, h + 30));
          showToast("LunarPharma: Space Tonic applied! +30 Suit Health!");
        } else {
          showToast("LunarMart: Fresh Dosa Spices & Pantry stocked nearby!");
        }
        return;
      }
      if (target.kind === "ingredient" && target.itemId) {
        playSfx("collect");
        setCollectedNodeIds((prev) => (prev.includes(target.id) ? prev : [...prev, target.id]));
        setNearTarget(null);
        const doubleHarvest = Math.random() < activeAbility.gatherDoubleChance;
        const gainedQty = doubleHarvest ? 2 : 1;
        setGuestInventory((prev) => ({
          ...prev,
          [target.itemId!]: (prev[target.itemId!] ?? 0) + gainedQty,
        }));
        setSessionXp((x) => x + (doubleHarvest ? 24 : 12));
        const itemName = INGREDIENT_CATALOG[target.itemId]?.name ?? target.itemId;
        showToast(
          doubleHarvest
            ? `${activeAbility.emoji} BONUS ×2! Collected 2× ${itemName}!`
            : `Collected ${itemName}!`
        );

        if (user) {
          await fetch("/api/game/collect", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ itemId: target.itemId, amount: gainedQty }),
          }).catch(() => { });
          queryClient.invalidateQueries({ queryKey: ["auth-me"] });
        }
      }
    },
    [activeAbility, activeRoomCode, allCollected, missionCooked, queryClient, showToast, user]
  );

  async function handleCookRecipe(recipeId: string) {
    const recipe = RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;
    const check = canCookRecipe(recipe, invMap);
    if (!check.ok) {
      playSfx("error");
      showToast(`Missing: ${check.missing.join(", ")}`);
      return;
    }

    playSfx("cook");
    setTimeout(() => playSfx("success"), 300);

    if (user) {
      const res = await fetch("/api/game/cook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipeId }),
      }).catch(() => null);
      if (res?.ok && recipeId === "lunar_masala_dosa") {
        await fetch("/api/game/mission", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ missionId: "mission_01_first_dosa" }),
        }).catch(() => { });
      }
      queryClient.invalidateQueries({ queryKey: ["auth-me"] });
    }

    setMissionCooked(true);
    showToast(`Cooked ${recipe.name}! Mission Complete! +${recipe.rewardXp} XP`);
    setShowCookingModal(false);
  }

  const inventoryBarItems = [
    { id: "starlight_rice", label: "Rice", icon: "🌾" },
    { id: "moon_curry_leaves", label: "Curry", icon: "🌿" },
    { id: "crater_onion", label: "Onion", icon: "🧅" },
    { id: "crater_tomato", label: "Tomato", icon: "🍅" },
    { id: "health_kit", label: "Heal", icon: "🩹" },
  ];

  if (!gameStarted) {
    return (
      <main className="min-h-screen bg-black text-white pt-16 pb-16 px-4 sm:px-8 flex items-center justify-center relative overflow-hidden">
        {/* Vibrant purple hyperspace warp backdrop matching homepage */}
        <div aria-hidden="true" className="absolute inset-0 z-0">
          <PurpleWarpCanvas intensity={0.62} />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black/85"
        />

        <div className="relative z-10 max-w-5xl w-full dxm-static-card shiny-top p-6 sm:p-10 space-y-7 shadow-[0_28px_80px_rgba(118,42,255,0.18)]">
          {/* Top Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#479ff8] animate-pulse shadow-[0_0_10px_#479ff8]" />
                <p className="uppercase tracking-[0.18em] text-[11px] font-semibold text-[#b2d8f1]">
                  Sector 7 Airlock • Mission Briefing
                </p>
              </div>
              <h1 className="dxm-h1 text-3xl sm:text-5xl text-gr-1 mt-1.5">
                Moon Paati — Solo Adventure
              </h1>
            </div>
            <Link
              href="/"
              className="dxm-btn-secondary h-11 px-5 text-xs uppercase tracking-[0.06em]"
            >
              <span>← Back to Home</span>
            </Link>
          </div>

          {!meLoading && !user && (
            <div className="px-4 py-3 rounded-2xl bg-white/5 border border-white/15 text-xs sm:text-sm font-medium text-[#bfbccd] flex flex-wrap items-center justify-between gap-3">
              <span>Playing as Guest. Sign in to save XP, Lunar Coins, and cooked dishes!</span>
              <Link href="/login" className="text-[#e7b4f6] text-xs font-semibold uppercase tracking-[0.06em] hover:text-white transition-colors">
                Login / Register →
              </Link>
            </div>
          )}

          {wsError && (
            <div className="p-3 rounded-xl bg-[#f23041]/15 border border-[#f23041]/50 text-xs font-medium text-[#ffb4bc]">
              {wsError}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Featured Solo Adventure Card (8 cols) */}
            <div className="lg:col-span-8 dxm-shiny-border">
              <div className="dxm-shiny-inner p-6 sm:p-7 space-y-5 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-5 h-5 text-[#e7b4f6]" />
                      <h2 className="text-2xl sm:text-3xl font-bold uppercase italic tracking-tight text-gr-2">
                        Solo Adventure
                      </h2>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-gradient-to-r from-[#3b82f6]/25 to-[#762aff]/35 border border-[#762aff]/60 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#e7b4f6]">
                      LIVE • 3D WORLD
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-[#bfbccd] leading-relaxed">
                    Explore the 2400m × 2400m lunar universe with 30+ cities, Lunar Atlas minimap,
                    greenhouse irrigation, oxygen relay puzzles, alien patrols, and Special Dosa
                    cooking with Paati.
                  </p>

                  {/* Specialist Hero Selection */}
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55 mb-2.5">
                      Select Your Astronaut Specialist
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setHeroChoice("rex")}
                        className={`text-left p-4 rounded-2xl border transition-all flex items-center gap-3 cursor-pointer sm:col-span-2 ${
                          heroChoice === "rex"
                            ? "border-[#38bdf8] bg-gradient-to-br from-[#38bdf8]/25 to-[#762aff]/25 shadow-[0_0_24px_rgba(56,189,248,0.28)]"
                            : "border-white/10 bg-white/5 hover:border-white/30"
                        }`}
                      >
                        <img
                          src={getAssetPath("/images/crew/arjun.png")}
                          alt="Astronaut Rex"
                          className="w-12 h-14 rounded-xl object-contain bg-[#080e1d] border border-[#38bdf8]/40 shrink-0 p-0.5"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1">
                            <span className="text-sm font-bold uppercase text-white">
                              🧑‍🚀 Rex (Main Protagonist)
                            </span>
                            <span className="shrink-0 whitespace-nowrap px-2 py-0.5 rounded-full bg-[#38bdf8]/25 border border-[#38bdf8]/60 text-[9px] font-semibold text-[#bae6fd]">
                              LEAD ASTRONAUT
                            </span>
                          </div>
                          <p className="text-[11px] text-[#bfbccd]">
                            Wildarion Spaces Lead • Earth-to-Moon hero (+35% Stun, +20% Harvest, +15% Coins).
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setHeroChoice("arjun")}
                        className={`text-left p-4 rounded-2xl border transition-all flex items-center gap-3 cursor-pointer ${
                          heroChoice === "arjun"
                            ? "border-[#479ff8] bg-gradient-to-br from-[#3b82f6]/25 to-[#762aff]/20 shadow-[0_0_24px_rgba(71,159,248,0.22)]"
                            : "border-white/10 bg-white/5 hover:border-white/30"
                        }`}
                      >
                        <img
                          src={getAssetPath("/images/crew/arjun.png")}
                          alt="Astronaut Arjun"
                          className="w-12 h-14 rounded-xl object-contain bg-[#080e1d] border border-white/15 shrink-0 p-0.5"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-sm font-bold uppercase text-white">
                              👨‍🚀 Arjun
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-[#479ff8]/20 border border-[#479ff8]/50 text-[9px] font-semibold text-[#b2d8f1]">
                              STRIKER
                            </span>
                          </div>
                          <p className="text-[11px] text-[#bfbccd]">
                            MMU EVA Suit • Stun blaster &amp; crater recon specialist.
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setHeroChoice("ananya")}
                        className={`text-left p-4 rounded-2xl border transition-all flex items-center gap-3 cursor-pointer ${
                          heroChoice === "ananya"
                            ? "border-[#dcb44b] bg-gradient-to-br from-[#dcb44b]/20 to-[#762aff]/20 shadow-[0_0_24px_rgba(220,180,75,0.2)]"
                            : "border-white/10 bg-white/5 hover:border-white/30"
                        }`}
                      >
                        <img
                          src={getAssetPath("/images/crew/ananya.png")}
                          alt="Astronaut Ananya"
                          className="w-12 h-14 rounded-xl object-contain bg-[#080e1d] border border-white/15 shrink-0 p-0.5"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-sm font-bold uppercase text-white">
                              👩‍🚀 Ananya
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-[#f23041]/20 border border-[#f23041]/50 text-[9px] font-semibold text-[#ffb4bc]">
                              SCOUT
                            </span>
                          </div>
                          <p className="text-[11px] text-[#bfbccd]">
                            Crimson-Gold EVA Suit • {CHARACTER_ABILITIES[1].perkLabel}.
                          </p>
                        </div>
                      </button>
                    </div>

                    {/* Full Crew Ability Selector (All 7 Characters) */}
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {CHARACTER_ABILITIES.filter((a) => a.id !== "rex" && a.id !== "arjun" && a.id !== "ananya").map((char) => (
                        <button
                          key={char.id}
                          type="button"
                          onClick={() => setHeroChoice(char.id)}
                          className={`px-3 py-1.5 rounded-full border text-[10px] font-semibold uppercase flex items-center gap-1.5 transition-all cursor-pointer ${
                            heroChoice === char.id
                              ? "border-[#e7b4f6] bg-gradient-to-r from-[#3b82f6]/40 to-[#762aff]/45 text-white"
                              : "border-white/15 bg-white/5 text-[#bfbccd] hover:border-white/35 hover:text-white"
                          }`}
                          title={char.personality}
                        >
                          <span>{char.emoji}</span>
                          <span>{char.name}</span>
                          <span className="hidden sm:inline text-[9px] text-[#b2d8f1]">({char.perkLabel})</span>
                        </button>
                      ))}
                    </div>
                    <p className="text-[11px] text-[#bfbccd] mt-2.5">
                      Active Perk:{" "}
                      <span className="font-semibold text-[#e7b4f6]">
                        {activeAbility.emoji} {activeAbility.name}
                      </span>{" "}
                      — {activeAbility.perkLabel} • {activeAbility.personality}
                    </p>
                  </div>

                  {/* 4 Lunar Zones Briefing Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    {[
                      { name: "Paati's Kitchen", color: "#dcb44b", task: "Cook Feast" },
                      { name: "Greenhouse", color: "#479ff8", task: "Irrigate & Harvest" },
                      { name: "Research Station", color: "#0095bc", task: "Repair Airlock" },
                      { name: "Crater Zone", color: "#f23041", task: "Stun Aliens" },
                    ].map((z) => (
                      <div
                        key={z.name}
                        className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5"
                      >
                        <p
                          className="text-[10px] font-bold uppercase truncate"
                          style={{ color: z.color }}
                        >
                          {z.name}
                        </p>
                        <p className="text-[10px] text-[#bfbccd] mt-0.5">{z.task}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("solo");
                      setGameStarted(true);
                    }}
                    className="dxm-btn-primary w-full h-12 text-sm uppercase tracking-[0.08em] cursor-pointer"
                  >
                    <span>Start Solo Adventure 🚀</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Duo Co-op Coming Soon Card (4 cols) */}
            <div className="lg:col-span-4 dxm-shiny-border">
              <div className="dxm-shiny-inner p-6 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Users className="w-7 h-7 text-[#e7b4f6]" />
                    <span className="px-2.5 py-0.5 rounded-full bg-[#762aff]/30 border border-[#762aff]/60 text-[10px] font-semibold uppercase text-[#e7b4f6]">
                      Coming Soon
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold uppercase italic text-gr-3">
                    Duo Co-op Room
                  </h2>
                  <p className="text-xs text-[#bfbccd] leading-relaxed">
                    Two-player synchronized WebSocket co-op rooms (`MP-XXXXXX`) will unlock in the
                    next multiplayer milestone. Focus on Solo Adventure for now!
                  </p>
                  <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 text-[11px] text-[#bfbccd] space-y-1.5">
                    <p>• Shared Kitchen &amp; Greenhouse Sync</p>
                    <p>• Dual Stun Blaster Combos</p>
                    <p>• Team Chef Leaderboard</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled
                  className="w-full py-3 rounded-full bg-white/5 text-white/45 border border-white/15 uppercase font-semibold tracking-[0.08em] text-xs cursor-not-allowed"
                >
                  Duo Co-op — Coming Soon
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#050811] select-none">
      {/* 3D R3F GAME CANVAS */}
      <PlayCanvasWrapper
        customization={customization}
        displayName={effectiveDisplayName}
        remotePlayers={remotePlayers}
        worldState={worldState}
        aliens={aliens}
        activeWaypoint={customWaypoint ?? activeWaypoint}
        touchMove={touchMove}
        touchJump={touchJump}
        touchSprint={touchSprint}
        stunTriggerSeq={stunSeq}
        cameraZoom={cameraZoom}
        onCameraZoomChange={handleCameraZoomChange}
        onAliensUpdate={setAliens}
        onPlayerDamage={handlePlayerDamage}
        onNearTargetChange={setNearTarget}
        onInteract={handleInteract}
        onPlayerMoveSync={handlePlayerMoveSync}
        activeVehicle={activeVehicle}
        botMode={botMode}
        astronautSpeedMult={hudSettings.astronautSpeed}
        botSpeedMult={hudSettings.botSpeed}
        floatAltitude={floatAltitude}
        activePet={activePet}
        homeStyleId={homeStyleId}
        wallColor={wallColor}
        furniture={furniture}
        expeditions={expeditions}
        openedChestIds={openedChestIds}
        paintingUrl={savedPainting}
        playerEmote={playerEmote}
        quality={quality}
        timeMode={timeMode}
        weather={weather}
        vehicleStyle={vehicleStyle}
        onEnemyDefeated={handleEnemyDefeated}
        onCombatHit={handleCombatHit}
        onStarGatePassed={handleStarGatePassed}
        bikeUnlocked={starGatesCleared >= 1 || eliminations >= 1}
        carUnlocked={starGatesCleared >= 2 || missionCooked || Object.values(invMap).reduce((s, n) => s + n, 0) >= 4}
        collectedNodeIds={collectedNodeIds}
        collectedCoinIds={collectedCoinIds}
        onCoinCollected={handleCoinCollected}
        teleportTarget={teleportTarget}
        activeChallengePos={activeChallenge100?.pos ?? null}
        builtBaseModules={builtBaseModules}
        dustStorm={moonBatch7.dustStorm}
        meteorShowerActive={moonBatch8.meteorShowerActive}
        alignedTowerIds={moonBatch9.alignedTowerIds}
        triangulatedSignalIds={moonBatch9.triangulatedSignalIds}
        facilityLevels={moonBatch10.facilityLevels}
        solvedChamberIds={moonBatch10.solvedChamberIds}
        pacifiedTerritoryIds={moonBatch11.pacifiedTerritoryIds}
        bossStage={moonBatch11.bossStage}
        bossDefeated={moonBatch11.bossDefeated}
        scannedTrackIds={moonBatch11.scannedTrackIds}
        neutralizedPatrolIds={moonBatch12.neutralizedPatrolIds}
        revealedCamoIds={moonBatch12.revealedCamoIds}
        reinforcedDefenseIds={moonBatch12.reinforcedDefenseIds}
        rescuedResearcherIds={moonBatch12.rescuedResearcherIds}
        invasionActive={moonBatch12.invasionActive}
        investigatedNestIds={moonBatch13.investigatedNestIds}
        decodedGlyphIds={moonBatch13.decodedGlyphIds}
        collectedTechIds={moonBatch13.collectedTechIds}
        enemyAwareness={moonBatch13.enemyAwareness}
        triggeredHazardIds={moonBatch14.triggeredHazardIds}
        clearedZeroGIds={moonBatch14.clearedZeroGIds}
        defenceCompleted={moonBatch14.defenceCompleted}
        legendaryBossDefeated={moonBatch14.legendaryBossDefeated}
        capturedSpecimenIds={moonBatch15.capturedSpecimenIds}
        completedO2MissionIds={moonBatch15.completedO2MissionIds}
        ecosystemState={moonBatch15.ecosystemState}
        completedTrainingCount={moonBatch16.completedTrainingIds.length}
        loshStage={moonBatch17.loshStage}
        discoveredClueCount={moonBatch17.discoveredMysteryClueIds.length}
        recoveredAstronautIds={moonBatch18.recoveredAstronautIds}
        multiRegionCompletedCount={moonBatch18.completedMultiRegionIds.length}
        expeditionComplete={moonBatch19.expeditionComplete}
        legendaryCount={moonBatch19.completedLegendaryIds.length}
        postCampaignCount={moonBatch20.completedPostCampaignIds.length}
        activeSpeakerId={moonBatch21.activeSpeakerId}
        lipSyncActive={moonBatch22.lipSyncActive}
        exertionLevel={moonBatch22.exertionLevel}
        activeBroadcastId={moonBatch23.activeBroadcastId}
        activeCompanionId={moonBatch24.activeCompanionId}
        lastAlienAudioId={moonBatch25.lastAlienAudioId}
        activeGroundVehicleId={moonBatch26.activeVehicleId}
        hoverAltitudeM={moonBatch27.hoverAltitudeM}
        droneDeployed={moonBatch28.droneDeployed}
        personalInFlight={moonBatch28.personalInFlight}
        hullIntegrityPct={moonBatch29.hullIntegrityPct}
        flightStageIndex={moonBatch29.flightStageIndex}
        paintHex={moonBatch30.paintHex}
        underglowHex={moonBatch30.underglowHex}
        hqExpandedCount={moonBatch31.expandedHqIds.length}
        labUpgradeCount={moonBatch31.installedLabIds.length}
        quartersThemeHex={moonBatch31.quartersThemeHex}
        assembledCount={moonBatch31.assembledProjectIds.length}
        extractorActiveCount={moonBatch32.activeExtractorIds.length}
        unlockedTechCount={moonBatch32.unlockedTechIds.length}
        completedExperimentCount={moonBatch32.completedExperimentIds.length}
        suitTrimHex={moonBatch33.suitTrimHex}
        habitatCount={moonBatch33.constructedHabitatIds.length}
        oxygenDistributionActive={moonBatch33.oxygenDistributionActive}
        batteryKwh={moonBatch34.batteryKwh}
        harvestedFoodUnits={moonBatch34.harvestedFoodUnits}
        engineUpgradeCount={moonBatch35.installedEngineIds.length}
        securityActiveCount={moonBatch35.activeSecurityIds.length}
        curatedExhibitCount={moonBatch35.curatedExhibitIds.length}
        unlockedMilestoneCount={moonBatch35.unlockedMilestoneIds.length}
        expeditionCount={moonBatch36.launchedExpeditionIds.length}
        bossEngagedCount={moonBatch36.engagedBossIds.length}
        scienceEventCount={moonBatch36.completedScienceEventIds.length}
        roverRacesRecorded={Object.keys(moonBatch37.roverBestTimes).length}
        photoCount={moonBatch37.photos.length}
        pinnedEvidenceCount={moonBatch37.pinnedEvidenceIds.length}
        coopBuildStagesTotal={Object.values(moonBatch38.coopBuildStages).reduce((a, b) => a + b, 0)}
        speedrunClearedCount={Object.keys(moonBatch38.speedrunBestTimes).length}
        profileEmblemHex={moonBatch39.profileEmblemHex}
        unlockedBadgeCount={moonBatch39.unlockedBadgeIds.length}
        seasonalReplayedCount={moonBatch39.replayedSeasonalIds.length}
        solvedPuzzleCount={moonBatch40.solvedPuzzleIds.length}
        spectatorActive={moonBatch40.activeSpectatorCamId !== null}
        weatherId={moonBatch41.weatherId}
        rainWetness={moonBatch41.rainWetness}
        fogEnabled={moonBatch41.fogEnabled}
        iblIntensity={moonBatch41.iblIntensity}
        daylightPhaseId={moonBatch41.daylightPhaseId}
        suspensionProfileId={moonBatch42.suspensionProfileId}
        footprintsEnabled={moonBatch42.footprintsEnabled}
        waterRippleCount={moonBatch42.waterRippleCount}
        windPresetId={moonBatch43.windPresetId}
        fracturedPropCount={moonBatch43.fracturedPropIds.length}
        lastImpulseMeters={moonBatch43.lastImpulseMeters}
        visorCoatingId={moonBatch44.visorCoatingId}
        suitIntegrityPct={moonBatch44.suitIntegrityPct}
        activeHoloScreen={moonBatch45.activeHoloScreen}
        holoStoryClueCount={moonBatch45.discoveredClueIds.length}
        masteryRank36={moonBatch46.unlockedMasteryRank}
        alienTechCount36={moonBatch46.unlockedAlienTechIds.length}
        decodedArchiveCount={moonBatch47.decodedArchiveIds.length}
        legendaryCraftStage={moonBatch47.legendaryCraftStage}
        survivalModeActive={moonBatch48.survivalModeActive}
        permadeathOptIn={moonBatch48.permadeathOptIn}
        activeQuarterlyCount={moonBatch48.activeQuarterlyIds.length}
        catalogedAlienCount={moonBatch49.catalogedAlienIds.length}
        curatedHallCount={moonBatch49.curatedHallIds.length}
        interplanetaryCount={moonBatch50.launchedInterplanetaryIds.length}
        universeSectorCount={moonBatch50.universeSectors.length}
        hostingEnv={moonBatch51.activeEnv}
        bundleCacheGeneration={moonBatch51.bundleCacheGeneration}
        ciGatesPassedCount={moonBatch52.passedCiGateIds.length}
        restoreDrillVerified={moonBatch52.restoreDrillVerified}
      />

      {/* ACTIVE VEHICLE EXIT & LIVE SPEEDOMETER PILL */}
      {activeVehicle !== "none" && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-4 py-2 rounded-full bg-[#070B14]/90 border-2 border-[#38BDF8] shadow-2xl backdrop-blur-md">
          <span className="font-display text-xs font-bold uppercase tracking-wider text-[#38BDF8]">
            {activeVehicle === "bike"
              ? "HOVER BIKE • 70 KM/H"
              : activeVehicle === "scooter"
                ? "DELIVERY SCOOTER • 62 KM/H"
                : activeVehicle === "drone"
                  ? "FLYING DRONE • SPACE CLIMB"
                  : "LUNAR ROVER • 56 KM/H"}
          </span>
          <button
            type="button"
            onClick={() => setActiveVehicle("none")}
            className="px-3 py-1 rounded-full bg-[#D91F40] hover:bg-[#A31730] text-white text-[10px] font-display font-bold uppercase"
          >
            Exit (V)
          </button>
        </div>
      )}

      {/* MOBILE-ONLY PORTRAIT -> LANDSCAPE ROTATION PROMPT */}
      {isMobilePortrait && (
        <div className="fixed inset-0 z-[80] bg-[#050811]/95 flex flex-col items-center justify-center p-6 text-center gap-5">
          <div className="w-16 h-10 rounded-lg border-4 border-[#FFD400] animate-bounce flex items-center justify-center">
            <span className="text-[10px] font-display font-bold text-[#FFD400]">PLAY</span>
          </div>
          <h2 className="font-display text-2xl font-bold uppercase text-[#FFD400]">
            Rotate Phone to Landscape
          </h2>
          <p className="text-sm text-white/80 max-w-xs">
            MOON PAATI 3D adventure plays in widescreen landscape mode on mobile phones for the
            best controls, aiming, and view!
          </p>
          <button
            type="button"
            onClick={enterLandscapeMode}
            className="px-6 py-3 rounded-full bg-[#FFD400] text-[#212121] font-display font-bold uppercase text-sm border-2 border-[#212121] shadow-xl active:scale-95"
          >
            Enter Landscape Mode
          </button>
        </div>
      )}

      {/* DAMAGE VIGNETTE FLASH (Free Fire / PUBG Combat Feedback) */}
      {damageFlash && (
        <div className="pointer-events-none fixed inset-0 z-20 border-[10px] border-[#EF4444]/70 shadow-[inset_0_0_90px_rgba(239,68,68,0.65)] transition-opacity" />
      )}

      {/* TACTICAL CENTER CROSSHAIR & HIT MARKER */}
      <div className="pointer-events-none fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex items-center justify-center">
        <div className="relative w-7 h-7">
          <span className="absolute left-1/2 top-0 -translate-x-1/2 w-[2px] h-2 bg-white/80 rounded-full" />
          <span className="absolute left-1/2 bottom-0 -translate-x-1/2 w-[2px] h-2 bg-white/80 rounded-full" />
          <span className="absolute top-1/2 left-0 -translate-y-1/2 h-[2px] w-2 bg-white/80 rounded-full" />
          <span className="absolute top-1/2 right-0 -translate-y-1/2 h-[2px] w-2 bg-white/80 rounded-full" />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-[#38BDF8]" />
          {hitMarker !== "none" && (
            <div
              className={`absolute inset-0 flex items-center justify-center text-lg font-black leading-none ${hitMarker === "crit" ? "text-[#FFD400] scale-125" : "text-[#EF4444]"
                }`}
            >
              ✕
            </div>
          )}
        </div>
      </div>

      {/* COMPACT SEQUENTIAL CHALLENGE TRACKER (manual travel only — does not overlap mobile joystick!) */}
      {activeChallenge100 && (
        <div className="pointer-events-auto fixed top-[172px] left-2 sm:top-auto sm:bottom-3 sm:left-3 z-20 max-w-[168px] sm:max-w-[230px] rounded-xl bg-[#060B16]/90 border border-[#FACC15]/45 px-2 py-1.5 sm:px-2.5 sm:py-2 backdrop-blur-md shadow-lg">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[8px] sm:text-[9px] font-extrabold uppercase tracking-wider text-[#FACC15] truncate">
              CH {activeChallenge100.number}/{LUNAR_100_CHALLENGES.length} • {activeChallenge100.type}
            </span>
            <span className="text-[8px] sm:text-[9px] font-mono text-white/75 shrink-0">
              {Math.round(
                Math.hypot(
                  playerPos.x - activeChallenge100.pos[0],
                  playerPos.z - activeChallenge100.pos[2]
                )
              )}m
            </span>
          </div>
          <div className="text-[9px] sm:text-[11px] font-bold text-white truncate mt-0.5">
            {activeChallenge100.title}
          </div>
          <div className="hidden sm:block text-[9px] text-white/65 line-clamp-1 mt-0.5">
            {activeChallenge100.goal}
          </div>
          <div className="flex items-center gap-1 mt-1">
            <button
              type="button"
              onClick={() => {
                setCustomWaypoint(activeChallenge100.pos);
                setCustomWaypointLabel(`CH #${activeChallenge100.number}`);
                showToast(`Pinned CH #${activeChallenge100.number} — travel manually to the gold beacon!`);
              }}
              className="flex-1 py-0.5 sm:py-1 rounded-full bg-[#FACC15] text-[#050811] text-[8px] sm:text-[9px] font-extrabold uppercase tracking-wider cursor-pointer hover:brightness-110"
            >
              Pin on Map
            </button>
          </div>
        </div>
      )}

      {/* TOP-LEFT: GTA-STYLE MINIMAP + PLAYER PORTRAIT / HP / ENERGY */}
      <div className="pointer-events-none fixed top-3 left-3 flex items-start gap-3 z-30">
        <Minimap
          playerPos={playerPos}
          playerRotY={playerRotY}
          aliens={aliens}
          activeWaypoint={customWaypoint ?? activeWaypoint}
          activeChallenge={
            activeChallenge100
              ? { number: activeChallenge100.number, title: activeChallenge100.title, pos: activeChallenge100.pos }
              : null
          }
          inventoryMap={invMap}
          collectedNodeIds={collectedNodeIds}
          collectedCoinIds={collectedCoinIds}
          sectorId={currentSector.id}
          exploredPct={Math.max(1, Math.round((discoveredSectors.length / 100) * 100))}
          expanded={mapExpanded}
          onToggleExpand={() => setMapExpanded((v) => !v)}
          onSelectWaypoint={(pos, label) => {
            setCustomWaypoint(pos);
            setCustomWaypointLabel(label || "Shop");
            if (pos && label) {
              showToast(`Minimap Waypoint set: ${label}`);
            }
          }}
        />

        <div className="pointer-events-auto hidden sm:flex items-center gap-3 bg-[#070B14]/85 border border-[#BDD6E6]/30 px-3.5 py-2 rounded-lg backdrop-blur-md">
          <div className="w-10 h-10 rounded-full border-2 border-[#38BDF8] bg-[#111726] flex items-center justify-center font-display font-bold text-[#DE8435]">
            {effectiveDisplayName[0]}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-display text-xs font-bold text-[#F4EFE6]">{effectiveDisplayName}</span>
              <span className="text-[11px] font-condensed text-[#DE8435]">
                Lv.{user?.level ?? calculateLevelFromXp(sessionXp)} • {sessionXp} XP
              </span>
            </div>
            <div className="w-32 h-2 bg-black/70 rounded-full overflow-hidden border border-white/15">
              <div className="h-full bg-[#22C55E] transition-all" style={{ width: `${playerHp}%` }} />
            </div>
            <div className="w-28 h-1.5 bg-black/70 rounded-full overflow-hidden border border-white/15">
              <div className="h-full bg-[#38BDF8] transition-all" style={{ width: `${playerEnergy}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* TOP-RIGHT: LIVE COINS, ELIMINATIONS, COMBO, SETTINGS, EXIT, MISSION TRACKER, ZOOM & PANELS */}
      <div className="pointer-events-none fixed top-2 lg:top-3 right-2 lg:right-3 bottom-2 lg:bottom-3 flex flex-col items-end gap-1.5 lg:gap-2 z-30">
        <div className="pointer-events-auto flex items-center gap-1 lg:gap-2 bg-[#000015]/90 border border-white/15 px-1.5 lg:px-2.5 py-1 lg:py-1.5 rounded-full backdrop-blur-md shadow-xl">
          <div className="px-1.5 lg:px-2 py-0.5 rounded-full text-[9px] lg:text-xs font-orbitron font-bold text-[#FCD052]">
            🪙 {(user?.lunarCoins ?? 0) + earnedCoins}
          </div>
          <div className="px-1.5 lg:px-2 py-0.5 rounded-full text-[9px] lg:text-xs font-orbitron font-bold text-[#EF4444]">
            ⚔️ {eliminations}
          </div>
          <div className="px-1.5 lg:px-2 py-0.5 rounded-full text-[9px] lg:text-xs font-orbitron font-bold text-[#FFD400]">
            ★ {starGatesCleared}/4
          </div>
          {combo > 1 && (
            <div className="px-1.5 py-0.5 rounded-full bg-[#FFD400] text-[#212121] text-[9px] lg:text-[10px] font-display font-bold uppercase">
              {combo}x
            </div>
          )}
          {mode === "duo" && activeRoomCode && (
            <div
              data-testid="duo-room-badge"
              className="bg-[#070B14]/85 border border-[#4ADE80]/50 px-2 lg:px-3 py-0.5 lg:py-1 rounded-full text-[9px] lg:text-xs font-mono text-[#4ADE80]"
            >
              {activeRoomCode} ({remotePlayers.length + 1})
            </div>
          )}
          <div className="relative">
            <button
              type="button"
              data-testid="hud-menu-toggle-btn"
              onClick={() => {
                playSfx("click");
                setShowHudMenu((o) => !o);
              }}
              className="px-2.5 lg:px-3.5 py-1 bg-gradient-to-r from-[#3b82f6] to-[#a855f7] hover:brightness-110 rounded-full text-[10px] lg:text-xs font-orbitron font-bold uppercase text-white flex items-center gap-1 shadow-lg cursor-pointer"
            >
              Menu {showHudMenu ? "▴" : "▾"}
            </button>

            {showHudMenu && (
              <div className="absolute right-0 top-full mt-2 w-60 sm:w-72 max-h-[72svh] overflow-y-auto rounded-2xl bg-[#070b18]/95 border border-white/20 backdrop-blur-xl shadow-2xl p-2.5 grid grid-cols-2 gap-1.5 z-50">
                {[
                  { label: "Craft", color: "from-[#f59e0b] to-[#ea580c]", onClick: () => setShowCraftModal(true) },
                  { label: "Deep Moon", color: "from-[#06b6d4] to-[#3b82f6]", onClick: () => setShowDeepMoonModal(true) },
                  { label: "O2 & Tubes", color: "from-[#f97316] to-[#eab308]", onClick: () => setShowSurvivalModal(true) },
                  { label: "Rover & Mine", color: "from-[#f59e0b] to-[#d97706]", onClick: () => setShowMiningRoverModal(true) },
                  { label: "Obs & Comms", color: "from-[#0ea5e9] to-[#2563eb]", onClick: () => setShowObservatoryModal(true) },
                  { label: "Polar Base", color: "from-[#14b8a6] to-[#0d9488]", onClick: () => setShowPolarBaseModal(true) },
                  { label: "Alien Ops", color: "from-[#ef4444] to-[#b91c1c]", onClick: () => setShowAlienCombatModal(true) },
                  { label: "Base Defense", color: "from-[#f59e0b] to-[#b45309]", onClick: () => setShowDefenseModal(true) },
                  { label: "Xenobiology", color: "from-[#a855f7] to-[#7e22ce]", onClick: () => setShowXenoModal(true) },
                  { label: "Tactical Ops", color: "from-[#0284c7] to-[#1d4ed8]", onClick: () => setShowTacticalModal(true) },
                  { label: "Eco & Lore", color: "from-[#10b981] to-[#047857]", onClick: () => setShowResearchSurvivalModal(true) },
                  { label: "Story Ops", color: "from-[#ec4899] to-[#be185d]", onClick: () => setShowStoryCampaignModal(true) },
                  { label: "LOSH & Lore", color: "from-[#f472b6] to-[#9333ea]", onClick: () => setShowMysteryModal(true) },
                  { label: "Arcs & Crew", color: "from-[#6366f1] to-[#4338ca]", onClick: () => setShowOpsArcModal(true) },
                  { label: "Trust & Exp", color: "from-[#eab308] to-[#ca8a04]", onClick: () => setShowExpTrustModal(true) },
                  { label: "Post-Story", color: "from-[#38bdf8] to-[#6366f1]", onClick: () => setShowEndgameModal(true) },
                  { label: "Voice Comms", color: "from-[#06b6d4] to-[#0284c7]", onClick: () => setShowVoiceCommsModal(true) },
                  { label: "Subtitles & Lang", color: "from-[#14b8a6] to-[#0f766e]", onClick: () => setShowLocalizationModal(true) },
                  { label: "Radio & NPC", color: "from-[#f59e0b] to-[#d97706]", onClick: () => setShowRadioRoutinesModal(true) },
                  { label: "Companions", color: "from-[#a78bfa] to-[#7c3aed]", onClick: () => setShowCompanionBondModal(true) },
                  { label: "AI & Audio DB", color: "from-[#c084fc] to-[#9333ea]", onClick: () => setShowAiAssistantModal(true) },
                  { label: "EV Fleet", color: "from-[#0ea5e9] to-[#0369a1]", onClick: () => setShowVehiclesTransitModal(true) },
                  { label: "Maglev & Rig", color: "from-[#f59e0b] to-[#d97706]", onClick: () => setShowSpecialVehiclesModal(true) },
                  { label: "Drones & Craft", color: "from-[#0284c7] to-[#2563eb]", onClick: () => setShowSpacecraftModal(true) },
                  { label: "Cockpit & Nav", color: "from-[#0ea5e9] to-[#4f46e5]", onClick: () => setShowCockpitFlightModal(true) },
                  { label: "Garage & Race", color: "from-[#f59e0b] to-[#ea580c]", onClick: () => setShowGarageModal(true) },
                  { label: "Space HQ", color: "from-[#38bdf8] to-[#0284c7]", onClick: () => setShowHqModal(true) },
                  { label: "Craft & Tech", color: "from-[#10b981] to-[#059669]", onClick: () => setShowCraftingTechModal(true) },
                  { label: "Suit & Hab", color: "from-[#0ea5e9] to-[#6366f1]", onClick: () => setShowHabitatSuitModal(true) },
                  { label: "Solar & Bots", color: "from-[#eab308] to-[#ca8a04]", onClick: () => setShowUtilityColonyModal(true) },
                  { label: "Museum & Sec", color: "from-[#a855f7] to-[#7e22ce]", onClick: () => setShowMuseumSecurityModal(true) },
                  { label: "Co-op & Events", color: "from-[#06b6d4] to-[#0891b2]", onClick: () => setShowCommunityEventsModal(true) },
                  { label: "Race & Photo", color: "from-[#ec4899] to-[#db2777]", onClick: () => setShowRacingPhotoModal(true) },
                  { label: "Shared & Speed", color: "from-[#34d399] to-[#059669]", onClick: () => setShowCoopSpeedrunModal(true) },
                  { label: "Profile & Stats", color: "from-[#6366f1] to-[#4f46e5]", onClick: () => setShowProfileStatsModal(true) },
                  { label: "Social & Cal", color: "from-[#0ea5e9] to-[#0284c7]", onClick: () => setShowSocialCalendarModal(true) },
                  { label: "Atmos & Sky", color: "from-[#38bdf8] to-[#0369a1]", onClick: () => setShowAtmosphereTechModal(true) },
                  { label: "Physics & Audio", color: "from-[#0284c7] to-[#1d4ed8]", onClick: () => setShowPhysicsAudioModal(true) },
                  { label: "Flora & Shadows", color: "from-[#10b981] to-[#047857]", onClick: () => setShowEnvPhysicsModal(true) },
                  { label: "Visor & Gauges", color: "from-[#06b6d4] to-[#2563eb]", onClick: () => setShowVisorCockpitModal(true) },
                  { label: "Holo & VR", color: "from-[#22d3ee] to-[#0284c7]", onClick: () => setShowHoloImmersionModal(true) },
                  { label: "36M Journey", color: "from-[#f59e0b] to-[#b45309]", onClick: () => setShowEndgame36Modal(true) },
                  { label: "Archive & NG+", color: "from-[#a855f7] to-[#7e22ce]", onClick: () => setShowArchiveFlagshipModal(true) },
                  { label: "Survival & Qtr", color: "from-[#f43f5e] to-[#be123c]", onClick: () => setShowSurvivalExpansionsModal(true) },
                  { label: "Journal & Hall", color: "from-[#22d3ee] to-[#0891b2]", onClick: () => setShowJournalMuseumModal(true) },
                  { label: "Mastery & Gate", color: "from-[#facc15] to-[#ca8a04]", onClick: () => setShowMasteryUniverseModal(true) },
                  { label: "Host & Cloud", color: "from-[#10b981] to-[#047857]", onClick: () => setShowHostingOpsModal(true) },
                  { label: "Live Ops 260", color: "from-[#34d399] to-[#0d9488]", onClick: () => setShowLiveOpsModal(true) },
                  { label: "100km Atlas", color: "from-[#0ea5e9] to-[#6366f1]", onClick: () => setShowWorld100kModal(true) },
                  { label: "Hunt Quests", color: "from-[#a855f7] to-[#ec4899]", onClick: () => setShowHuntModal(true) },
                  { label: "Bot Vipe", color: "from-[#0369a1] to-[#38bdf8]", onClick: () => setShowBotModal(true) },
                  { label: "Life & Story", color: "from-[#ca8a04] to-[#facc15]", onClick: () => setShowLifeModal(true) },
                  { label: "Atmosphere", color: "from-[#4f46e5] to-[#818cf8]", onClick: () => setShowAtmosModal(true) },
                  { label: "Studio", color: "from-[#0891b2] to-[#22d3ee]", onClick: () => setShowStudioModal(true) },
                  { label: "Park & Pets", color: "from-[#c026d3] to-[#e879f9]", onClick: () => setShowPhase8Hub(true) },
                  { label: "World Hub", color: "from-[#0284c7] to-[#38bdf8]", onClick: () => { setWorldHubTab("missions"); setShowWorldHub(true); } },
                  { label: activeDelivery ? `Deliver ${deliveryTimeLeft}s` : "Delivery", color: "from-[#b45309] to-[#f59e0b]", onClick: () => setShowDeliveryModal(true) },
                  { label: "Party Games", color: "from-[#7c3aed] to-[#a855f7]", onClick: () => setShowPartyModal(true) },
                  { label: "Earth World", color: "from-[#0284c7] to-[#22c55e]", onClick: () => router.push("/earth") },
                  { label: "Launch Pad", color: "from-[#d4af37] to-[#f59e0b]", onClick: () => router.push("/campaign") },
                  { label: "Orbit Shuttle", color: "from-[#4f46e5] to-[#06b6d4]", onClick: () => router.push("/orbit") },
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
            onClick={triggerStun}
            className="hidden sm:flex items-center gap-1 px-2.5 lg:px-3 py-0.5 lg:py-1 bg-[#D91F40] hover:bg-[#A31730] rounded-full text-[10px] lg:text-xs font-orbitron font-bold uppercase text-white transition-colors"
          >
            <Zap className="w-3 h-3 lg:w-3.5 lg:h-3.5" /> Stun
          </button>
          <button
            type="button"
            data-testid="hud-settings-btn"
            aria-label="Controls and HUD Settings"
            onClick={() => {
              setDraftSettings(hudSettings);
              setShowSettingsModal(true);
            }}
            className="p-1 lg:px-2.5 lg:py-1 bg-white/10 hover:bg-white/20 rounded-full text-[10px] lg:text-xs font-orbitron font-bold text-white flex items-center gap-1 transition-colors"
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

        {/* Mission Tracker (auto-hidden on small screens while Shop Panel is open to prevent overlap) */}
        <div
          className={`pointer-events-auto bg-[#070B14]/90 border border-[#38BDF8]/40 rounded-lg p-2 lg:p-3 w-44 lg:w-64 backdrop-blur-md shadow-xl ${
            LUNAR_SHOPS.some(
              (s) => Math.hypot(playerPos.x - s.position[0], playerPos.z - s.position[2]) < 8.5
            )
              ? "hidden lg:block"
              : ""
          }`}
        >
          <button
            type="button"
            onClick={() => setTrackerCollapsed((c) => !c)}
            className="w-full flex items-center justify-between text-left"
          >
            <span className="font-condensed uppercase tracking-wider text-[10px] lg:text-xs font-bold text-[#FBBF24]">
              🌙 {MISSIONS[0].title}
            </span>
            {trackerCollapsed ? (
              <ChevronDown className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-[#BDD6E6]" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-[#BDD6E6]" />
            )}
          </button>

          {!trackerCollapsed && (
            <ul className="mt-1.5 lg:mt-2 space-y-0.5 lg:space-y-1 text-[9px] lg:text-xs">
              <li className={hasRice ? "text-[#4ADE80] line-through" : "text-[#F4EFE6]"}>
                • Collect Rice: {hasRice ? "1/1" : "0/1"}
              </li>
              <li className={hasCurry ? "text-[#4ADE80] line-through" : "text-[#F4EFE6]"}>
                • Collect Curry: {hasCurry ? "1/1" : "0/1"}
              </li>
              <li className={hasOnion ? "text-[#4ADE80] line-through" : "text-[#F4EFE6]"}>
                • Collect Crater Onion: {hasOnion ? "1/1" : "0/1"}
              </li>
              <li className={allCollected ? "text-[#FBBF24] font-bold" : "text-[#BDD6E6]/60"}>
                ▸ {missionCooked ? "✓ Cooked Dosa!" : allCollected ? "Return to Paati & Cook Dosa!" : "Return to Paati"}
              </li>
              {irrigationDone && <li className="text-[#4ADE80] text-[9px] lg:text-[10px]">✓ Greenhouse Irrigation Active</li>}
              {repairedLocal && <li className="text-[#4ADE80] text-[9px] lg:text-[10px]">✓ Oxygen &amp; Supply Repaired</li>}
            </ul>
          )}

          {customWaypoint && (
            <button
              type="button"
              onClick={() => {
                setCustomWaypoint(null);
                setCustomWaypointLabel("");
              }}
              className="mt-1.5 w-full text-[9px] lg:text-[10px] font-display font-bold uppercase tracking-wider px-2 py-0.5 lg:py-1 rounded bg-[#FBBF24]/15 border border-[#FBBF24]/40 text-[#FBBF24] hover:bg-[#FBBF24]/25"
            >
              Route: {customWaypointLabel} (Clear)
            </button>
          )}
        </div>

        {/* Luxury Smooth Camera Zoom Control (Mobile, Tablet & Desktop) */}
        <div
          data-testid="camera-zoom-controls"
          className={`pointer-events-auto shrink-0 flex items-center gap-1 rounded-full bg-[#070B14]/85 border border-[#BDD6E6]/30 px-1.5 py-1 backdrop-blur-md shadow-xl ${
            LUNAR_SHOPS.some(
              (s) => Math.hypot(playerPos.x - s.position[0], playerPos.z - s.position[2]) < 8.5
            )
              ? "hidden lg:flex"
              : "flex"
          }`}
        >
          <button
            type="button"
            aria-label="Zoom Out"
            title="Zoom Out (Wide View)"
            onClick={() => setCameraZoom((z) => Math.min(28.0, Number((z + 2.6).toFixed(1))))}
            className="w-6 h-6 lg:w-7 lg:h-7 rounded-full bg-white/10 hover:bg-white/20 active:scale-90 text-white font-bold text-sm leading-none flex items-center justify-center transition-all"
          >
            −
          </button>
          <button
            type="button"
            aria-label="Reset Camera Zoom"
            title="Reset Zoom (Scroll / Pinch)"
            onClick={() => setCameraZoom(7.6)}
            className="px-1.5 lg:px-2 text-[9px] lg:text-[10px] font-mono font-bold text-[#FFD400] hover:text-white tracking-wider transition-colors min-w-[38px] text-center"
          >
            {(7.6 / cameraZoom).toFixed(1)}×
          </button>
          <button
            type="button"
            aria-label="Zoom In"
            title="Zoom In (Close-up)"
            onClick={() => setCameraZoom((z) => Math.max(4.0, Number((z - 2.6).toFixed(1))))}
            className="w-6 h-6 lg:w-7 lg:h-7 rounded-full bg-white/10 hover:bg-white/20 active:scale-90 text-white font-bold text-sm leading-none flex items-center justify-center transition-all"
          >
            +
          </button>
        </div>

        {/* RIGHT-SIDE SHOP INGREDIENT PANEL (Stacked cleanly inside flex column — ZERO overlap, smooth touch scroll) */}
        {(() => {
          const nearShop = LUNAR_SHOPS.find(
            (shop) => Math.hypot(playerPos.x - shop.position[0], playerPos.z - shop.position[2]) < 8.5
          );
          if (!nearShop) return null;
          return (
            <aside
              data-testid="shop-supply-panel"
              onWheel={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              className="pointer-events-auto flex-1 min-h-0 flex flex-col w-56 sm:w-64 lg:w-72 max-h-[60vh] overflow-hidden bg-[#070B14]/95 border-2 rounded-xl backdrop-blur-md shadow-2xl"
              style={{ borderColor: nearShop.accent }}
            >
              <div className="shrink-0 flex items-center justify-between border-b border-white/15 px-2.5 py-2">
                <div className="min-w-0">
                  <p
                    className="font-display text-[11px] lg:text-sm font-bold uppercase tracking-wider truncate"
                    style={{ color: nearShop.accent }}
                  >
                    {nearShop.name}
                  </p>
                  <p className="text-[9px] lg:text-[10px] text-[#BDD6E6]/80 truncate">{nearShop.subtitle}</p>
                </div>
                <span className="shrink-0 px-1.5 py-0.5 rounded-full bg-white/10 text-[8px] lg:text-[9px] font-display font-bold uppercase text-[#F4EFE6]">
                  SHOP OPEN
                </span>
              </div>
              <p className="shrink-0 px-2.5 pt-1.5 pb-1 text-[9px] lg:text-[10px] uppercase tracking-wider text-[#FBBF24] font-semibold">
                Available for Paati — Tap Collect:
              </p>
              <div
                style={{ WebkitOverflowScrolling: "touch", touchAction: "pan-y" }}
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-2.5 pb-2.5 space-y-1.5 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.28)_transparent]"
              >
                {nearShop.items.map((itemId) => {
                  const meta = INGREDIENT_CATALOG[itemId];
                  if (!meta) return null;
                  const qty = invMap[itemId] ?? 0;
                  return (
                    <div
                      key={itemId}
                      className="flex items-center justify-between gap-2 bg-[#111726]/90 border border-white/10 rounded-lg px-2 py-1"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-sm lg:text-base shrink-0">{meta.icon}</span>
                        <div className="min-w-0">
                          <p className="text-[10px] lg:text-[11px] font-bold text-[#F4EFE6] truncate">{meta.name}</p>
                          <p className="text-[9px] lg:text-[10px] text-[#BDD6E6]/75">Owned: {qty}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          playSfx("collect");
                          setGuestInventory((prev) => ({
                            ...prev,
                            [itemId]: (prev[itemId] ?? 0) + 1,
                          }));
                          showToast(`Collected ${meta.name} from ${nearShop.name} for Paati!`);
                          if (user) {
                            fetch("/api/game/collect", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ itemId, amount: 1 }),
                            }).catch(() => { });
                            queryClient.invalidateQueries({ queryKey: ["auth-me"] });
                          }
                        }}
                        className="shrink-0 px-2 py-0.5 lg:px-2.5 lg:py-1 rounded-md text-[9px] lg:text-[10px] font-display font-bold uppercase tracking-wider bg-[#FFD400] hover:bg-[#FFE14C] text-[#212121] border border-[#212121] shadow-sm transition-transform active:scale-95"
                      >
                        Collect
                      </button>
                    </div>
                  );
                })}
              </div>
            </aside>
          );
        })()}

        {/* RIGHT-SIDE PAATI'S KITCHEN MENU (11 authentic 3D dishes — sticky header + smooth hand/touch scroll) */}
        {(() => {
          const nearPaati = Math.hypot(playerPos.x, playerPos.z + 7) < 7.8;
          const nearAnyShop = LUNAR_SHOPS.some(
            (shop) => Math.hypot(playerPos.x - shop.position[0], playerPos.z - shop.position[2]) < 8.5
          );
          if (!nearPaati || nearAnyShop) return null;
          const PAATI_MENU = [
            { id: "thali", icon: "🍱", name: "Royal Indian Thali", desc: "Roti, Dal, Raita & Kheera", hp: 35, coins: 12 },
            { id: "idli", icon: "⚪", name: "South Indian Idli", desc: "Soft steamed rice cakes", hp: 25, coins: 8 },
            { id: "biryani", icon: "🍛", name: "Lunar Dum Biryani", desc: "Fragrant saffron masala rice", hp: 40, coins: 15 },
            { id: "butter_chicken", icon: "🍲", name: "Butter Chicken Set", desc: "Creamy tomato gravy & rice", hp: 45, coins: 18 },
            { id: "palak_paneer", icon: "🥬", name: "Palak Paneer", desc: "Fresh spinach & paneer", hp: 30, coins: 12 },
            { id: "dal_thali", icon: "🥣", name: "Dal Makhani Thali", desc: "Lentils & chapati", hp: 32, coins: 12 },
            { id: "curry", icon: "🌶️", name: "Spicy Indian Curry", desc: "Moon-spiced masala bowl", hp: 28, coins: 10 },
            { id: "tandoori_prawn", icon: "🦐", name: "Tandoori Prawn", desc: "Char-grilled coastal spice", hp: 36, coins: 16 },
            { id: "samosa", icon: "🥟", name: "Crispy Samosa", desc: "Spiced potato pastry", hp: 20, coins: 7 },
            { id: "chapati", icon: "🫓", name: "Warm Chapati", desc: "Hand-rolled flatbread", hp: 18, coins: 6 },
            { id: "naan", icon: "🥖", name: "Garlic Butter Naan", desc: "Fluffy tandoor naan", hp: 22, coins: 8 },
            { id: "gulab_jamun", icon: "🍯", name: "Gulab Jamun", desc: "Cardamom syrup dessert", hp: 24, coins: 10 },
          ];
          return (
            <aside
              data-testid="paati-kitchen-menu"
              onWheel={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              className="pointer-events-auto flex-1 min-h-0 flex flex-col w-60 sm:w-68 lg:w-76 max-h-[60vh] overflow-hidden bg-[#140E07]/95 border border-[#F59E0B]/80 rounded-xl backdrop-blur-md shadow-2xl"
            >
              <div className="shrink-0 flex items-center justify-between border-b border-[#F59E0B]/30 px-2.5 py-2 bg-[#1B1209]/95">
                <div className="min-w-0">
                  <p className="font-display text-[11px] lg:text-xs font-bold uppercase tracking-wider text-[#FCD052] truncate">
                    🍛 Paati&apos;s Kitchen Menu
                  </p>
                  <p className="text-[9px] text-[#FDE68A]/75 truncate">
                    Swipe or scroll • 12 specials
                  </p>
                </div>
                <span className="shrink-0 px-1.5 py-0.5 rounded-full bg-[#F59E0B]/20 text-[8px] font-display font-bold uppercase text-[#FCD052]">
                  OPEN
                </span>
              </div>
              <div
                style={{ WebkitOverflowScrolling: "touch", touchAction: "pan-y" }}
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-2 py-2 space-y-1.5 [scrollbar-width:thin] [scrollbar-color:rgba(212,175,55,0.55)_transparent]"
              >
                {PAATI_MENU.map((dish) => (
                  <div
                    key={dish.id}
                    className="flex items-center justify-between gap-2 bg-[#0E0A06]/90 border border-[#F59E0B]/20 hover:border-[#F59E0B]/55 rounded-lg px-2 py-1.5 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-base lg:text-lg shrink-0">{dish.icon}</span>
                      <div className="min-w-0">
                        <p className="text-[10px] lg:text-xs font-bold text-[#FFFBEB] truncate">
                          {dish.name}
                        </p>
                        <p className="text-[8px] lg:text-[9px] text-[#FDE68A]/70 truncate">
                          {dish.desc}
                        </p>
                        <div className="flex items-center gap-1 mt-0.5">
                          <span className="px-1 py-[1px] rounded bg-[#22C55E]/15 text-[#86EFAC] text-[8px] font-mono font-bold">
                            +{dish.hp} HP
                          </span>
                          <span className="px-1 py-[1px] rounded bg-[#F59E0B]/15 text-[#FCD052] text-[8px] font-mono font-bold">
                            +{dish.coins} 🪙
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        playSfx("success");
                        setPlayerHp((h) => Math.min(100, h + dish.hp));
                        setEarnedCoins((c) => c + dish.coins);
                        showToast(`Paati: "Suda suda ${dish.name}! +${dish.hp} HP & +${dish.coins} coins!"`);
                      }}
                      className="shrink-0 px-2 py-1 lg:px-2.5 lg:py-1 rounded-md text-[9px] lg:text-[10px] font-display font-bold uppercase tracking-wider bg-[#F59E0B] hover:bg-[#FBBF24] text-[#1A0F05] border border-[#212121] shadow-sm transition-transform active:scale-95"
                    >
                      Serve
                    </button>
                  </div>
                ))}
              </div>
            </aside>
          );
        })()}

        {/* RIGHT-SIDE MALLY SUPERMARKET PANEL (Spend Alien-Drop Coins on Butter, Ghee, Fruits & Supplies!) */}
        {(() => {
          const nearMarket =
            Math.hypot(
              playerPos.x - MALLY_MARKET_WORLD_POS[0],
              playerPos.z - MALLY_MARKET_WORLD_POS[2]
            ) < 13.0;
          if (!nearMarket) return null;
          const totalCoins = (user?.lunarCoins ?? 0) + earnedCoins;
          return (
            <aside
              data-testid="vip-supermarket-panel"
              onWheel={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              className="pointer-events-auto flex-1 min-h-0 flex flex-col w-60 sm:w-68 lg:w-76 max-h-[60vh] overflow-hidden bg-[#061810]/95 border border-[#22C55E]/80 rounded-xl backdrop-blur-md shadow-2xl"
            >
              <div className="shrink-0 flex items-center justify-between border-b border-[#22C55E]/30 px-2.5 py-2 bg-[#082418]/95">
                <div className="min-w-0">
                  <p className="font-display text-[11px] lg:text-xs font-bold uppercase tracking-wider text-[#86EFAC] truncate">
                    🛒 Mally Supermarket (VIP)
                  </p>
                  <p className="text-[9px] text-[#BBF7D0]/80 truncate">
                    Spend alien coins • Balance: 🪙 {totalCoins}
                  </p>
                </div>
                <span className="shrink-0 px-1.5 py-0.5 rounded-full bg-[#22C55E]/20 text-[8px] font-display font-bold uppercase text-[#86EFAC]">
                  OPEN
                </span>
              </div>
              <div
                style={{ WebkitOverflowScrolling: "touch", touchAction: "pan-y" }}
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-2 py-2 space-y-1.5 [scrollbar-width:thin] [scrollbar-color:rgba(34,197,94,0.55)_transparent]"
              >
                {SUPERMARKET_ITEMS.map((item) => {
                  const canAfford = totalCoins >= item.price;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 bg-[#05120C]/90 border border-[#22C55E]/25 rounded-lg px-2 py-1.5"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-base lg:text-lg shrink-0">{item.icon}</span>
                        <div className="min-w-0">
                          <p className="text-[10px] lg:text-xs font-bold text-[#ECFDF5] truncate">
                            {item.name}
                          </p>
                          <p className="text-[8px] lg:text-[9px] text-[#BBF7D0]/70 truncate">
                            {item.desc}
                          </p>
                          <span className="inline-block mt-0.5 px-1 py-[1px] rounded bg-[#22C55E]/15 text-[#86EFAC] text-[8px] font-mono font-bold">
                            +{item.hp} HP
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (!canAfford) {
                            playSfx("click");
                            showToast(`Need ${item.price} coins — defeat aliens (+25 coins each)!`);
                            return;
                          }
                          playSfx("success");
                          setEarnedCoins((c) => c - item.price);
                          setPlayerHp((h) => Math.min(100, h + item.hp));
                          setGuestInventory((prev) => ({
                            ...prev,
                            [item.id]: (prev[item.id] ?? 0) + 1,
                          }));
                          showToast(`Bought ${item.name} (-${item.price} coins, +${item.hp} HP)!`);
                        }}
                        className={`shrink-0 px-2 py-1 rounded-md text-[9px] lg:text-[10px] font-display font-bold uppercase border border-[#212121] shadow-sm transition-transform active:scale-95 ${
                          canAfford
                            ? "bg-[#22C55E] hover:bg-[#4ADE80] text-[#052E16]"
                            : "bg-white/10 text-white/45"
                        }`}
                      >
                        🪙 {item.price}
                      </button>
                    </div>
                  );
                })}
              </div>
            </aside>
          );
        })()}
      </div>

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed top-14 lg:top-20 left-1/2 -translate-x-1/2 z-30 bg-[#111726]/95 border border-[#DE8435] px-3 lg:px-5 py-1.5 lg:py-2 text-xs lg:text-sm text-[#F4EFE6] shadow-2xl rounded-lg">
          {toast}
        </div>
      )}

      {/* PROXIMITY INTERACTION PROMPT (PRESS E hidden on mobile where dedicated COLLECT button exists) */}
      {nearTarget && (
        <div className="fixed bottom-16 lg:bottom-24 left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => handleInteract(nearTarget)}
            className="hidden lg:inline-flex px-5 py-2.5 bg-[#111726]/95 border-2 border-[#DE8435] rounded-full text-sm font-condensed uppercase tracking-widest text-[#F4EFE6] shadow-[0_0_24px_rgba(222,132,53,0.45)] hover:bg-[#DE8435] hover:text-[#070B14] transition-colors"
          >
            PRESS E • {nearTarget.label}
          </button>
          {(nearTarget.kind === "paati" || nearTarget.kind === "stove") && (
            <button
              type="button"
              data-testid="deliver-to-paati-btn"
              onClick={() => {
                playSfx("click");
                setShowCookingModal(true);
              }}
              className="px-3.5 py-1.5 lg:px-5 lg:py-2.5 bg-[#FFD400] hover:bg-[#FFE14C] border-2 border-[#212121] rounded-full text-[11px] lg:text-sm font-display font-bold uppercase tracking-wider text-[#212121] shadow-xl transition-transform active:scale-95"
            >
              🎁 Give Ingredients &amp; Cook
            </button>
          )}
        </div>
      )}

      {/* BOTTOM-CENTER: SINGLE UNIFIED COLLAPSIBLE PANTRY & INGREDIENTS BOX */}
      <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2">
        {pantryOpen && (
          <div
            data-testid="unified-pantry-drawer"
            className="w-[300px] sm:w-[360px] bg-[#070B14]/95 border-2 border-[#FFD400] rounded-2xl p-3.5 backdrop-blur-md shadow-[0_12px_40px_rgba(0,0,0,0.8)] space-y-2.5"
          >
            <div className="flex items-center justify-between border-b border-white/15 pb-2">
              <span className="font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-[#FFD400]">
                🎒 Ingredients &amp; Pantry
              </span>
              <button
                type="button"
                onClick={() => setPantryOpen(false)}
                className="text-[10px] font-display uppercase font-bold px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-1 gap-1.5 max-h-60 overflow-y-auto pr-1">
              {Object.values(INGREDIENT_CATALOG).map((item) => {
                const qty = invMap[item.id] ?? 0;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 bg-[#111726] border border-white/10 rounded-lg px-2.5 py-1.5"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-lg shrink-0">{item.icon}</span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#F4EFE6] truncate">{item.name}</p>
                        <p className="text-[10px] text-[#BDD6E6]/70">{item.zone}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {item.id === "health_kit" && qty > 0 && playerHp < 100 && (
                        <button
                          type="button"
                          onClick={() => {
                            setGuestInventory((prev) => ({
                              ...prev,
                              health_kit: Math.max(0, (prev.health_kit ?? 1) - 1),
                            }));
                            setPlayerHp((h) => Math.min(100, h + 45 + activeAbility.healBonus));
                            playSfx("success");
                            showToast(`Used Space Health Kit! +${45 + activeAbility.healBonus} HP`);
                          }}
                          className="px-2 py-0.5 rounded bg-[#22C55E] text-[#070B14] text-[10px] font-display font-bold uppercase"
                        >
                          Use
                        </button>
                      )}
                      <span className="min-w-[28px] text-center px-1.5 py-0.5 rounded-full bg-[#070B14] border border-[#BDD6E6]/35 text-[11px] font-mono font-bold text-[#FFD400]">
                        {qty}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <button
          type="button"
          data-testid="unified-pantry-toggle"
          onClick={() => setPantryOpen((o) => !o)}
          className="flex items-center gap-1.5 sm:gap-2.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 bg-[#070B14]/90 hover:bg-[#111726] border border-[#FFD400]/80 rounded-full backdrop-blur-md shadow-xl transition-all active:scale-95"
        >
          <span className="text-[11px] sm:text-sm tracking-tight">🌾🌿🧅</span>
          <div className="text-left leading-tight">
            <p className="font-display text-[9px] sm:text-[11px] font-bold uppercase tracking-wider text-[#FFD400]">
              Ingredients
            </p>
            <p className="text-[8px] sm:text-[9px] text-[#BDD6E6]">
              {Object.values(invMap).reduce((sum, n) => sum + n, 0)} collected
            </p>
          </div>
          {pantryOpen ? (
            <ChevronDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#FFD400]" />
          ) : (
            <ChevronUp className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#FFD400]" />
          )}
        </button>
      </div>

      {/* PAATI THUNGLISH DIALOGUE MODAL */}
      {dialogueIdx !== null && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 w-[92%] max-w-xl bg-[#111726]/95 border border-[#DE8435] p-5 z-30 shadow-2xl rounded-lg">
          <div className="flex justify-between items-center mb-2">
            <span className="font-display font-bold text-[#DE8435]">PAATI</span>
            <button type="button" onClick={() => setDialogueIdx(null)} className="text-xs text-[#BDD6E6] hover:text-white">
              Close [X]
            </button>
          </div>
          <p className="text-base text-[#F4EFE6] font-medium">{THUNGLISH_DIALOGUE[dialogueIdx].thunglish}</p>
          <p className="text-xs text-[#BDD6E6]/75 mt-1 italic">({THUNGLISH_DIALOGUE[dialogueIdx].english})</p>
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setDialogueIdx(null);
                setShowCookingModal(true);
              }}
              className="px-4 py-1.5 bg-[#FFD400] hover:bg-[#FFE14C] text-[#212121] border border-[#212121] rounded text-xs font-display uppercase font-bold"
            >
              🎁 Give Ingredients &amp; Cook
            </button>
            <button
              type="button"
              onClick={() => setDialogueIdx((dialogueIdx + 1) % THUNGLISH_DIALOGUE.length)}
              className="px-3 py-1.5 bg-[#DE8435] text-[#070B14] rounded text-xs font-condensed uppercase font-bold"
            >
              Next Line
            </button>
          </div>
        </div>
      )}

      {/* INTERACTIVE 3-PHASE ZERO-G COOKING CHALLENGE */}
      {showCookingModal && (
        <CookingChallengeModal
          invMap={invMap}
          ability={activeAbility}
          onClose={() => setShowCookingModal(false)}
          onComplete={async ({ recipe, grade, bonusXp, bonusCoins }) => {
            setSessionXp((x) => x + bonusXp);
            setEarnedCoins((c) => c + bonusCoins);
            setMissionCooked(true);
            grantAchievement("first_dosa");
            if (grade === "S") grantAchievement("grade_s_chef");
            if (user) {
              const res = await fetch("/api/game/cook", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ recipeId: recipe.id }),
              }).catch(() => null);
              if (res?.ok && recipe.id === "lunar_masala_dosa") {
                await fetch("/api/game/mission", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ missionId: "mission_01_first_dosa" }),
                }).catch(() => { });
              }
              queryClient.invalidateQueries({ queryKey: ["auth-me"] });
            }
          }}
        />
      )}

      {/* ACTIVE FOOD DELIVERY COUNTDOWN & AUTO-COMPLETION */}
      {activeDelivery && (
        <div className="fixed top-14 lg:top-16 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-4 py-1.5 rounded-full bg-[#24180F]/95 border-2 border-[#F59E0B] shadow-2xl text-[11px] lg:text-xs font-display font-bold text-[#FCD34D]">
          <span>
            {activeDelivery.contract.emoji} {activeDelivery.contract.district}
          </span>
          <span className="font-mono text-white">⏱ {deliveryTimeLeft}s</span>
          <span className="font-mono text-[#86EFAC]">
            {Math.round(
              Math.hypot(
                playerPos.x - activeDelivery.contract.destination[0],
                playerPos.z - activeDelivery.contract.destination[2]
              )
            )}
            m
          </span>
          <button
            type="button"
            onClick={() => {
              setActiveDelivery(null);
              setCustomWaypoint(null);
              setCustomWaypointLabel("");
            }}
            className="text-[10px] text-red-300 hover:text-white uppercase"
          >
            ✕
          </button>
        </div>
      )}

      {/* IN-WORLD PARTY MINI-GAMES ARENA */}
      {showPartyModal && (
        <PartyMinigamesModal
          onClose={() => setShowPartyModal(false)}
          onReward={(_gameId, _score, xp, coins) => {
            const finalXp = Math.round(xp * activeAbility.cookRewardMult);
            const finalCoins = Math.round(coins * activeAbility.coinBonusMult);
            setSessionXp((x) => x + finalXp);
            setEarnedCoins((c) => c + finalCoins);
            grantAchievement("party_star");
            showToast(`Party Reward! +${finalXp} XP • +${finalCoins} 🪙 Lunar Coins`);
          }}
        />
      )}

      {/* HYDROPONIC GREENHOUSE PLANTING & REGROWTH MODAL */}
      {showGreenhouseModal && (
        <GreenhouseModal
          slots={hydroSlots}
          ability={activeAbility}
          onUpdateSlots={setHydroSlots}
          onIrrigateAll={() => {
            setIrrigationDone(true);
            showToast("💧 Automated Irrigation Active! All bays boosted!");
          }}
          onHarvest={(itemId, qty, xp, cropName) => {
            playSfx("collect");
            setGuestInventory((prev) => ({ ...prev, [itemId]: (prev[itemId] ?? 0) + qty }));
            setSessionXp((x) => x + xp);
            setEarnedCoins((c) => c + 15);
            showToast(`🌱 Harvested ${qty}× ${cropName}! +${xp} XP • +15 🪙`);
          }}
          onClose={() => setShowGreenhouseModal(false)}
        />
      )}

      {/* SCI-FI RESEARCH LAB CIRCUIT REPAIR PUZZLE */}
      {showCircuitModal && (
        <CircuitRepairModal
          ability={activeAbility}
          alreadyRepaired={repairedLocal}
          onSolved={(moves, xp, coins) => {
            setRepairedLocal(true);
            setSessionXp((x) => x + xp);
            setEarnedCoins((c) => c + coins);
            if (wsRef.current?.readyState === WebSocket.OPEN && activeRoomCode) {
              wsRef.current.send(JSON.stringify({ type: "world_interact", action: "repair_oxygen" }));
            }
            showToast(`⚡ O2 Relay Restored in ${moves} moves! +${xp} XP • +${coins} 🪙`);
          }}
          onClose={() => setShowCircuitModal(false)}
        />
      )}

      {/* FOOD DELIVERY DISPATCH MODAL */}
      {showDeliveryModal && (
        <FoodDeliveryModal
          activeId={activeDelivery?.contract.id ?? null}
          onStart={(contract) => {
            const deadline = Date.now() + contract.timeLimitSec * 1000;
            setActiveDelivery({ contract, deadline });
            setDeliveryTimeLeft(contract.timeLimitSec);
            setCustomWaypoint(contract.destination);
            setCustomWaypointLabel(`DELIVER: ${contract.district}`);
            setShowDeliveryModal(false);
            playSfx("success");
            showToast(`🚚 Order accepted! Follow the waypoint to ${contract.district}!`);
          }}
          onCancel={() => {
            setActiveDelivery(null);
            setCustomWaypoint(null);
            setCustomWaypointLabel("");
            showToast("Delivery run cancelled.");
          }}
          onClose={() => setShowDeliveryModal(false)}
        />
      )}

      {/* NPC DIALOGUE BUBBLE */}
      {npcTalkToast && (
        <div
          className="fixed bottom-28 lg:bottom-36 left-1/2 -translate-x-1/2 z-30 max-w-md w-[90%] px-4 py-3 rounded-2xl bg-[#070B14]/95 border-2 shadow-2xl text-center"
          style={{ borderColor: npcTalkToast.color }}
        >
          <p className="text-[10px] font-display font-bold uppercase tracking-wider" style={{ color: npcTalkToast.color }}>
            {npcTalkToast.name} • {npcTalkToast.role}
          </p>
          <p className="text-xs sm:text-sm text-white mt-0.5">&ldquo;{npcTalkToast.text}&rdquo;</p>
        </div>
      )}

      {/* LIVE LUNAR EVENT BANNER */}
      {activeEvent && (
        <div
          className="fixed top-24 lg:top-28 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 px-3.5 py-1 rounded-full bg-[#1E1033]/90 border-2 text-[10px] lg:text-xs font-display font-bold text-white shadow-xl"
          style={{ borderColor: activeEvent.def.accent }}
        >
          <span>{activeEvent.def.emoji} {activeEvent.def.title}</span>
          <span className="font-mono text-[#FCD34D]">{eventTimeLeft}s</span>
        </div>
      )}

      {/* PHASE 7 INFINITE LUNAR WORLD HUB (Missions, Fleet, Events, Empire) */}
      {showWorldHub && (
        <Phase7HubModal
          initialTab={worldHubTab}
          missions={infMissions}
          activeMission={activeInfMission}
          coins={(user?.lunarCoins ?? 0) + earnedCoins}
          reputation={reputation}
          ownedUpgrades={ownedUpgrades}
          activeEvent={activeEvent?.def ?? null}
          eventTimeLeft={eventTimeLeft}
          botMode={botMode}
          activeVehicle={activeVehicle}
          onRerollMissions={() => setMissionSeed((s) => s + 13)}
          onAcceptMission={(m) => {
            setActiveInfMission(m);
            setCustomWaypoint(m.destination);
            setCustomWaypointLabel(`QUEST: ${m.destinationLabel}`);
            setShowWorldHub(false);
            playSfx("success");
            showToast(`${m.emoji} Accepted: ${m.title}`);
          }}
          onToggleBotMode={() => {
            setBotMode((prev) => {
              const next = prev === "follow" ? "patrol" : "follow";
              showToast(next === "follow" ? "🤖 Delivery Bot following you!" : "🤖 Delivery Bot patrolling Express Bay.");
              return next;
            });
          }}
          onSelectVehicle={(v) => {
            setActiveVehicle(v);
            setShowWorldHub(false);
            playSfx("success");
            showToast(
              v === "scooter"
                ? "🛵 Riding Express Delivery Scooter! (V to dismount)"
                : v === "drone"
                  ? "🚁 Piloting Flying Cargo Drone! (Space to climb, V to land)"
                  : "Returned to Zero-G float."
            );
          }}
          onTriggerEvent={(evt) => {
            setActiveEvent({ def: evt, endsAt: Date.now() + evt.durationSec * 1000 });
            setEventTimeLeft(evt.durationSec);
            setCustomWaypoint(evt.waypoint);
            setCustomWaypointLabel(`EVENT: ${evt.title}`);
            setShowWorldHub(false);
            playSfx("success");
            showToast(`${evt.emoji} ${evt.title} started! Follow the waypoint!`);
          }}
          onBuyUpgrade={(id, cost, repGain) => {
            if ((user?.lunarCoins ?? 0) + earnedCoins < cost) return;
            setEarnedCoins((c) => c - cost);
            setOwnedUpgrades((prev) => (prev.includes(id) ? prev : [...prev, id]));
            setReputation((r) => r + repGain);
            playSfx("success");
            showToast(`🏪 Expansion unlocked! +${repGain} Reputation!`);
          }}
          onCollectRevenue={(amount) => {
            setEarnedCoins((c) => c + amount);
            playSfx("success");
            showToast(`🪙 Collected +${amount} Lunar Coins from Paati's Empire!`);
          }}
          onClose={() => setShowWorldHub(false)}
        />
      )}

      {/* PHASE 8: AMUSEMENT PARK, PET WORLD, PLAYER HOME & HIDDEN CAVES */}
      {showPhase8Hub && (
        <Phase8HubModal
          coins={(user?.lunarCoins ?? 0) + earnedCoins}
          tickets={parkTickets}
          pets={pets}
          activePetUid={activePetUid}
          homeStyleId={homeStyleId}
          ownedHomeStyles={ownedHomeStyles}
          wallColor={wallColor}
          furniture={furniture}
          expeditions={expeditions}
          openedChestIds={openedChestIds}
          onRideComplete={(ride, tix, cns, xp) => {
            setParkTickets((t) => t + tix);
            setEarnedCoins((c) => c + cns);
            setSessionXp((x) => x + xp);
            showToast(`${ride.emoji} Great ride on ${ride.name}! +${tix} 🎟️ • +${cns} 🪙 • +${xp} XP`);
          }}
          onAdoptPet={(speciesId, name, cost) => {
            if ((user?.lunarCoins ?? 0) + earnedCoins < cost) return;
            setEarnedCoins((c) => c - cost);
            const uid = `pet_${Date.now()}`;
            setPets((prev) => [...prev, { uid, speciesId, name, happiness: 90, energy: 95, level: 1 }]);
            setActivePetUid(uid);
            playSfx("success");
            showToast(`🐾 Adopted ${name}! They're hopping right beside you!`);
          }}
          onSetActivePet={(uid) => {
            setActivePetUid(uid);
            playSfx("click");
          }}
          onCarePet={(uid, action) => {
            setPets((prev) =>
              prev.map((p) =>
                p.uid !== uid
                  ? p
                  : {
                      ...p,
                      happiness: Math.min(100, p.happiness + (action === "play" ? 14 : 10)),
                      energy: Math.min(100, p.energy + (action === "feed" ? 18 : -6)),
                      level: action === "play" ? p.level + 1 : p.level,
                    }
              )
            );
            playSfx("collect");
            showToast(action === "feed" ? "🍎 Pet fed! Energy restored!" : "🎾 Playtime! Pet leveled up!");
          }}
          onBuyHomeStyle={(styleId, cost) => {
            if (cost > 0) {
              if ((user?.lunarCoins ?? 0) + earnedCoins < cost) return;
              setEarnedCoins((c) => c - cost);
              setOwnedHomeStyles((prev) => (prev.includes(styleId) ? prev : [...prev, styleId]));
            }
            setHomeStyleId(styleId);
            playSfx("success");
            showToast(`🏡 Moon Home updated! Visit your plot SW to admire it in 3D!`);
          }}
          onChangeWallColor={(color) => {
            setWallColor(color);
            playSfx("click");
          }}
          onSaveFurniture={setFurniture}
          onBuyFurniture={(coinCost, ticketCost) => {
            if ((user?.lunarCoins ?? 0) + earnedCoins < coinCost || parkTickets < ticketCost) {
              playSfx("error");
              showToast(`Need ${coinCost} Coins and ${ticketCost} Park Tickets!`);
              return false;
            }
            setEarnedCoins((c) => c - coinCost);
            setParkTickets((t) => t - ticketCost);
            return true;
          }}
          onTrackExpedition={(site) => {
            setCustomWaypoint(site.pos);
            setCustomWaypointLabel(`CAVE: ${site.name}`);
            setShowPhase8Hub(false);
            playSfx("success");
            showToast(`🧭 Waypoint set to ${site.name}!`);
          }}
          onClose={() => setShowPhase8Hub(false)}
        />
      )}

      {/* SPORTS, WATER PARK, MUSIC & CREATIVE STUDIO MODAL */}
      {showStudioModal && (
        <SportsStudioModal
          savedPainting={savedPainting}
          onReward={(label, xp, coins, tix) => {
            setSessionXp((x) => x + xp);
            setEarnedCoins((c) => c + coins);
            setParkTickets((t) => t + tix);
            showToast(`🏅 ${label}! +${xp} XP • +${coins} 🪙 • +${tix} 🎟️`);
          }}
          onEmote={(em) => {
            setPlayerEmote(em);
            setShowStudioModal(false);
            showToast(`${em}`);
            setTimeout(() => setPlayerEmote((cur) => (cur === em ? null : cur)), 4500);
          }}
          onSavePainting={(dataUrl) => {
            setSavedPainting(dataUrl);
            try {
              if (dataUrl) localStorage.setItem("moonpaati_painting_v1", dataUrl);
              else localStorage.removeItem("moonpaati_painting_v1");
            } catch {
              // ignore storage quota errors
            }
          }}
          onClose={() => setShowStudioModal(false)}
        />
      )}

      {/* PHASES 026–030: LUNAR BIOMES, CAVES, CRATERS, STATIONS & ALIEN VAULT */}
      <MoonExplorationModal
        open={showDeepMoonModal}
        state={moonBatch6}
        onExploreCave={(id) => {
          const res = exploreLunarCave(moonBatch6, id);
          if (res.ok && res.cave) {
            setMoonBatch6(res.next);
            showToast(`Mapped Cave: ${res.cave.name} (+80 XP)`);
          }
        }}
        onSurveyCrater={(id) => {
          const res = surveyGiantCrater(moonBatch6, id);
          if (res.ok && res.crater) {
            setMoonBatch6(res.next);
            showToast(`Surveyed Crater: ${res.crater.name} (+95 XP)`);
          }
        }}
        onRecoverLog={(id) => {
          const res = recoverStationLog(moonBatch6, id);
          if (res.ok && res.station) {
            setMoonBatch6(res.next);
            showToast(`Recovered Log: ${res.station.logTitle}`);
          }
        }}
        onAlignAlien={(id, code) => {
          const res = alignAlienStructure(moonBatch6, id, code);
          if (!res.ok) return res.error ?? "Harmonic rune mismatch.";
          setMoonBatch6(res.next);
          showToast("Buried Alien Monolith Aligned! (+160 XP)");
          return null;
        }}
        onSetWaypoint={(pos, label) => {
          setCustomWaypoint(pos);
          setCustomWaypointLabel(label);
          showToast(`Waypoint set: ${label}`);
        }}
        onClose={() => setShowDeepMoonModal(false)}
      />

      {/* PHASES 031–035: LUNAR LAVA TUBES, DUST STORMS, O2 & RADIATION */}
      <MoonSurvivalModal
        open={showSurvivalModal}
        state={moonBatch7}
        onChangeDustStorm={(lvl) => {
          setMoonBatch7((s) => ({ ...s, dustStorm: lvl }));
          showToast(`Lunar Dust Storm: ${lvl.replace("_", " ")}`);
        }}
        onSurveyTube={(id) => {
          const res = surveyLavaTube(moonBatch7, id);
          if (res.ok && res.tube) {
            setMoonBatch7(res.next);
            showToast(`Surveyed Lava Tube: ${res.tube.name}`);
          }
        }}
        onRefillO2={() => {
          setMoonBatch7((s) => refillOxygenTank(s));
          showToast("Suit Oxygen Tank Refilled (100%)");
        }}
        onEquipShield={() => {
          setMoonBatch7((s) => equipRadiationShielding(s));
          showToast("Gold-Foil Radiation Shield Equipped!");
        }}
        onClose={() => setShowSurvivalModal(false)}
      />

      {/* PHASES 036–040: LUNAR ROVER, MINING RIGS, RARE CRYSTALS, WATER ICE & METEORS */}
      <MoonMiningRoverModal
        open={showMiningRoverModal}
        state={moonBatch8}
        onSelectRover={(roverId) => {
          setMoonBatch8((s) => ({ ...s, activeRoverId: roverId }));
          showToast("Lunar Rover Deployed!");
        }}
        onToggleHeadlights={() => setMoonBatch8((s) => ({ ...s, headlightsOn: !s.headlightsOn }))}
        onRunMining={(siteId) => {
          const res = runMiningOperation(moonBatch8, siteId);
          if (res.ok && res.site) {
            setMoonBatch8(res.next);
            showToast(`Mined ${res.site.yieldUnits}u ${res.site.oreType}`);
          }
        }}
        onCollectCrystal={(crystalId) => {
          const res = collectRareCrystal(moonBatch8, crystalId);
          if (res.ok && res.crystal) {
            setMoonBatch8(res.next);
            showToast(`Collected ${res.crystal.name} (+${res.crystal.scienceValue} Science)`);
          }
        }}
        onExtractIce={(iceId) => {
          const res = extractWaterIce(moonBatch8, iceId);
          if (res.ok && res.deposit) {
            setMoonBatch8(res.next);
            showToast(`Extracted ${res.deposit.litersYield}L Water Ice!`);
          }
        }}
        onToggleMeteorShower={() =>
          setMoonBatch8((s) => {
            const next = !s.meteorShowerActive;
            showToast(next ? "Meteor Shower Active!" : "Meteor Shower Paused");
            return { ...s, meteorShowerActive: next };
          })
        }
        onRecoverMeteorImpact={() => {
          setMoonBatch8((s) => recoverMeteorImpact(s));
          showToast("Recovered Meteor Chondrite (+4 Ore)");
        }}
        onClose={() => setShowMiningRoverModal(false)}
      />

      {/* PHASES 041–045: LUNAR OBSERVATORY, LABS, WRECKS, ALIEN SIGNALS & COMM TOWERS */}
      <MoonObservatoryCommsModal
        open={showObservatoryModal}
        state={moonBatch9}
        onMapTarget={(targetId) => {
          const res = mapObservatoryTarget(moonBatch9, targetId);
          if (res.ok && res.target) {
            setMoonBatch9(res.next);
            showToast(`Mapped ${res.target.name} (+${res.target.scienceReward} Science)`);
          }
        }}
        onRunExperiment={(labId) => {
          const res = runLabExperiment(moonBatch9, labId);
          if (res.ok && res.lab) {
            setMoonBatch9(res.next);
            showToast(`Lab Complete: ${res.lab.experimentTitle}`);
          }
        }}
        onSalvageWreck={(wreckId) => {
          const res = salvageAbandonedSpacecraft(moonBatch9, wreckId);
          if (res.ok && res.wreck) {
            setMoonBatch9(res.next);
            showToast(`Salvaged ${res.wreck.recoverableParts} parts from ${res.wreck.name}`);
          }
        }}
        onTriangulateSignal={(signalId) => {
          const res = triangulateAlienSignal(moonBatch9, signalId);
          if (res.ok && res.signal) {
            setMoonBatch9(res.next);
            showToast(`Decoded Signal: ${res.signal.decodedFragment}`);
          }
        }}
        onAlignTower={(towerId) => {
          const res = alignCommTower(moonBatch9, towerId);
          if (res.ok && res.tower) {
            setMoonBatch9(res.next);
            showToast(`Aligned ${res.tower.name}!`);
          }
        }}
        onClose={() => setShowObservatoryModal(false)}
      />

      {/* PHASES 046–050: LUNAR ECOSYSTEMS, GRAVITY CHAMBERS, ALIEN CITY, EXPEDITIONS & POLAR BASE */}
      <MoonPolarBaseModal
        open={showPolarBaseModal}
        state={moonBatch10}
        onStudyOrganism={(id) => {
          const res = studyLunarOrganism(moonBatch10, id);
          if (res.ok && res.organism) {
            setMoonBatch10(res.next);
            showToast(`Studied ${res.organism.name} (+${res.organism.scienceReward} Bio-Sci)`);
          }
        }}
        onSolveChamber={(id) => {
          const res = solveGravityChamber(moonBatch10, id);
          if (res.ok && res.chamber) {
            setMoonBatch10(res.next);
            showToast(`Solved ${res.chamber.name} (+${res.chamber.rewardXp} Sci)`);
          }
        }}
        onExploreDistrict={(id) => {
          const res = exploreAlienCityDistrict(moonBatch10, id);
          if (res.ok && res.district) {
            setMoonBatch10(res.next);
            showToast(`Explored ${res.district.name}: ${res.district.ancientTech}`);
          }
        }}
        onLaunchExpedition={(id) => {
          const res = launchSurvivalExpedition(moonBatch10, id);
          if (!res.ok) return res.error ?? "Expedition unavailable.";
          setMoonBatch10(res.next);
          if (res.expedition) showToast(`Completed Expedition: ${res.expedition.name}!`);
          return null;
        }}
        onUpgradeFacility={(id) => {
          const res = upgradePolarFacility(moonBatch10, id);
          if (res.ok && res.facility) {
            setMoonBatch10(res.next);
            showToast(`Upgraded ${res.facility.name} to Lv.${res.nextLevel}`);
          }
        }}
        onClose={() => setShowPolarBaseModal(false)}
      />

      {/* PHASES 051–055: ALIEN SPECIES, TERRITORIES, BOSSES, STEALTH & TRACKING */}
      <MoonAlienCombatModal
        open={showAlienCombatModal}
        state={moonBatch11}
        onCatalogSpecies={(id) => {
          const res = catalogAlienSpecies(moonBatch11, id);
          if (res.ok && res.species) {
            setMoonBatch11(res.next);
            showToast(`Cataloged Species: ${res.species.name}`);
          }
        }}
        onContestTerritory={(id) => {
          const res = contestAlienTerritory(moonBatch11, id);
          if (res.ok && res.territory) {
            setMoonBatch11(res.next);
            showToast(`Pacified Territory: ${res.territory.name}`);
          }
        }}
        onStrikeBoss={() => {
          const res = advanceBossEncounter(moonBatch11, 35);
          if (res.ok) {
            setMoonBatch11(res.next);
            showToast(res.defeated ? "Cryo-Matriarch Leviathan Defeated!" : `Boss Stage ${res.next.bossStage} Engaged!`);
          }
        }}
        onCompleteStealth={(id) => {
          const res = completeStealthMission(moonBatch11, id);
          if (res.ok && res.mission) {
            setMoonBatch11(res.next);
            showToast(`Stealth Cleared: ${res.mission.name}`);
          }
        }}
        onScanTrack={(id) => {
          const res = scanAlienTrack(moonBatch11, id);
          if (res.ok && res.clue) {
            setMoonBatch11(res.next);
            showToast(`Tracked Clue: ${res.clue.name}`);
          }
        }}
        onClose={() => setShowAlienCombatModal(false)}
      />

      {/* PHASES 056–060: PATROLS, CAMOUFLAGE, BASE DEFENCE, RESCUE & INVASION */}
      <MoonDefenseRescueModal
        open={showDefenseModal}
        state={moonBatch12}
        onNeutralizePatrol={(id) => {
          const res = neutralizePatrolSquad(moonBatch12, id);
          if (res.ok && res.squad) {
            setMoonBatch12(res.next);
            showToast(`Neutralized Patrol: ${res.squad.name}`);
          }
        }}
        onRevealCamo={(id) => {
          const res = revealCamouflagedAlien(moonBatch12, id);
          if (res.ok && res.alien) {
            setMoonBatch12(res.next);
            showToast(`Revealed Camouflaged Alien: ${res.alien.name}`);
          }
        }}
        onReinforceDefense={(id) => {
          const res = reinforceBaseDefense(moonBatch12, id);
          if (res.ok && res.emplacement) {
            setMoonBatch12(res.next);
            showToast(`Reinforced: ${res.emplacement.name}`);
          }
        }}
        onRescueResearcher={(id) => {
          const res = rescueResearcher(moonBatch12, id);
          if (res.ok && res.rescue) {
            setMoonBatch12(res.next);
            showToast(`Rescued ${res.rescue.researcherName}!`);
          }
        }}
        onTriggerInvasion={() => {
          setMoonBatch12((s) => ({ ...s, invasionActive: true }));
          showToast("WARNING: Alien Invasion Rift Opened Above Base!");
        }}
        onRepelInvasion={() => {
          setMoonBatch12((s) => repelInvasionWave(s));
          showToast("Invasion Wave Repelled! Sector Restored (+300 Score)");
        }}
        onClose={() => setShowDefenseModal(false)}
      />

      {/* PHASES 061–065: ALIEN NESTS, PEACEFUL SPECIES, GLYPHS, TECH & AI INTEL */}
      <MoonXenobiologyModal
        open={showXenoModal}
        state={moonBatch13}
        onInvestigateNest={(id) => {
          const res = investigateAlienNest(moonBatch13, id);
          if (res.ok && res.nest) {
            setMoonBatch13(res.next);
            showToast(`Investigated ${res.nest.name} (Sample: ${res.nest.sampleName})`);
          }
        }}
        onStudyPeaceful={(id) => {
          const res = studyPeacefulAlien(moonBatch13, id);
          if (res.ok && res.species) {
            setMoonBatch13(res.next);
            showToast(`Observed ${res.species.name}`);
          }
        }}
        onDecodeGlyph={(id) => {
          const res = decodeAlienGlyph(moonBatch13, id);
          if (res.ok && res.glyph) {
            setMoonBatch13(res.next);
            showToast(`Decoded ${res.glyph.symbolName}: "${res.glyph.translatedWord}"`);
          }
        }}
        onCollectTech={(id) => {
          const res = collectAlienTech(moonBatch13, id);
          if (res.ok && res.tech) {
            setMoonBatch13(res.next);
            showToast(`Installed ${res.tech.name}`);
          }
        }}
        onSetAwareness={(lvl) => {
          setMoonBatch13((s) => setEnemyAwareness(s, lvl));
          showToast(`Enemy AI State: ${lvl}`);
        }}
        onClose={() => setShowXenoModal(false)}
      />

      {/* PHASES 066–070: TACTICAL COMBAT, HAZARDS, ZERO-G, DEFENCE OPS & TITAN BOSS */}
      <MoonTacticalOpsModal
        open={showTacticalModal}
        state={moonBatch14}
        onSelectStance={(st) => {
          setMoonBatch14((s) => setTacticalStance(s, st));
          showToast(`Tactical Stance: ${st}`);
        }}
        onTriggerHazard={(id) => {
          const res = triggerEnvironmentalHazard(moonBatch14, id);
          if (res.ok && res.hazard) {
            setMoonBatch14(res.next);
            showToast(`Detonated ${res.hazard.name} (${res.hazard.effect})`);
          }
        }}
        onEngageZeroG={(id) => {
          const res = engageZeroGEncounter(moonBatch14, id);
          if (res.ok && res.zone) {
            setMoonBatch14(res.next);
            showToast(`Zero-G Skirmish Cleared: ${res.zone.name}`);
          }
        }}
        onAdvanceDefence={() => {
          const res = advanceDefenceStage(moonBatch14);
          if (res.ok) {
            setMoonBatch14(res.next);
            showToast(res.completed ? "Alien Defence Operation Complete!" : `Advanced to Defence Stage ${res.next.defenceStage}`);
          }
        }}
        onStrikeLegendary={() => {
          const res = strikeLegendaryBoss(moonBatch14, 50);
          if (res.ok) {
            setMoonBatch14(res.next);
            showToast(res.defeated ? "Astral Dreadnought Titan Vanquished!" : "Orbital Rail-Strike Hit (-50% HP)");
          }
        }}
        onClose={() => setShowTacticalModal(false)}
      />

      {/* PHASES 071–075: NON-LETHAL TOOLS, WEAKNESSES, O2 MISSIONS, CIVILISATION & ECOSYSTEM */}
      <MoonResearchSurvivalModal
        open={showResearchSurvivalModal}
        state={moonBatch15}
        onCaptureNonLethal={(id) => {
          const res = captureOrganismNonLethal(moonBatch15, id);
          if (res.ok && res.tool) {
            setMoonBatch15(res.next);
            showToast(`Contained Specimen via ${res.tool.name}`);
          }
        }}
        onDiscoverWeakness={(id) => {
          const res = discoverEnemyWeakness(moonBatch15, id);
          if (res.ok && res.weakness) {
            setMoonBatch15(res.next);
            showToast(`Weakness Discovered: ${res.weakness.enemyName} -> ${res.weakness.weakness}`);
          }
        }}
        onCompleteO2Mission={(id) => {
          const res = completeOxygenMission(moonBatch15, id);
          if (res.ok && res.mission) {
            setMoonBatch15(res.next);
            showToast(`Completed O2 Mission: ${res.mission.name}`);
          }
        }}
        onArchiveRecord={(id) => {
          const res = archiveCivilisationRecord(moonBatch15, id);
          if (res.ok && res.record) {
            setMoonBatch15(res.next);
            showToast(`Archived: ${res.record.title}`);
          }
        }}
        onSetEcosystem={(b) => {
          setMoonBatch15((s) => setEcosystemBalance(s, b));
          showToast(`Ecosystem Simulation: ${b}`);
        }}
        onClose={() => setShowResearchSurvivalModal(false)}
      />

      {/* PHASES 076–080: STORY DECISIONS, CREW CAMPAIGNS, TRAINING, MITU & GAUTHAM */}
      <MoonStoryCampaignModal
        open={showStoryCampaignModal}
        state={moonBatch16}
        onDecide={(decId, choice) => {
          const res = makeStoryDecision(moonBatch16, decId, choice);
          if (res.ok && res.decision) {
            setMoonBatch16(res.next);
            showToast(`Decision Recorded: ${res.decision.title} (Option ${choice})`);
          }
        }}
        onCompleteCampaign={(id) => {
          const res = completeCharacterCampaign(moonBatch16, id);
          if (res.ok && res.campaign) {
            setMoonBatch16(res.next);
            showToast(`Completed ${res.campaign.character} Campaign: ${res.campaign.title}`);
          }
        }}
        onCompleteTraining={(id) => {
          const res = completeTrainingModule(moonBatch16, id);
          if (res.ok && res.module) {
            setMoonBatch16(res.next);
            showToast(`Training Certified: ${res.module.name}`);
          }
        }}
        onCompleteMituProject={(id) => {
          const res = completeMituProject(moonBatch16, id);
          if (res.ok && res.project) {
            setMoonBatch16(res.next);
            showToast(`Dr. Mitu Research Published: ${res.project.name}`);
          }
        }}
        onCompleteGauthamTask={(id) => {
          const res = completeGauthamOpsTask(moonBatch16, id);
          if (res.ok && res.task) {
            setMoonBatch16(res.next);
            showToast(`Gautham Ops Synced: ${res.task.name}`);
          }
        }}
        onClose={() => setShowStoryCampaignModal(false)}
      />

      {/* PHASES 081–085: LOSH RELATIONSHIP, MEMORY, HIDDEN CHAPTERS, INVESTIGATIONS & MYSTERIES */}
      <MoonMysteryNarrativeModal
        open={showMysteryModal}
        state={moonBatch17}
        onAdvanceLosh={() => {
          const res = advanceLoshChapter(moonBatch17);
          if (res.ok) {
            setMoonBatch17(res.next);
            showToast(`LOSH Chapter ${res.next.loshStage} Unlocked!`);
          }
        }}
        onRecordMemory={(id) => {
          const res = recordCharacterMemory(moonBatch17, id);
          if (res.ok && res.memory) {
            setMoonBatch17(res.next);
            showToast(`${res.memory.character} Memory Synced!`);
          }
        }}
        onUnlockHidden={(id) => {
          const res = unlockHiddenChapter(moonBatch17, id);
          if (res.ok && res.chapter) {
            setMoonBatch17(res.next);
            showToast(`Hidden Chapter Unlocked: ${res.chapter.title}`);
          }
        }}
        onAdvanceInvestigation={() => {
          const res = advanceInvestigation(moonBatch17);
          if (res.ok) {
            setMoonBatch17(res.next);
            showToast(res.solved ? "Investigation Case Concluded!" : `Investigation Step ${res.next.investigationStep}/3`);
          }
        }}
        onDiscoverClue={(id) => {
          const res = discoverMysteryClue(moonBatch17, id);
          if (res.ok && res.clue) {
            setMoonBatch17(res.next);
            showToast(`Logged Cross-World Clue: ${res.clue.clueTitle}`);
          }
        }}
        onClose={() => setShowMysteryModal(false)}
      />

      {/* PHASES 086–090: SECRET RESEARCH, LOST CREW, ANCIENT ARC, TIMED & MULTI-REGION */}
      <MoonOperationsArcModal
        open={showOpsArcModal}
        state={moonBatch18}
        onDecryptFile={(id) => {
          const res = decryptSecretFile(moonBatch18, id);
          if (res.ok && res.file) {
            setMoonBatch18(res.next);
            showToast(`Decrypted Secret File: ${res.file.title}`);
          }
        }}
        onRecoverAstronaut={(id) => {
          const res = recoverLostAstronaut(moonBatch18, id);
          if (res.ok && res.astronaut) {
            setMoonBatch18(res.next);
            showToast(`Rescued Lost Astronaut: ${res.astronaut.name}`);
          }
        }}
        onSynthesizeArc={(id) => {
          const res = synthesizeAlienArc(moonBatch18, id);
          if (res.ok && res.arc) {
            setMoonBatch18(res.next);
            showToast(`Synthesized Ancient Arc: ${res.arc.title}`);
          }
        }}
        onCompleteTimed={(id) => {
          const res = completeTimedChallenge(moonBatch18, id);
          if (res.ok && res.challenge) {
            setMoonBatch18(res.next);
            showToast(`Completed Timed Bonus: ${res.challenge.name}`);
          }
        }}
        onCompleteMultiRegion={(id) => {
          const res = completeMultiRegionCampaign(moonBatch18, id);
          if (res.ok && res.campaign) {
            setMoonBatch18(res.next);
            showToast(`Multi-Region Campaign Cleared: ${res.campaign.title}`);
          }
        }}
        onClose={() => setShowOpsArcModal(false)}
      />

      {/* PHASES 091–095: EXPEDITION CAMPAIGNS, DIFFICULTY, LEGENDARY, OUTCOMES & TRUST */}
      <MoonExpeditionTrustModal
        open={showExpTrustModal}
        state={moonBatch19}
        onAdvanceExpedition={() => {
          const res = advanceExpeditionCampaign(moonBatch19);
          if (res.ok) {
            setMoonBatch19(res.next);
            showToast(res.completed ? "Expedition Extraction Complete!" : "Advanced Expedition Stage!");
          }
        }}
        onSetDifficulty={(tier) => {
          setMoonBatch19((s) => setMissionDifficulty(s, tier));
          showToast(`Difficulty: ${tier}`);
        }}
        onCompleteLegendary={(id) => {
          const res = completeLegendaryMission(moonBatch19, id);
          if (res.ok && res.mission) {
            setMoonBatch19(res.next);
            showToast(`Legendary Reward Claimed: ${res.mission.reward}`);
          }
        }}
        onResolveOutcome={(o) => {
          setMoonBatch19((s) => resolveMissionOutcome(s, o));
          showToast(`Outcome Set: ${o}`);
        }}
        onBoostTrust={(who) => {
          setMoonBatch19((s) => boostCharacterTrust(s, who, 10));
          showToast(`Crew Trust Increased (+10)!`);
        }}
        onClose={() => setShowExpTrustModal(false)}
      />

      {/* PHASES 096–100: CINEMATICS, LOADOUT, REPLAY ARCHIVE, ENDINGS & POST-CAMPAIGN */}
      <MoonEndgameArchiveModal
        open={showEndgameModal}
        state={moonBatch20}
        onPlayCinematic={(id) => {
          const res = playCinematicScene(moonBatch20, id);
          if (res.ok && res.scene) {
            setMoonBatch20(res.next);
            showToast(`Playing Cinematic: ${res.scene.title} (${res.scene.cameraFraming})`);
          }
        }}
        onSelectLoadout={(slot, val) => {
          setMoonBatch20((s) => selectLoadoutItem(s, slot, val));
          showToast(`Equipped ${val}`);
        }}
        onReplayMission={(id) => {
          const res = replayArchivedMission(moonBatch20, id);
          if (res.ok && res.mission) {
            setMoonBatch20(res.next);
            showToast(`Replayed Mission: ${res.mission.name}`);
          }
        }}
        onUnlockEnding={(id) => {
          const res = unlockSecretEnding(moonBatch20, id);
          if (res.ok && res.ending) {
            setMoonBatch20(res.next);
            showToast(`Secret Ending Unlocked: ${res.ending.title}`);
          }
        }}
        onAdvancePostCampaign={(id) => {
          const res = advancePostCampaign(moonBatch20, id);
          if (res.ok && res.chapter) {
            setMoonBatch20(res.next);
            showToast(`Completed Post-Campaign: ${res.chapter.title}`);
          }
        }}
        onClose={() => setShowEndgameModal(false)}
      />

      {/* PHASES 101–105: REX, DR. MITU, GAUTHAM, LOSH & NPC VOICE SYSTEMS */}
      <MoonVoiceCommsModal
        open={showVoiceCommsModal}
        state={moonBatch21}
        onPlayLine={(line) => {
          const res = triggerVoiceCue(moonBatch21, line.id);
          if (res.ok) {
            setMoonBatch21(res.next);
            showToast(`🎙️ ${line.speakerName}: "${line.text}"`);
            EARTH_VOICE_ENGINE.speak({
              speaker: line.speakerName,
              text: line.text,
              mood: "normal",
              lang: moonBatch22.language === "ta" ? "ta" : "en",
              muted: moonBatch21.voiceMuted,
            });
          }
        }}
        onToggleMute={() => setMoonBatch21((s) => toggleVoiceMute(s))}
        onClose={() => setShowVoiceCommsModal(false)}
      />

      {/* PHASES 106–110: REGIONAL LANGUAGE, SUBTITLES, LIP SYNC, REACTIONS & SUIT BREATHING */}
      <MoonLocalizationAudioModal
        open={showLocalizationModal}
        state={moonBatch22}
        onChangeLanguage={(lang) => {
          setMoonBatch22((s) => ({ ...s, language: lang }));
          showToast(`Dialogue Language: ${lang.toUpperCase()}`);
        }}
        onToggleSubtitles={() => setMoonBatch22((s) => ({ ...s, subtitlesEnabled: !s.subtitlesEnabled }))}
        onChangeSubtitleSize={(sz) => setMoonBatch22((s) => ({ ...s, subtitleSize: sz }))}
        onToggleLipSync={() => setMoonBatch22((s) => ({ ...s, lipSyncActive: !s.lipSyncActive }))}
        onTriggerReaction={(tr) => {
          const res = triggerContextualReaction(moonBatch22, tr);
          if (res.ok && res.reaction) {
            setMoonBatch22(res.next);
            showToast(`Rex (${res.reaction.trigger}): "${res.reaction.line}"`);
          } else {
            showToast("Reaction on cooldown to avoid repetition.");
          }
        }}
        onChangeExertion={(lvl) => {
          setMoonBatch22((s) => ({ ...s, exertionLevel: lvl }));
          showToast(`Spacesuit Respiration: ${lvl}`);
        }}
        onClose={() => setShowLocalizationModal(false)}
      />

      {/* PHASES 111–115: COMBAT VOICE, MITU RADIO, EMERGENCY NET & NPC ROUTINES */}
      <MoonRadioRoutinesModal
        open={showRadioRoutinesModal}
        state={moonBatch23}
        onTriggerCombatCue={(id) => {
          const res = triggerCombatVoice(moonBatch23, id);
          if (res.ok && res.cue) {
            setMoonBatch23(res.next);
            showToast(`⚔️ ${res.cue.category}: "${res.cue.line}"`);
          }
        }}
        onTuneRadio={(id) => {
          const res = tuneMituRadio(moonBatch23, id);
          if (res.ok && res.radio) {
            setMoonBatch23(res.next);
            showToast(`📡 ${res.radio.title}: "${res.radio.line}"`);
          }
        }}
        onBroadcastEmergency={(id) => {
          const res = broadcastEmergencyAlert(moonBatch23, id);
          if (res.ok && res.broadcast) {
            setMoonBatch23(res.next);
            showToast(`🚨 [${res.broadcast.code}] ${res.broadcast.message}`);
          }
        }}
        onChangePeriod={(p) => {
          setMoonBatch23((s) => ({ ...s, routinePeriod: p }));
          showToast(`NPC Schedule: ${p}`);
        }}
        onClose={() => setShowRadioRoutinesModal(false)}
      />

      {/* PHASES 116–120: NPC RECOGNITION, COMPANIONS, FRIENDSHIP, EXPRESSIONS & ENV VOICE */}
      <MoonCompanionBondModal
        open={showCompanionBondModal}
        state={moonBatch24}
        onSetRank={(r) => {
          setMoonBatch24((s) => ({ ...s, recognitionRank: r }));
          showToast(`Recognition Rank: ${r}`);
        }}
        onSelectCompanion={(id) => {
          setMoonBatch24((s) => ({ ...s, activeCompanionId: id }));
          showToast("Companion Support Drone Assigned!");
        }}
        onCompleteFriendship={(id) => {
          const res = completeFriendshipMission(moonBatch24, id);
          if (res.ok && res.mission) {
            setMoonBatch24(res.next);
            showToast(`Friendship Bonded: ${res.mission.title}`);
          }
        }}
        onSetExpression={(ex) => {
          setMoonBatch24((s) => ({ ...s, expression: ex }));
          showToast(`Facial Expression: ${ex}`);
        }}
        onTriggerEnvVoice={(id) => {
          const ev = ENV_VOICE_REACTIONS.find((x) => x.id === id);
          if (ev) {
            setMoonBatch24((s) => ({ ...s, lastEnvReactionId: id }));
            showToast(ev.line);
          }
        }}
        onClose={() => setShowCompanionBondModal(false)}
      />

      {/* PHASES 121–125: ALIEN AUDIO, VEHICLE VOICE, AI NPC, ASSISTANT & DIALOGUE DB */}
      <MoonAiAssistantModal
        open={showAiAssistantModal}
        state={moonBatch25}
        onPlayAlienAudio={(id) => {
          setMoonBatch25((s) => ({ ...s, lastAlienAudioId: id }));
          showToast("Emitted Alien Harmonic Audio Pattern");
        }}
        onPlayVehicleAlert={(id) => {
          setMoonBatch25((s) => ({ ...s, lastVehicleAlertId: id }));
          showToast("Vehicle Cockpit Voice Alert Dispatched");
        }}
        onQueryAiNpc={(topic) => {
          setMoonBatch25((s) => queryOptionalAiNpc(s, topic));
          showToast(`Queried Optional AI Archivist (${topic})`);
        }}
        onSelectAssistantTip={(id) => {
          setMoonBatch25((s) => ({ ...s, activeAssistantTipId: id }));
          showToast("Mission Assistant Tip Updated");
        }}
        onResolveDbRecord={(id) => {
          const res = resolveDialoguePlayback(moonBatch25, id);
          if (res.ok) {
            setMoonBatch25(res.next);
            showToast(`DB Playback: "${res.text}"`);
          }
        }}
        onClose={() => setShowAiAssistantModal(false)}
      />

      {/* PHASES 126–130: FUTURISTIC CARS, MOTORCYCLES, SPORTS GT, AUTO-TAXIS & BUSES */}
      <MoonVehiclesTransitModal
        open={showVehiclesTransitModal}
        state={moonBatch26}
        onSelectVehicle={(id) => {
          setMoonBatch26((s) => selectGroundVehicle(s, id));
          showToast(`Selected Vehicle: ${id}`);
        }}
        onRunSportsTrial={() => {
          setMoonBatch26((s) => runSportsTimeTrial(s));
          showToast("Completed Wildarion Apex GT Sprint!");
        }}
        onBookTaxi={(id) => {
          setMoonBatch26((s) => bookAutonomousTaxi(s, id));
          showToast("Autonomous EV Taxi Summoned!");
        }}
        onBoardBus={(id) => {
          setMoonBatch26((s) => boardTransitBus(s, id));
          showToast("Boarded Futuristic City Bus!");
        }}
        onClose={() => setShowVehiclesTransitModal(false)}
      />

      {/* PHASES 131–135: EMERGENCY FLEET, ROVERS, HEAVY MINING, HOVERCRAFT & MAGLEV */}
      <MoonSpecialVehiclesModal
        open={showSpecialVehiclesModal}
        state={moonBatch27}
        onDispatchEmergency={(id) => {
          setMoonBatch27((s) => deployEmergencyFleetUnit(s, id));
          showToast("Emergency Response Unit Dispatched!");
        }}
        onSelectRover={(id) => {
          setMoonBatch27((s) => ({ ...s, activeRoverId: id }));
          showToast(`Deployed Specialist Rover: ${id}`);
        }}
        onOperateMiner={(id) => {
          setMoonBatch27((s) => operateHeavyMiner(s, id));
          showToast("Heavy Mining Cycle Complete!");
        }}
        onSetHoverAlt={(m) => {
          setMoonBatch27((s) => setHoverAltitude(s, m));
          showToast(`Hovercraft Altitude: ${m.toFixed(1)}m`);
        }}
        onRideMaglev={(id) => {
          setMoonBatch27((s) => ({ ...s, activeMaglevId: id }));
          showToast("Boarded Experimental Maglev Line!");
        }}
        onClose={() => setShowSpecialVehiclesModal(false)}
      />

      {/* PHASES 136–140: AERIAL DRONES, PERSONAL/CARGO/INTERPLANETARY CRAFT & INTERIOR */}
      <MoonSpacecraftModal
        open={showSpacecraftModal}
        state={moonBatch28}
        onDeployDrone={(mode) => {
          setMoonBatch28((s) => deployAerialDrone(s, mode));
          showToast(`Aerial Drone Deployed (${mode})`);
        }}
        onTogglePersonalFlight={() =>
          setMoonBatch28((s) => {
            const next = !s.personalInFlight;
            showToast(next ? "Starling Interceptor Launched!" : "Starling Interceptor Docked");
            return { ...s, personalInFlight: next };
          })
        }
        onLoadCargo={(id) => {
          setMoonBatch28((s) => loadCargoSpacecraft(s, id));
          showToast("Loaded Freighter Cargo!");
        }}
        onCalibrateSystem={(id) => {
          setMoonBatch28((s) => calibrateInterplanetarySystem(s, id));
          showToast("Interplanetary System Calibrated!");
        }}
        onInspectRoom={(id) => {
          setMoonBatch28((s) => inspectInteriorRoom(s, id));
          showToast("Spacecraft Interior Deck Inspected!");
        }}
        onClose={() => setShowSpacecraftModal(false)}
      />

      {/* PHASES 141–145: INTERACTIVE COCKPIT, LAUNCH/LAND, SPACE NAV, FUEL & REPAIR */}
      <MoonCockpitFlightModal
        open={showCockpitFlightModal}
        state={moonBatch29}
        onToggleSwitch={(key) => {
          setMoonBatch29((s) => toggleCockpitSwitch(s, key));
          showToast(`Cockpit Switch Toggled: ${key}`);
        }}
        onAdvanceFlight={() => {
          setMoonBatch29((s) => advanceFlightSequence(s));
          showToast("Advanced Launch & Landing Sequence!");
        }}
        onSelectDestination={(id) => {
          setMoonBatch29((s) => ({ ...s, selectedDestinationId: id }));
          showToast("Space Navigation Course Plotted!");
        }}
        onRefuel={() => {
          setMoonBatch29((s) => refuelAndRecharge(s));
          showToast("Propellant & Energy Core at 100%!");
        }}
        onRepairHull={() => {
          setMoonBatch29((s) => repairVehicleHull(s));
          showToast("Hull & Thermal Tiles Repaired (100%)!");
        }}
        onClose={() => setShowCockpitFlightModal(false)}
      />

      <MoonGarageRacingModal
        open={showGarageModal}
        state={moonBatch30}
        onSelectPaint={(hex) => setMoonBatch30((prev) => ({ ...prev, paintHex: hex }))}
        onSelectUnderglow={(hex) => setMoonBatch30((prev) => ({ ...prev, underglowHex: hex }))}
        onInstallUpgrade={(id) => setMoonBatch30((prev) => installGarageUpgrade(prev, id))}
        onCompleteRace={(id) => setMoonBatch30((prev) => completeRacingEvent(prev, id))}
        onCompleteRescue={(id) => setMoonBatch30((prev) => completeSpaceRescueOp(prev, id))}
        onClose={() => setShowGarageModal(false)}
      />

      <MoonBaseHqModal
        open={showHqModal}
        state={moonBatch31}
        onExpandHq={(id) => setMoonBatch31((prev) => expandHqModule(prev, id))}
        onUpgradeLab={(id) => setMoonBatch31((prev) => upgradeResearchLab(prev, id))}
        onPlaceQuartersItem={(id) => setMoonBatch31((prev) => placeQuartersItem(prev, id))}
        onSetQuartersTheme={(hex) => setMoonBatch31((prev) => setQuartersTheme(prev, hex))}
        onAssembleProject={(id) => setMoonBatch31((prev) => assembleWorkshopProject(prev, id))}
        onProcessMaterial={(id) => setMoonBatch31((prev) => processRawMaterial(prev, id))}
        onClose={() => setShowHqModal(false)}
      />

      <MoonCraftingTechModal
        open={showCraftingTechModal}
        state={moonBatch32}
        onToggleExtractor={(id) => setMoonBatch32((prev) => toggleExtractorActive(prev, id))}
        onHarvestExtractor={(id) => setMoonBatch32((prev) => harvestExtractor(prev, id))}
        onMaintainExtractor={(id) => setMoonBatch32((prev) => maintainExtractor(prev, id))}
        onCraftItem={(id) => setMoonBatch32((prev) => craftAdvancedItem(prev, id))}
        onRefineMineral={(id) => setMoonBatch32((prev) => refineRareMineral(prev, id))}
        onUnlockTech={(id) => setMoonBatch32((prev) => unlockTechNode(prev, id))}
        onRunExperiment={(id) => setMoonBatch32((prev) => executeBatch32LabExperiment(prev, id))}
        onClose={() => setShowCraftingTechModal(false)}
      />

      <MoonHabitatSuitModal
        open={showHabitatSuitModal}
        state={moonBatch33}
        onManufacture={(id) => setMoonBatch33((prev) => manufactureGear(prev, id))}
        onEquipSuitMod={(id) => setMoonBatch33((prev) => equipSuitMod(prev, id))}
        onSetSuitTrim={(hex) => setMoonBatch33((prev) => setSuitTrimHex(prev, hex))}
        onEquipSlot={(slot, itemId) => setMoonBatch33((prev) => equipStorageSlot(prev, slot, itemId))}
        onConstructHabitat={(id) => setMoonBatch33((prev) => constructHabitatModule(prev, id))}
        onMaintainHabitat={(id) => setMoonBatch33((prev) => maintainHabitatModule(prev, id))}
        onRunO2={(id) => setMoonBatch33((prev) => runOxygenDistribution(prev, id))}
        onClose={() => setShowHabitatSuitModal(false)}
      />

      <MoonUtilityColonyModal
        open={showUtilityColonyModal}
        state={moonBatch34}
        onCleanSolar={() => setMoonBatch34((prev) => cleanSolarArray(prev))}
        onHarvestSolar={(id) => setMoonBatch34((prev) => harvestSolarPower(prev, id))}
        onPurifyWater={(liters) => setMoonBatch34((prev) => purifyLunarWater(prev, liters))}
        onHarvestCrop={(id) => setMoonBatch34((prev) => harvestGreenhouseCrop(prev, id))}
        onAssignRobot={(id, role) => setMoonBatch34((prev) => assignRobotRole(prev, id, role))}
        onAnalyzeData={(id) => setMoonBatch34((prev) => analyzeResearchDataset(prev, id))}
        onClose={() => setShowUtilityColonyModal(false)}
      />

      <MoonMuseumSecurityModal
        open={showMuseumSecurityModal}
        state={moonBatch35}
        onInstallEngine={(id) => setMoonBatch35((prev) => installEngineUpgrade(prev, id))}
        onInstallNav={(id) => setMoonBatch35((prev) => installNavUpgrade(prev, id))}
        onActivateSecurity={(id) => setMoonBatch35((prev) => activateSecuritySystem(prev, id))}
        onRunDrill={() => setMoonBatch35((prev) => runPerimeterDrill(prev))}
        onCurateExhibit={(id) => setMoonBatch35((prev) => curateExhibitionDisplay(prev, id))}
        onUnlockMilestone={(id) => setMoonBatch35((prev) => unlockMuseumMilestone(prev, id))}
        onClose={() => setShowMuseumSecurityModal(false)}
      />

      <MoonCommunityEventsModal
        open={showCommunityEventsModal}
        state={moonBatch36}
        onLaunchExpedition={(id) => setMoonBatch36((prev) => launchSoloSimulatedExpedition(prev, id))}
        onSetSquadSize={(sz) => setMoonBatch36((prev) => setBossSquadSize(prev, sz))}
        onEngageBoss={(id) => setMoonBatch36((prev) => engageScaledBoss(prev, id))}
        onContributeChallenge={(id, amt) => setMoonBatch36((prev) => contributeToChallenge(prev, id, amt))}
        onClaimMilestone={(id) => setMoonBatch36((prev) => claimGlobalMilestone(prev, id))}
        onCompleteScienceEvent={(id) => setMoonBatch36((prev) => completeScienceEvent(prev, id))}
        onClose={() => setShowCommunityEventsModal(false)}
      />

      <MoonRacingPhotoModal
        open={showRacingPhotoModal}
        state={moonBatch37}
        onRecordRoverLap={(id, t) => setMoonBatch37((prev) => recordRoverLap(prev, id, t))}
        onCompleteFlight={(id) => setMoonBatch37((prev) => completeFlightChallenge(prev, id))}
        onUpdateCamera={(z, ev, grid) => setMoonBatch37((prev) => updateCameraSettings(prev, z, ev, grid))}
        onCapturePhoto={(title, loc, tag) => setMoonBatch37((prev) => captureExpeditionPhoto(prev, title, loc, tag))}
        onToggleFavorite={(id) => setMoonBatch37((prev) => toggleFavoritePhoto(prev, id))}
        onDeletePhoto={(id) => setMoonBatch37((prev) => deleteGalleryPhoto(prev, id))}
        onPinEvidence={(id) => setMoonBatch37((prev) => pinDiscoveryEvidence(prev, id))}
        onClose={() => setShowRacingPhotoModal(false)}
      />

      <MoonCoopSpeedrunModal
        open={showCoopSpeedrunModal}
        state={moonBatch38}
        onContributeResearch={(id, amt) => setMoonBatch38((prev) => contributeResearchProject(prev, id, amt))}
        onBuildCoopStage={(id) => setMoonBatch38((prev) => buildCoopBaseStage(prev, id))}
        onCompleteTeamRescue={(id) => setMoonBatch38((prev) => completeTeamRescue(prev, id))}
        onRecordSpeedrun={(id, t) => setMoonBatch38((prev) => recordSpeedrunAttempt(prev, id, t))}
        onClose={() => setShowCoopSpeedrunModal(false)}
      />

      <MoonProfileStatsModal
        open={showProfileStatsModal}
        state={moonBatch39}
        onCompleteWeekly={(id) => setMoonBatch39((prev) => completeWeeklyChallenge(prev, id))}
        onReplaySeasonal={(id) => setMoonBatch39((prev) => replaySeasonalEvent(prev, id))}
        onUpdateProfile={(c, t, hex) => setMoonBatch39((prev) => updatePlayerProfileCard(prev, c, t, hex))}
        onUnlockBadge={(id) => setMoonBatch39((prev) => unlockAchievementBadge(prev, id))}
        onRecordStat={(k, d) => setMoonBatch39((prev) => recordExpeditionStat(prev, k, d))}
        onClose={() => setShowProfileStatsModal(false)}
      />

      <MoonSocialCalendarModal
        open={showSocialCalendarModal}
        state={moonBatch40}
        onSetPrivacy={(lvl) => setMoonBatch40((prev) => setComparisonPrivacy(prev, lvl))}
        onSetSpectatorCam={(camId) => setMoonBatch40((prev) => setSpectatorCamera(prev, camId))}
        onSubmitSuggestion={(title, reg) => setMoonBatch40((prev) => submitMissionSuggestion(prev, title, reg))}
        onSolvePuzzle={(id) => setMoonBatch40((prev) => solveCoopPuzzle(prev, id))}
        onToggleReminder={(id) => setMoonBatch40((prev) => toggleCalendarReminder(prev, id))}
        onClose={() => setShowSocialCalendarModal(false)}
      />

      <MoonAtmosphereTechModal
        open={showAtmosphereTechModal}
        state={moonBatch41}
        onSetWeather={(id) => setMoonBatch41((prev) => setWeatherPreset(prev, id))}
        onSetRainQuality={(tier) => setMoonBatch41((prev) => setRainQuality(prev, tier))}
        onToggleFog={() => setMoonBatch41((prev) => toggleVolumetricFog(prev))}
        onSetLightingQuality={(tier) => setMoonBatch41((prev) => setLightingRigQuality(prev, tier))}
        onSetDaylight={(id) => setMoonBatch41((prev) => setDaylightPhase(prev, id))}
        onClose={() => setShowAtmosphereTechModal(false)}
      />

      <MoonPhysicsAudioModal
        open={showPhysicsAudioModal}
        state={moonBatch42}
        onSetSuspension={(id) => setMoonBatch42((prev) => setSuspensionProfile(prev, id))}
        onToggleFootprints={() => setMoonBatch42((prev) => toggleFootprintsEnabled(prev))}
        onStepSurface={(s) => setMoonBatch42((prev) => recordFootprintStep(prev, s))}
        onSetSlope={(deg) => setMoonBatch42((prev) => setTerrainSlopeAngle(prev, deg))}
        onSetSpatialAudio={(id) => setMoonBatch42((prev) => setSpatialAudioEnv(prev, id))}
        onTriggerRipple={() => setMoonBatch42((prev) => triggerWaterRipple(prev))}
        onSetWaterQuality={(q) => setMoonBatch42((prev) => setWaterQuality(prev, q))}
        onClose={() => setShowPhysicsAudioModal(false)}
      />

      <MoonEnvPhysicsModal
        open={showEnvPhysicsModal}
        state={moonBatch43}
        onSetWind={(w) => setMoonBatch43((prev) => setVegetationWind(prev, w))}
        onSetVegLod={(distM) => setMoonBatch43((prev) => setVegetationLod(prev, distM))}
        onSetCrowd={(m) => setMoonBatch43((prev) => setCrowdMode(prev, m))}
        onFractureProp={(id) => setMoonBatch43((prev) => fractureWorldProp(prev, id))}
        onPushObject={(id, f) => setMoonBatch43((prev) => applyObjectImpulse(prev, id, f))}
        onSetShadowTier={(t) => setMoonBatch43((prev) => setShadowTier(prev, t))}
        onClose={() => setShowEnvPhysicsModal(false)}
      />

      <MoonVisorCockpitModal
        open={showVisorCockpitModal}
        state={moonBatch44}
        onInspect={(id) => setMoonBatch44((prev) => inspectArtifact(prev, id))}
        onSetCoating={(id) => setMoonBatch44((prev) => setVisorCoating(prev, id))}
        onToggleVisorFx={() => setMoonBatch44((prev) => toggleVisorFx(prev))}
        onWipeVisor={() => setMoonBatch44((prev) => wipeVisorClean(prev))}
        onRepairSuit={() => setMoonBatch44((prev) => repairSpacesuit(prev))}
        onSetInstrumentMode={(m) => setMoonBatch44((prev) => setInstrumentMode(prev, m))}
        onClose={() => setShowVisorCockpitModal(false)}
      />

      <MoonHoloImmersionModal
        open={showHoloImmersionModal}
        state={moonBatch45}
        onSetHoloScreen={(s) => setMoonBatch45((prev) => setActiveHoloScreen(prev, s))}
        onDiscoverClue={(id) => setMoonBatch45((prev) => discoverStoryClue(prev, id))}
        onGenerateMission={(seed) => setMoonBatch45((prev) => generateControlledMission(prev, seed))}
        onUpdateVr={(c, deg) => setMoonBatch45((prev) => updateVrReadinessConfig(prev, c, deg))}
        onEmitEvent={(ev) => setMoonBatch45((prev) => emitImmersionEvent(prev, ev))}
        onClose={() => setShowHoloImmersionModal(false)}
      />

      <MoonEndgame36Modal
        open={showEndgame36Modal}
        state={moonBatch46}
        onCompleteMonth={(m) => setMoonBatch46((prev) => completeJourneyMonth(prev, m))}
        onAdvanceRank={() => setMoonBatch46((prev) => advanceMasteryRank(prev))}
        onCollectRegional={(id) => setMoonBatch46((prev) => collectRegionalDiscovery(prev, id))}
        onCollectLegendary={(id) => setMoonBatch46((prev) => collectLegendaryItem(prev, id))}
        onUnlockAlienTech={(id) => setMoonBatch46((prev) => unlockAlienTechItem(prev, id))}
        onClose={() => setShowEndgame36Modal(false)}
      />

      <MoonArchiveFlagshipModal
        open={showArchiveFlagshipModal}
        state={moonBatch47}
        onDecodeArchive={(id) => setMoonBatch47((prev) => decodeArchiveRecord(prev, id))}
        onCompleteMastery={(id) => setMoonBatch47((prev) => completeMasteryResearch(prev, id))}
        onAdvanceFlagship={() => setMoonBatch47((prev) => advanceLegendaryCraftStage(prev))}
        onLaunchPostExp={(id) => setMoonBatch47((prev) => launchPostExpedition(prev, id))}
        onStartNgPlus={(diff) => setMoonBatch47((prev) => startNewGamePlusRun(prev, diff))}
        onClose={() => setShowArchiveFlagshipModal(false)}
      />

      <MoonSurvivalExpansionsModal
        open={showSurvivalExpansionsModal}
        state={moonBatch48}
        onToggleSurvival={() => setMoonBatch48((prev) => toggleSurvivalExpeditionMode(prev))}
        onTogglePermadeath={() => setMoonBatch48((prev) => togglePermadeathOptIn(prev))}
        onClaimRotating={(id) => setMoonBatch48((prev) => claimRotatingChallenge(prev, id))}
        onUnlockMonthly={(id) => setMoonBatch48((prev) => unlockMonthlyChapter(prev, id))}
        onActivateQuarterly={(id) => setMoonBatch48((prev) => activateQuarterlyExpansion(prev, id))}
        onClose={() => setShowSurvivalExpansionsModal(false)}
      />

      <MoonJournalMuseumModal
        open={showJournalMuseumModal}
        state={moonBatch49}
        onJoinEvent={(id) => setMoonBatch49((prev) => joinSeasonalWorldEvent(prev, id))}
        onInvestigateMystery={(id) => setMoonBatch49((prev) => investigateMysteryStage(prev, id))}
        onCatalogAlien={(id) => setMoonBatch49((prev) => catalogRareAlien(prev, id))}
        onRecordJournal={(id) => setMoonBatch49((prev) => recordJournalEntry(prev, id))}
        onCurateHall={(id) => setMoonBatch49((prev) => curateMuseumHall(prev, id))}
        onClose={() => setShowJournalMuseumModal(false)}
      />

      <MoonMasteryUniverseModal
        open={showMasteryUniverseModal}
        state={moonBatch50}
        onCompleteVehicle={(id) => setMoonBatch50((prev) => completeVehicleMastery(prev, id))}
        onLevelSkill={(id) => setMoonBatch50((prev) => levelUpSkillTrack(prev, id))}
        onAdvanceSecret={(id) => setMoonBatch50((prev) => advanceSecretChain(prev, id))}
        onLaunchInterplanetary={(id) => setMoonBatch50((prev) => launchInterplanetaryExpedition(prev, id))}
        onRegisterExpansion={(n, k) => setMoonBatch50((prev) => registerUniverseExpansion(prev, n, k))}
        onClose={() => setShowMasteryUniverseModal(false)}
      />

      <MoonHostingOpsModal
        open={showHostingOpsModal}
        state={moonBatch51}
        onSelectEnv={(env) => setMoonBatch51((prev) => selectHostingEnvironment(prev, env))}
        onInvalidateCache={() => setMoonBatch51((prev) => invalidateCdnBundles(prev))}
        onValidateApi={() => setMoonBatch51((prev) => validateApiRequestCount(prev, 1, 60).next)}
        onSetPrivacy={(m) => setMoonBatch51((prev) => setAccountPrivacyMode(prev, m))}
        onResolveSaveConflict={() => setMoonBatch51((prev) => resolveSaveConflictSafe(prev))}
        onClose={() => setShowHostingOpsModal(false)}
      />

      <MoonLiveOpsModal
        open={showLiveOpsModal}
        state={moonBatch52}
        onMigrateDb={() => setMoonBatch52((prev) => applyDbMigration(prev))}
        onRunMpAudit={() => setMoonBatch52((prev) => runMpSecurityAudit(prev))}
        onVerifyCiGate={(id) => setMoonBatch52((prev) => verifyCiGate(prev, id))}
        onExecuteRestoreDrill={() => setMoonBatch52((prev) => executeRestoreDrill(prev))}
        onPublishAnnouncement={(m) => setMoonBatch52((prev) => publishLiveAnnouncement(prev, m))}
        onClose={() => setShowLiveOpsModal(false)}
      />

      {/* PHASE 9: AAA GRAPHICS, DAY/NIGHT, WEATHER & VEHICLE CUSTOMIZER */}
      {showAtmosModal && (
        <EnvironmentPanelModal
          quality={quality}
          timeMode={timeMode}
          weather={weather}
          vehicleStyle={vehicleStyle}
          onChangeQuality={setQuality}
          onChangeTimeMode={setTimeMode}
          onChangeWeather={setWeather}
          onChangeVehicleStyle={setVehicleStyle}
          onClose={() => setShowAtmosModal(false)}
        />
      )}

      {/* PHASE 9E-9H: INTERIORS, WILDLIFE PHOTOS, STORY CHAPTERS & BUSINESS SIM */}
      {showLifeModal && (
        <Phase9LifeModal
          playerPos={playerPos}
          coins={(user?.lunarCoins ?? 0) + earnedCoins}
          photoIds={photoIds}
          completedChapters={completedChapters}
          businesses={businesses}
          onInteriorAction={(act, intName) => {
            if (act.costCoins > 0) {
              if ((user?.lunarCoins ?? 0) + earnedCoins < act.costCoins) return;
              setEarnedCoins((c) => c - act.costCoins);
            }
            if (act.effect === "heal") setPlayerHp(100);
            if (act.effect === "energy") {
              setPlayerEnergy(100);
              setSessionXp((x) => x + 40);
            }
            if (act.effect === "tickets") setParkTickets((t) => t + act.amount);
            if (act.effect === "coins") setEarnedCoins((c) => c + act.amount);
            if (act.effect === "xp") setSessionXp((x) => x + act.amount);
            playSfx("success");
            showToast(`${intName}: ${act.rewardText}!`);
          }}
          onSnapPhoto={(target) => {
            if (photoIds.includes(target.id)) return;
            setPhotoIds((prev) => [...prev, target.id]);
            setEarnedCoins((c) => c + target.rewardCoins);
            setSessionXp((x) => x + target.rewardXp);
            setParkTickets((t) => t + target.rewardTickets);
            playSfx("success");
            showToast(`📸 Snapped ${target.emoji} ${target.name}! +${target.rewardCoins} 🪙 • +${target.rewardTickets} 🎟️`);
          }}
          onCompleteChapter={(ch) => {
            if (!completedChapters.includes(ch.id)) {
              setCompletedChapters((prev) => [...prev, ch.id]);
              setSessionXp((x) => x + ch.rewardXp);
              setEarnedCoins((c) => c + ch.rewardCoins);
              setParkTickets((t) => t + ch.rewardTickets);
              showToast(`🎬 Chapter ${ch.number} Complete! +${ch.rewardXp} XP • +${ch.rewardCoins} 🪙`);
            }
            playSfx("success");
          }}
          onSetWaypoint={(pos, label) => {
            setCustomWaypoint(pos);
            setCustomWaypointLabel(label);
            setShowLifeModal(false);
            playSfx("click");
            showToast(`📍 Waypoint set: ${label}`);
          }}
          onBusinessBuyOrUpgrade={(bizId, cost) => {
            if ((user?.lunarCoins ?? 0) + earnedCoins < cost) return;
            setEarnedCoins((c) => c - cost);
            setBusinesses((prev) => {
              const cur = prev[bizId] ?? { level: 0, staff: 0 };
              return { ...prev, [bizId]: { ...cur, level: Math.min(5, cur.level + 1) } };
            });
            setReputation((r) => r + 15);
            playSfx("success");
            showToast("💼 Business upgraded! Payout increased!");
          }}
          onBusinessHireStaff={(bizId, cost) => {
            if ((user?.lunarCoins ?? 0) + earnedCoins < cost) return;
            setEarnedCoins((c) => c - cost);
            setBusinesses((prev) => {
              const cur = prev[bizId] ?? { level: 1, staff: 0 };
              return { ...prev, [bizId]: { ...cur, staff: Math.min(3, cur.staff + 1) } };
            });
            playSfx("success");
            showToast("👥 Staff hired! Business efficiency boosted!");
          }}
          onCollectAllBusiness={(amount) => {
            setEarnedCoins((c) => c + amount);
            playSfx("success");
            showToast(`🪙 Collected +${amount} Lunar Coins from your Business Empire!`);
          }}
          onClose={() => setShowLifeModal(false)}
        />
      )}

      {/* PHASE 10: BOT VIPE COMPANION & PLANETARY EXPLORATION SHUTTLE */}
      {showBotModal && (
        <BotVipeAndPlanetsModal
          playerPos={playerPos}
          coins={(user?.lunarCoins ?? 0) + earnedCoins}
          expeditions={expeditions}
          openedChestIds={openedChestIds}
          botUpgrades={botUpgrades}
          exploredPlanets={exploredPlanets}
          onBuyBotUpgrade={(id, cost) => {
            if ((user?.lunarCoins ?? 0) + earnedCoins < cost) return;
            setEarnedCoins((c) => c - cost);
            setBotUpgrades((prev) => (prev.includes(id) ? prev : [...prev, id]));
            playSfx("success");
            showToast("🤖 Bot Vipe upgraded!");
          }}
          onScanSweep={(bonusCoins, healBonus) => {
            if (bonusCoins > 0) setEarnedCoins((c) => c + bonusCoins);
            if (healBonus) {
              setPlayerHp(100);
              setPlayerEnergy(100);
            }
          }}
          onLaunchPlanet={(planet) => {
            const firstTime = !exploredPlanets.includes(planet.id);
            if (firstTime) setExploredPlanets((prev) => [...prev, planet.id]);
            const mult = firstTime ? 1 : 0.45;
            const cGain = Math.round(planet.rewardCoins * mult);
            const xGain = Math.round(planet.rewardXp * mult);
            const tGain = Math.round(planet.rewardTickets * mult);
            setEarnedCoins((c) => c + cGain);
            setSessionXp((x) => x + xGain);
            setParkTickets((t) => t + tGain);
            playSfx("success");
            showToast(`${planet.emoji} ${planet.name} surveyed! +${cGain} 🪙 • +${xGain} XP`);
          }}
          onSetWaypoint={(pos, label) => {
            setCustomWaypoint(pos);
            setCustomWaypointLabel(label);
            showToast(`📡 Waypoint set: ${label}`);
          }}
          onClose={() => setShowBotModal(false)}
        />
      )}

      {/* MILESTONES 7-9: CRAFTING, RACING & ACHIEVEMENTS MODAL */}
      {showCraftModal && (
        <CraftAndSocialModal
          inventory={invMap}
          claimedAchievementIds={claimedExpAchievements}
          bestLapSec={bestLapSec}
          builtBaseModules={builtBaseModules}
          coins={(user?.lunarCoins ?? 0) + earnedCoins}
          onUpgradeBaseModule={(id, costCoins, name) => {
            if ((user?.lunarCoins ?? 0) + earnedCoins < costCoins) return;
            setEarnedCoins((c) => c - costCoins);
            setBuiltBaseModules((prev) => {
              const nextLvl = (prev[id] ?? 0) + 1;
              const next = { ...prev, [id]: nextLvl };
              try {
                const existing = JSON.parse(localStorage.getItem("moonpaati_space_exp_v1") ?? "{}");
                localStorage.setItem(
                  "moonpaati_space_exp_v1",
                  JSON.stringify({ ...existing, builtBaseModules: next })
                );
              } catch {
                // ignore storage errors
              }
              showToast(`🏗️ ${name} upgraded to Lv.${nextLvl}!`);
              return next;
            });
          }}
          onCraft={(inputs, outputItemId, outputQty, xp, name) => {
            setGuestInventory((prev) => {
              const next = { ...prev };
              for (const [k, v] of Object.entries(inputs)) {
                next[k] = Math.max(0, (next[k] ?? 0) - v);
              }
              next[outputItemId] = (next[outputItemId] ?? 0) + outputQty;
              return next;
            });
            setSessionXp((x) => x + xp);
            showToast(`⚒️ Crafted ${name}! +${xp} XP`);
          }}
          onCompleteLap={(lapSec) => {
            setBestLapSec((prev) => {
              const next = prev === null ? lapSec : Math.min(prev, lapSec);
              try {
                localStorage.setItem(
                  "moonpaati_m79_v1",
                  JSON.stringify({ claimed: claimedExpAchievements, bestLapSec: next })
                );
              } catch {
                // ignore
              }
              return next;
            });
            setEarnedCoins((c) => c + 120);
            setSessionXp((x) => x + 180);
            showToast(`🏁 Lap Complete in ${lapSec}s! +120 🪙`);
          }}
          onClaimAchievement={(id, c, xp, title) => {
            setClaimedExpAchievements((prev) => {
              if (prev.includes(id)) return prev;
              const next = [...prev, id];
              try {
                localStorage.setItem(
                  "moonpaati_m79_v1",
                  JSON.stringify({ claimed: next, bestLapSec })
                );
              } catch {
                // ignore
              }
              return next;
            });
            setEarnedCoins((prev) => prev + c);
            setSessionXp((x) => x + xp);
            showToast(`🏆 Unlocked: ${title}! +${c} 🪙`);
          }}
          onSetWaypoint={(pos, label) => {
            setCustomWaypoint(pos);
            setCustomWaypointLabel(label);
            showToast(`🏁 Waypoint: ${label}`);
          }}
          onClose={() => setShowCraftModal(false)}
        />
      )}

      {/* 100KM SECTOR STREAMING ATLAS MODAL */}
      {showWorld100kModal && (
        <World100kModal
          discoveredSectors={discoveredSectors}
          currentSectorId={currentSector.id}
          onDiscoverSector={(sectorId) => {
            setDiscoveredSectors((prev) => {
              if (prev.includes(sectorId)) return prev;
              const next = [...prev, sectorId];
              try {
                localStorage.setItem("moonpaati_world100k_v1", JSON.stringify(next));
              } catch {
                // ignore
              }
              return next;
            });
          }}
          onSelectRegion={(region) => {
            showToast(`Tracking ${region.name} (${region.sectorId})`);
          }}
          onWarpToSector={(worldX, worldZ, label) => {
            setTeleportTarget((prev) => ({
              pos: [worldX, 0.5, worldZ],
              seq: (prev?.seq ?? 0) + 1,
            }));
            showToast(`Warped to ${label}`);
          }}
          onClose={() => setShowWorld100kModal(false)}
        />
      )}

      {/* THE GREAT LUNAR INGREDIENT HUNT HUB */}
      {showHuntModal && (
        <IngredientHuntModal
          inventory={invMap}
          coins={(user?.lunarCoins ?? 0) + earnedCoins}
          playerPos={playerPos}
          progress={huntProgress}
          onAddItems={(items) => {
            setGuestInventory((prev) => {
              const next = { ...prev };
              for (const [k, v] of Object.entries(items)) {
                next[k] = (next[k] ?? 0) + v;
              }
              return next;
            });
          }}
          onSpendCoins={(amount) => {
            const total = (user?.lunarCoins ?? 0) + earnedCoins;
            if (total < amount) return false;
            setEarnedCoins((c) => c - amount);
            return true;
          }}
          onReward={(xp, c, msg) => {
            setSessionXp((x) => x + xp);
            setEarnedCoins((prev) => prev + c);
            showToast(msg);
          }}
          onUpdateProgress={(updater) => {
            setHuntProgress((prev) => {
              const next = updater(prev);
              try {
                localStorage.setItem("moonpaati_hunt_v1", JSON.stringify(next));
              } catch {
                // ignore storage errors
              }
              return next;
            });
          }}
          onSetWaypoint={(pos, label) => {
            setCustomWaypoint(pos);
            setCustomWaypointLabel(label);
            showToast(`📡 Hunt Waypoint: ${label}`);
          }}
          onClose={() => setShowHuntModal(false)}
        />
      )}

      {/* Hide all floating 3D HTML wording labels; grounded 3D name_board_for_prinu.glb signboards show names instead */}
      <style jsx global>{`
        .mp-3d-canvas-wrap canvas ~ div,
        .mp-3d-canvas-wrap [style*="translate3d"],
        .mp-3d-canvas-wrap [style*="matrix3d"] {
          display: none !important;
        }
      `}</style>
      {paused && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-[#111726] border border-[#DE8435] max-w-sm w-full p-6 text-center space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#F4EFE6]">Game Paused</h2>
            <p className="text-xs text-[#BDD6E6]">WASD: Move | Space: Jump | E: Interact | M: Map | Q: Inventory</p>
            <div className="text-[10px] font-mono px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sky-200">
              Earth Expedition: {earthExpSummary.collected}/{TOTAL_REQUIRED_COMPONENTS} Parts • Assembly {earthExpSummary.stages}/7{" "}
              {earthExpSummary.complete ? "✓" : ""}
            </div>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="py-2 bg-[#DE8435] text-[#070B14] font-condensed uppercase font-bold text-sm cursor-pointer"
              >
                Resume
              </button>
              <div className="grid grid-cols-3 gap-1.5">
                <Link href="/earth" className="py-2 border border-sky-400/40 bg-sky-500/15 text-[10px] font-condensed uppercase font-bold text-sky-200">
                  Earth World
                </Link>
                <Link href="/campaign" className="py-2 border border-amber-400/40 bg-amber-500/15 text-[10px] font-condensed uppercase font-bold text-amber-200">
                  Launch Pad
                </Link>
                <Link href="/orbit" className="py-2 border border-purple-400/40 bg-purple-500/15 text-[10px] font-condensed uppercase font-bold text-purple-200">
                  Orbit
                </Link>
              </div>
              <Link href="/profile" className="py-2 border border-[#BDD6E6]/30 text-xs font-condensed uppercase text-[#F4EFE6]">
                Exit to Profile
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* DUO CHAT BOX */}
      {mode === "duo" && (
        <div className="fixed bottom-20 left-3 w-64 bg-[#070B14]/85 border border-[#BDD6E6]/25 p-2.5 z-20 hidden md:block rounded-lg">
          <div className="flex items-center gap-1.5 text-[10px] font-condensed uppercase text-[#DE8435] mb-1">
            <MessageSquare className="w-3 h-3" /> Crew Comms
          </div>
          <div className="h-20 overflow-y-auto space-y-1 text-xs mb-1.5">
            {chatMessages.map((m) => (
              <div key={m.id}>
                <span className="text-[#DE8435] font-semibold">{m.senderName}: </span>
                <span className="text-[#F4EFE6]">{m.text}</span>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!chatInput.trim() || wsRef.current?.readyState !== WebSocket.OPEN) return;
              wsRef.current.send(JSON.stringify({ type: "chat_message", text: chatInput }));
              setChatInput("");
            }}
            className="flex gap-1"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Say..."
              className="flex-1 bg-[#111726] border border-[#BDD6E6]/20 px-2 py-1 text-xs text-[#F4EFE6]"
            />
            <button type="submit" className="px-2 py-1 bg-[#DE8435] text-[#070B14] text-xs font-bold">
              Send
            </button>
          </form>
        </div>
      )}

      {/* MOBILE & TABLET SINGLE-CIRCLE VIRTUAL JOYSTICK & ACTION BUTTONS (User-customizable Left/Right & Scale) */}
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
            <VirtualJoystick onMove={setTouchMove} size={108} />
          </div>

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
                hudSettings.joystickSide === "right" ? "bottom left" : "bottom right",
            }}
            className={`fixed bottom-3 z-20 flex items-end gap-2 ${
              hudSettings.joystickSide === "right" ? "left-3" : "right-3"
            }`}
          >
            {/* Mobile Vertical Float Controls (UP / DOWN for 360° High-Altitude View) */}
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                aria-label="Float Up"
                onClick={() => setFloatAltitude((a) => Math.min(120, Number((a + 6).toFixed(1))))}
                onTouchStart={(e) => {
                  e.preventDefault();
                  setFloatAltitude((a) => Math.min(120, Number((a + 6).toFixed(1))));
                }}
                className="w-10 h-10 rounded-full bg-[#0ea5e9]/85 border border-white/40 text-white font-bold text-sm shadow-lg active:scale-95"
              >
                ▲
              </button>
              <button
                type="button"
                aria-label="Float Down"
                onClick={() => setFloatAltitude((a) => Math.max(0, Number((a - 6).toFixed(1))))}
                onTouchStart={(e) => {
                  e.preventDefault();
                  setFloatAltitude((a) => Math.max(0, Number((a - 6).toFixed(1))));
                }}
                className="w-10 h-10 rounded-full bg-[#6366f1]/85 border border-white/40 text-white font-bold text-sm shadow-lg active:scale-95"
              >
                ▼
              </button>
            </div>
            {/* Dedicated Mobile/Tablet COLLECT / INTERACT Button (equivalent to Desktop E) */}
            <button
              type="button"
              data-testid="mobile-collect-btn"
              onClick={() => {
                if (nearTarget) handleInteract(nearTarget);
              }}
              onTouchStart={(e) => {
                e.preventDefault();
                if (nearTarget) handleInteract(nearTarget);
              }}
              className={`w-12 h-12 rounded-full border-2 font-display font-bold text-[8px] uppercase flex flex-col items-center justify-center shadow-xl active:scale-90 transition-all ${
                nearTarget
                  ? "bg-gradient-to-br from-[#22C55E] to-[#15803D] border-[#FFD400] text-white shadow-[0_0_20px_rgba(34,197,94,0.65)] animate-pulse"
                  : "bg-[#111726]/70 border-[#BDD6E6]/35 text-[#BDD6E6]/60"
              }`}
            >
              <Hand className="w-4 h-4" />
              {nearTarget?.kind === "stove"
                ? "COOK"
                : nearTarget?.kind === "paati"
                  ? "TALK"
                  : nearTarget?.kind === "vehicle_car" || nearTarget?.kind === "vehicle_bike"
                    ? "RIDE"
                    : "COLLECT"}
            </button>

            <div className="flex flex-col items-center gap-1.5">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onTouchStart={(e) => {
                    e.preventDefault();
                    setTouchSprint(true);
                  }}
                  onTouchEnd={() => setTouchSprint(false)}
                  onTouchCancel={() => setTouchSprint(false)}
                  className="px-2.5 py-1.5 rounded-full bg-[#111726]/85 border border-[#DE8435]/70 text-[9px] font-condensed uppercase text-[#DE8435] active:scale-95"
                >
                  Sprint
                </button>
                <button
                  type="button"
                  onTouchStart={(e) => {
                    e.preventDefault();
                    setTouchJump(true);
                  }}
                  onTouchEnd={() => setTouchJump(false)}
                  onTouchCancel={() => setTouchJump(false)}
                  className="px-2.5 py-1.5 rounded-full bg-[#111726]/85 border border-[#BDD6E6]/50 text-[9px] font-condensed uppercase text-white active:scale-95"
                >
                  Jump
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (playerHp < 100 && (invMap["health_kit"] ?? 0) > 0) {
                      setPlayerHp((h) => Math.min(100, h + 45));
                    }
                  }}
                  className="w-8 h-8 rounded-full bg-[#22C55E]/20 border border-[#22C55E] text-[#22C55E] flex items-center justify-center active:scale-95"
                >
                  <Heart className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                type="button"
                data-testid="mobile-fire-btn"
                onClick={triggerStun}
                onTouchStart={(e) => {
                  e.preventDefault();
                  triggerStun();
                }}
                className="w-14 h-14 rounded-full bg-[#D91F40]/90 border-2 border-[#FFD400] text-white font-display font-bold text-[9px] uppercase flex flex-col items-center justify-center shadow-xl active:scale-90"
              >
                <Zap className="w-4 h-4" />
                FIRE
              </button>
            </div>
          </div>
        </>
      )}

      {/* HUD & CONTROLS SETTINGS MODAL */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
          <div
            data-testid="hud-settings-modal"
            className="w-full max-w-sm max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#38BDF8]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8] flex items-center gap-2">
                <Settings className="w-4 h-4" /> Controls &amp; HUD Settings
              </h3>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs overflow-y-auto flex-1 px-4 py-3">
              <div>
                <p className="text-[10px] font-display uppercase tracking-wider text-[#FBBF24] mb-1.5">
                  Mobile Joystick &amp; Action Alignment
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDraftSettings((s) => ({ ...s, joystickSide: "left" }))}
                    className={`px-2.5 py-2 rounded-lg border text-[11px] font-semibold ${
                      draftSettings.joystickSide === "left"
                        ? "bg-[#38BDF8]/20 border-[#38BDF8] text-white"
                        : "bg-[#111726] border-white/15 text-[#BDD6E6]/70"
                    }`}
                  >
                    Joystick Left / Fire Right
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraftSettings((s) => ({ ...s, joystickSide: "right" }))}
                    className={`px-2.5 py-2 rounded-lg border text-[11px] font-semibold ${
                      draftSettings.joystickSide === "right"
                        ? "bg-[#38BDF8]/20 border-[#38BDF8] text-white"
                        : "bg-[#111726] border-white/15 text-[#BDD6E6]/70"
                    }`}
                  >
                    Fire Left / Joystick Right
                  </button>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-display uppercase tracking-wider text-[#FBBF24] mb-1.5">
                  Mobile Button Size
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(["compact", "standard", "large"] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setDraftSettings((s) => ({ ...s, controlScale: sz }))}
                      className={`px-2 py-1.5 rounded-lg border text-[11px] capitalize font-semibold ${
                        draftSettings.controlScale === sz
                          ? "bg-[#FFD400]/20 border-[#FFD400] text-[#FFD400]"
                          : "bg-[#111726] border-white/15 text-[#BDD6E6]/70"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[10px] font-display uppercase tracking-wider text-[#FBBF24] mb-1">
                  Astronaut Speed ({draftSettings.astronautSpeed.toFixed(1)}×)
                </p>
                <input
                  type="range"
                  min={0.5}
                  max={5.0}
                  step={0.1}
                  value={draftSettings.astronautSpeed}
                  onChange={(e) => setDraftSettings((s) => ({ ...s, astronautSpeed: Number(e.target.value) }))}
                  className="w-full accent-[#38BDF8]"
                />
              </div>

              <div>
                <p className="text-[10px] font-display uppercase tracking-wider text-[#FBBF24] mb-1">
                  Bot Vipe Speed ({draftSettings.botSpeed.toFixed(1)}×)
                </p>
                <input
                  type="range"
                  min={0.5}
                  max={5.0}
                  step={0.1}
                  value={draftSettings.botSpeed}
                  onChange={(e) => setDraftSettings((s) => ({ ...s, botSpeed: Number(e.target.value) }))}
                  className="w-full accent-[#a855f7]"
                />
              </div>

              <div>
                <p className="text-[10px] font-display uppercase tracking-wider text-[#FBBF24] mb-1">
                  Mobile Button Scale ({draftSettings.buttonScalePct}%)
                </p>
                <input
                  type="range"
                  min={70}
                  max={140}
                  step={5}
                  value={draftSettings.buttonScalePct}
                  onChange={(e) => setDraftSettings((s) => ({ ...s, buttonScalePct: Number(e.target.value) }))}
                  className="w-full accent-[#facc15]"
                />
              </div>

              <div>
                <p className="text-[10px] font-display uppercase tracking-wider text-[#FBBF24] mb-1.5">
                  Touch Joystick (Phone &amp; Tablet)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(["auto", "on", "off"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setDraftSettings((s) => ({ ...s, touchControlsMode: m }))}
                      className={`px-2 py-1.5 rounded-lg border text-[11px] capitalize font-semibold ${
                        draftSettings.touchControlsMode === m
                          ? "bg-[#22C55E]/20 border-[#22C55E] text-[#4ADE80]"
                          : "bg-[#111726] border-white/15 text-[#BDD6E6]/70"
                      }`}
                    >
                      {m === "auto" ? "Auto" : m === "on" ? "Always On" : "Off"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-white/10 shrink-0 bg-[#070B14]">
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="px-3 py-1.5 rounded-lg bg-white/10 text-xs font-semibold text-[#BDD6E6]"
              >
                Cancel
              </button>
              <button
                type="button"
                data-testid="save-hud-settings-btn"
                onClick={() => {
                  setHudSettings(draftSettings);
                  try {
                    localStorage.setItem("moonpaati_hud_settings_v1", JSON.stringify(draftSettings));
                  } catch {
                    // ignore storage errors
                  }
                  setShowSettingsModal(false);
                  showToast("Controls & HUD layout saved!");
                }}
                className="px-4 py-1.5 rounded-lg bg-[#22C55E] hover:bg-[#16A34A] text-xs font-display font-bold uppercase text-white shadow-lg"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
      <AssetStreamHud label="Moon" />
    </div>
  );
}
