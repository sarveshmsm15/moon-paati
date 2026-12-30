/**
 * PHASE 14 — BATCH 5 (PHASES 021–025):
 * - Phase 021: Futuristic Schools (Interactive Classrooms, Robotics Lab & Planetarium; preserves LOSH canon)
 * - Phase 022: Emergency Response System (Police, Ambulance & Rescue Dispatch Missions)
 * - Phase 023: Evolving Construction Sites (Multi-Stage Towers: Foundation -> Steel Frame -> Glass Facade)
 * - Phase 024: Underground Tunnel Network (Service Tunnels & Fast-Connect Portals)
 * - Phase 025: City Festivals and Street Markets (Pongal Plaza, Marina Light Night & Mylapore Bazaar)
 */

// ============================================================================
// PHASE 021 — FUTURISTIC SCHOOLS
// ============================================================================

export interface SchoolActivityDef {
  id: string;
  wing: string;
  title: string;
  rewardXp: number;
}

export const SCHOOL_ACTIVITIES: SchoolActivityDef[] = [
  { id: "sch_robotics", wing: "STEM Robotics Lab", title: "Program Rover Avoidance Bot", rewardXp: 55 },
  { id: "sch_planetarium", wing: "Sky-Dome Planetarium", title: "Lunar South Pole Orbit Sim", rewardXp: 65 },
  { id: "sch_track", wing: "Zero-G Athletics Track", title: "Astronaut Agility Drill", rewardXp: 50 },
];

// ============================================================================
// PHASE 022 — EMERGENCY RESPONSE SYSTEM
// ============================================================================

export interface EmergencyDispatchDef {
  id: string;
  unitType: "ambulance" | "rescue" | "fire_drone";
  title: string;
  zone: string;
  rewardXp: number;
}

export const EMERGENCY_DISPATCH_MISSIONS: EmergencyDispatchDef[] = [
  { id: "emg_amb_adyar", unitType: "ambulance", title: "Clear Signal Corridor for Med-Unit", zone: "Anna Salai South", rewardXp: 70 },
  { id: "emg_res_marina", unitType: "rescue", title: "Deploy Coastal Surge Rescue Raft", zone: "Marina Coastline", rewardXp: 85 },
  { id: "emg_drone_guindy", unitType: "fire_drone", title: "Cool Substation Thermal Hotspot", zone: "Guindy Industrial", rewardXp: 80 },
];

// ============================================================================
// PHASE 023 — EVOLVING CONSTRUCTION SITES
// ============================================================================

export type ConstructionStage = 1 | 2 | 3; // 1=Foundation, 2=Steel Frame, 3=Glass Facade

export interface ConstructionSiteDef {
  id: string;
  name: string;
  pos: [number, number, number];
  stageNames: [string, string, string];
}

export const CONSTRUCTION_SITES: ConstructionSiteDef[] = [
  {
    id: "con_guindy_tower",
    name: "Guindy Aerospace Innovation Tower",
    pos: [-122, 0, -135],
    stageNames: ["Reinforced Foundation", "Modular Steel Core", "Solar-Glass Skyscraper"],
  },
  {
    id: "con_marina_pier",
    name: "Marina Ocean-Tech Pavilion",
    pos: [165, 0, -110],
    stageNames: ["Coastal Pilings", "Cantilever Truss", "Completed Glass Pier"],
  },
];

// ============================================================================
// PHASE 024 — UNDERGROUND TUNNEL NETWORK
// ============================================================================

export interface UndergroundTunnelPortal {
  id: string;
  name: string;
  pos: [number, number, number];
  connectedToId: string;
}

export const UNDERGROUND_TUNNEL_PORTALS: UndergroundTunnelPortal[] = [
  { id: "tun_adyar", name: "Adyar Service Tunnel", pos: [-8, 0, 88], connectedToId: "tun_school" },
  { id: "tun_school", name: "City School Bore", pos: [-96, 0, -54], connectedToId: "tun_adyar" },
  { id: "tun_tnagar", name: "T. Nagar Utility Hub", pos: [88, 0, -180], connectedToId: "tun_hq" },
  { id: "tun_hq", name: "Wildarion Sub-Corridor", pos: [16, 0, -310], connectedToId: "tun_tnagar" },
];

// ============================================================================
// PHASE 025 — CITY FESTIVALS AND STREET MARKETS
// ============================================================================

export interface StreetFestivalDef {
  id: string;
  name: string;
  location: string;
  pos: [number, number, number];
  specialty: string;
  accentHex: string;
}

export const CHENNAI_STREET_FESTIVALS: StreetFestivalDef[] = [
  { id: "fest_pongal", name: "Adyar Pongal Harvest Plaza", location: "Adyar Square", pos: [34, 0, 62], specialty: "Sweet Sakkarai Pongal & Kolam Art", accentHex: "#F59E0B" },
  { id: "fest_marina", name: "Marina Lantern & Kite Night", location: "Marina Promenade", pos: [182, 0, 12], specialty: "LED Sea-Breeze Kites & Sundal", accentHex: "#EC4899" },
  { id: "fest_mylapore", name: "Mylapore Heritage Craft Bazaar", location: "T. Nagar East", pos: [68, 0, -142], specialty: "Handloom Silk & Brass Lamps", accentHex: "#22C55E" },
];

// ============================================================================
// UNIFIED STATE & TRANSITIONS FOR PHASES 021–025
// ============================================================================

export interface CityCivicAndFestivalState {
  completedSchoolIds: string[];
  dispatchedEmergencyIds: string[];
  constructionStages: Record<string, ConstructionStage>;
  traversedTunnelIds: string[];
  attendedFestivalIds: string[];
  totalCivicXp: number;
}

export function createInitialCivicState(): CityCivicAndFestivalState {
  return {
    completedSchoolIds: [],
    dispatchedEmergencyIds: [],
    constructionStages: {
      con_guindy_tower: 1,
      con_marina_pier: 1,
    },
    traversedTunnelIds: [],
    attendedFestivalIds: [],
    totalCivicXp: 0,
  };
}

export function completeSchoolActivity(
  state: CityCivicAndFestivalState,
  activityId: string
): { ok: boolean; next: CityCivicAndFestivalState; activity?: SchoolActivityDef } {
  const act = SCHOOL_ACTIVITIES.find((a) => a.id === activityId);
  if (!act || state.completedSchoolIds.includes(activityId)) return { ok: false, next: state };
  return {
    ok: true,
    activity: act,
    next: {
      ...state,
      completedSchoolIds: [...state.completedSchoolIds, activityId],
      totalCivicXp: state.totalCivicXp + act.rewardXp,
    },
  };
}

export function dispatchEmergencyUnit(
  state: CityCivicAndFestivalState,
  missionId: string
): { ok: boolean; next: CityCivicAndFestivalState; mission?: EmergencyDispatchDef } {
  const m = EMERGENCY_DISPATCH_MISSIONS.find((x) => x.id === missionId);
  if (!m || state.dispatchedEmergencyIds.includes(missionId)) return { ok: false, next: state };
  return {
    ok: true,
    mission: m,
    next: {
      ...state,
      dispatchedEmergencyIds: [...state.dispatchedEmergencyIds, missionId],
      totalCivicXp: state.totalCivicXp + m.rewardXp,
    },
  };
}

export function advanceConstructionSite(
  state: CityCivicAndFestivalState,
  siteId: string
): { ok: boolean; next: CityCivicAndFestivalState; newStage: ConstructionStage } {
  const cur = state.constructionStages[siteId] ?? 1;
  if (cur >= 3) return { ok: false, next: state, newStage: 3 };
  const nextStage = (cur + 1) as ConstructionStage;
  return {
    ok: true,
    newStage: nextStage,
    next: {
      ...state,
      constructionStages: { ...state.constructionStages, [siteId]: nextStage },
      totalCivicXp: state.totalCivicXp + 90,
    },
  };
}

export function traverseUndergroundTunnel(
  state: CityCivicAndFestivalState,
  portalId: string
): { ok: boolean; next: CityCivicAndFestivalState; destination?: UndergroundTunnelPortal } {
  const src = UNDERGROUND_TUNNEL_PORTALS.find((p) => p.id === portalId);
  if (!src) return { ok: false, next: state };
  const dest = UNDERGROUND_TUNNEL_PORTALS.find((p) => p.id === src.connectedToId);
  if (!dest) return { ok: false, next: state };
  const visited = state.traversedTunnelIds.includes(portalId)
    ? state.traversedTunnelIds
    : [...state.traversedTunnelIds, portalId];
  return {
    ok: true,
    destination: dest,
    next: {
      ...state,
      traversedTunnelIds: visited,
      totalCivicXp: state.traversedTunnelIds.includes(portalId) ? state.totalCivicXp : state.totalCivicXp + 40,
    },
  };
}

export function attendFestivalMarket(
  state: CityCivicAndFestivalState,
  festivalId: string
): { ok: boolean; next: CityCivicAndFestivalState; festival?: StreetFestivalDef } {
  const f = CHENNAI_STREET_FESTIVALS.find((x) => x.id === festivalId);
  if (!f || state.attendedFestivalIds.includes(festivalId)) return { ok: false, next: state };
  return {
    ok: true,
    festival: f,
    next: {
      ...state,
      attendedFestivalIds: [...state.attendedFestivalIds, festivalId],
      totalCivicXp: state.totalCivicXp + 55,
    },
  };
}
